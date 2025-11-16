#!/usr/bin/env node
const express = require('express');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const { supabaseAdmin } = require('./supabaseServer');

const app = express();
// Datadog trace integration (optional)
if (process.env.DD_SERVICE_NAME) {
  try {
    const tracer = require('dd-trace').init({
      service: process.env.DD_SERVICE_NAME,
    });
    console.log('Datadog tracer initialized');
  } catch (err) {
    console.warn('Datadog tracer failed to initialize', err.message || err);
  }
}
// Sentry integration (optional)
if (process.env.SENTRY_DSN) {
  const Sentry = require('@sentry/node');
  Sentry.init({ dsn: process.env.SENTRY_DSN });
  app.use(Sentry.Handlers.requestHandler());
}
app.use(helmet());
app.use(bodyParser.json());

const limiter = rateLimit({ windowMs: 60 * 1000, max: 60 }); // 60 req per minute
app.use(limiter);

// Simple health check
app.get('/health', (req, res) => res.json({ ok: true }));

// Public: list players
app.get('/api/players', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('players').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json({ players: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: list teams
app.get('/api/teams', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('teams').select('*');
    if (error) return res.status(500).json({ error: error.message });
    res.json({ teams: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Client: place new bid
app.post('/api/bids', async (req, res) => {
  try {
    const { player_id, team_id, amount, bidder } = req.body;
    if (!player_id || !team_id || !amount) {
      return res.status(400).json({ error: 'player_id, team_id and amount required' });
    }

    // Enforce minimum bid increments, example
    if (amount <= 0) return res.status(400).json({ error: 'amount must be > 0' });

    const { data, error } = await supabaseAdmin
      .from('bids')
      .insert([{ player_id, team_id, amount, bidder: bidder || 'Unknown', metadata: {} }]);
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ bid: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create user row (server-side)
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, supabase_uid } = req.body;
    if (!supabase_uid) return res.status(400).json({ error: 'supabase_uid is required' });
    const { data, error } = await supabaseAdmin
      .from('users')
      .insert([{ name, email, supabase_uid }]);
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ user: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start auction for a player
app.post('/api/auctions/start', async (req, res) => {
  try {
    const { player_id } = req.body;
    if (!player_id) return res.status(400).json({ error: 'player_id required' });

    // Set player to Auctioning and create auction
    const { data: player, error: playerError } = await supabaseAdmin
      .from('players')
      .update({ status: 'Auctioning', updated_at: new Date().toISOString() })
      .eq('id', player_id)
      .select('*')
      .single();

    if (playerError) return res.status(500).json({ error: playerError.message });

    const { data: auction, error: auctionError } = await supabaseAdmin
      .from('auctions')
      .insert([{ player_id, started_at: new Date().toISOString(), status: 'active' }])
      .select('*');

    if (auctionError) return res.status(500).json({ error: auctionError.message });

    // Optionally broadcast realtime event via Supabase Edge Function
    try {
      if (process.env.SUPABASE_FUNCTIONS_ENABLED === 'true') {
        await supabaseAdmin.functions.invoke('broadcastAuctionEvent', {
          body: JSON.stringify({
            auction_id: auction[0].id,
            eventType: 'auction_started',
            payload: { player_id },
          }),
        });
      }
    } catch (e) {
      console.warn('Edge function broadcast failed', e.message || e);
    }
    res.status(201).json({ auction: auction[0], player });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// End auction for a player, set winner and winner price
app.post('/api/auctions/end', async (req, res) => {
  try {
    const { auction_id, winner_team_id, final_price } = req.body;
    if (!auction_id || !winner_team_id || !final_price)
      return res.status(400).json({ error: 'auction_id, winner_team_id and final_price required' });

    // update auction
    const { data: auction, error: auctionError } = await supabaseAdmin
      .from('auctions')
      .update({
        ended_at: new Date().toISOString(),
        winner_team_id,
        final_price,
        status: 'completed',
      })
      .eq('id', auction_id)
      .select('*')
      .single();

    if (auctionError) return res.status(500).json({ error: auctionError.message });

    // assign player to team
    const { error: playerError } = await supabaseAdmin
      .from('players')
      .update({ status: 'Sold', team_id: winner_team_id, current_price: final_price })
      .eq('id', auction.player_id);

    if (playerError) return res.status(500).json({ error: playerError.message });

    // Optionally add audit log
    await supabaseAdmin.from('audit_logs').insert([
      {
        actor_supabase_uid: null,
        event: 'auction_end',
        details: { auction_id, winner_team_id, final_price },
      },
    ]);

    res.json({ auction });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));

if (process.env.SENTRY_DSN) {
  const Sentry = require('@sentry/node');
  app.use(Sentry.Handlers.errorHandler());
}

module.exports = app;
