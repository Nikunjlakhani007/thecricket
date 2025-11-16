// server/seed.js - Seed the Supabase database for local development
const { supabaseAdmin } = require('./supabaseServer');

async function seed() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('SUPABASE_SERVICE_ROLE_KEY missing. Aborting seed.');
    process.exit(1);
  }

  try {
    // Add teams
    const teams = [
      { name: 'Mumbai Indians', budget: 1000, players: [], total_spent: 0, remaining_slots: 25 },
      {
        name: 'Chennai Super Kings',
        budget: 1000,
        players: [],
        total_spent: 0,
        remaining_slots: 25,
      },
      {
        name: 'Royal Challengers Bangalore',
        budget: 1000,
        players: [],
        total_spent: 0,
        remaining_slots: 25,
      },
      {
        name: 'Kolkata Knight Riders',
        budget: 1000,
        players: [],
        total_spent: 0,
        remaining_slots: 25,
      },
      { name: 'Delhi Capitals', budget: 1000, players: [], total_spent: 0, remaining_slots: 25 },
    ];

    await supabaseAdmin.from('teams').insert(teams);

    const players = [
      {
        name: 'Virat Kohli',
        category: 'Batsman',
        base_price: 200,
        current_price: 0,
        status: 'Available',
        nationality: 'India',
        age: 34,
      },
      {
        name: 'Jasprit Bumrah',
        category: 'Bowler',
        base_price: 150,
        current_price: 0,
        status: 'Available',
        nationality: 'India',
        age: 30,
      },
      {
        name: 'Hardik Pandya',
        category: 'All-rounder',
        base_price: 150,
        current_price: 0,
        status: 'Available',
        nationality: 'India',
        age: 30,
      },
      {
        name: 'Rishabh Pant',
        category: 'Wicketkeeper',
        base_price: 120,
        current_price: 0,
        status: 'Available',
        nationality: 'India',
        age: 26,
      },
      {
        name: 'Rohit Sharma',
        category: 'Batsman',
        base_price: 180,
        current_price: 0,
        status: 'Available',
        nationality: 'India',
        age: 36,
      },
      {
        name: 'Ravindra Jadeja',
        category: 'All-rounder',
        base_price: 160,
        current_price: 0,
        status: 'Available',
        nationality: 'India',
        age: 35,
      },
    ];

    await supabaseAdmin.from('players').insert(players);
    console.log('Seed successful');
  } catch (err) {
    console.error('Seed failed', err);
    process.exit(1);
  }
}

if (require.main === module) seed();

module.exports = { seed };
