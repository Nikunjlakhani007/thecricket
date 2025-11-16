#!/usr/bin/env node
const express = require('express');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const { supabaseAdmin } = require('./supabaseServer');

const app = express();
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

    const { data, error } = await supabaseAdmin.from('bids').insert([
      { player_id, team_id, amount, bidder: bidder || 'Unknown', metadata: {} },
    ]);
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
    const { data, error } = await supabaseAdmin.from('users').insert([{ name, email, supabase_uid }]);
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json({ user: data[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));

module.exports = app;
