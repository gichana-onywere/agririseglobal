const { Pool } = require('pg');

// dotenv is already loaded in index.js, so just read from process.env
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Please set it in your environment variables.');
}

const isLocalhost = /localhost|127\.0\.0\.1/.test(connectionString);

const pool = new Pool({
  connectionString,
  // Disable SSL for local Docker Postgres (pg can fail otherwise)
  ...(isLocalhost && { ssl: false }),
  connectionTimeoutMillis: 10000,
});

module.exports = pool;
