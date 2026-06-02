import pg from 'pg';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

// Em provedores de nuvem (ex.: Render) a conexão exige SSL.
function sslConfig() {
  if (process.env.PGSSL === 'true') return { rejectUnauthorized: false };
  if (connectionString && /\.render\.com|amazonaws\.com|\.neon\.tech/.test(connectionString)) {
    return { rejectUnauthorized: false };
  }
  return false;
}

export const pool = new Pool(
  connectionString
    ? { connectionString, ssl: sslConfig() }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT) || 5432,
        user: process.env.PGUSER || 'agenda',
        password: process.env.PGPASSWORD || 'agenda',
        database: process.env.PGDATABASE || 'agendafacil',
      }
);

pool.on('error', (err) => {
  console.error('Erro inesperado no pool do PostgreSQL:', err);
});

export function query(text, params) {
  return pool.query(text, params);
}
