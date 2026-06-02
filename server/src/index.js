import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool, query } from './db.js';
import servicesRouter from './routes/services.js';
import professionalsRouter from './routes/professionals.js';
import appointmentsRouter from './routes/appointments.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json());

// ----------------- API -----------------
app.get('/api/health', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', db: 'up', time: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'degraded', db: 'down' });
  }
});

app.use('/api/services', servicesRouter);
app.use('/api/professionals', professionalsRouter);
app.use('/api/appointments', appointmentsRouter);

// ----------------- Front-end (SPA) -----------------
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // qualquer rota que não seja /api devolve o index.html (roteamento no cliente)
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// ----------------- Tratamento de erros -----------------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// ----------------- Inicialização -----------------
async function applySchema() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await pool.query(schema);
}

async function seed() {
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM professionals');
  if (rows[0].n > 0) return; // já populado

  console.log('Inserindo dados de exemplo...');
  await query(
    `INSERT INTO professionals (name, specialty) VALUES
       ('Ana Souza',    'Cabeleireira'),
       ('Bruno Lima',   'Barbeiro'),
       ('Carla Mendes', 'Manicure')`
  );
  await query(
    `INSERT INTO services (name, duration_min, price) VALUES
       ('Corte de cabelo',   45, 50.00),
       ('Barba',             30, 35.00),
       ('Manicure',          60, 40.00),
       ('Coloração',        120, 150.00)`
  );
}

async function start() {
  await applySchema();
  await seed();
  const port = process.env.PORT || 3001;
  app.listen(port, () => {
    console.log(`AgendaFacil rodando em http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Falha ao iniciar a aplicação:', err);
  process.exit(1);
});
