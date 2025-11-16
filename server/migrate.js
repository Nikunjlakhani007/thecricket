// server/migrate.js
// Helper to run Supabase migrations from within Node when SUPABASE_SERVICE_ROLE_KEY is present
const { exec } = require('child_process');

function runMigrations() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('SUPABASE_SERVICE_ROLE_KEY missing. Aborting migrations.');
    process.exit(1);
  }

  const cmd = 'npx supabase migration run';
  console.log('Running:', cmd);
  const p = exec(cmd, { env: process.env }, (err, stdout, stderr) => {
    if (err) {
      console.error('Supabase migrate failed', err, stderr);
      process.exit(1);
    }
    console.log('Migrated: ', stdout);
  });

  p.stdout.pipe(process.stdout);
  p.stderr.pipe(process.stderr);
}

if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };
