const { Pool } = require("pg");

// pg reads the connection settings from the PG variables in .env.
const db = new Pool({ connectionTimeoutMillis: 5000 });

db.on("error", (error) => {
  console.error("PostgreSQL connection error:", error.message);
});

module.exports = db;
