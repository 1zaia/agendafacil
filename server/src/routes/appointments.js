import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

const VALID_STATUS = ['agendado', 'confirmado', 'concluido', 'cancelado'];

// GET /api/appointments?date=YYYY-MM-DD&status=agendado
router.get('/', async (req, res, next) => {
  try {
    const { date, status } = req.query;
    const conditions = [];
    const params = [];

    if (date) {
      params.push(date);
      conditions.push(`a.starts_at::date = $${params.length}`);
    }
    if (status) {
      params.push(status);
      conditions.push(`a.status = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT a.*,
              p.name AS professional_name,
              s.name AS service_name,
              s.price AS service_price,
              s.duration_min AS service_duration
         FROM appointments a
         JOIN professionals p ON p.id = a.professional_id
         JOIN services s      ON s.id = a.service_id
         ${where}
        ORDER BY a.starts_at`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/appointments/summary  -> indicadores do dashboard
router.get('/summary', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
         COUNT(*) FILTER (WHERE starts_at::date = CURRENT_DATE)            AS hoje,
         COUNT(*) FILTER (WHERE status = 'agendado')                       AS agendados,
         COUNT(*) FILTER (WHERE status = 'confirmado')                     AS confirmados,
         COUNT(*) FILTER (WHERE status = 'concluido')                      AS concluidos,
         COUNT(*) FILTER (WHERE status = 'cancelado')                      AS cancelados,
         COUNT(*)                                                          AS total
       FROM appointments`
    );
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/appointments
router.post('/', async (req, res, next) => {
  try {
    const { client_name, client_phone, professional_id, service_id, starts_at, notes } = req.body;

    if (!client_name || !client_name.trim()) {
      return res.status(400).json({ error: 'O nome do cliente é obrigatório.' });
    }
    if (!professional_id || !service_id || !starts_at) {
      return res.status(400).json({ error: 'Profissional, serviço e data/hora são obrigatórios.' });
    }

    const { rows } = await query(
      `INSERT INTO appointments
         (client_name, client_phone, professional_id, service_id, starts_at, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [client_name.trim(), client_phone?.trim() || null, professional_id, service_id, starts_at, notes?.trim() || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      // viola índice único (professional_id, starts_at)
      return res.status(409).json({ error: 'Este profissional já possui um agendamento nesse horário.' });
    }
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Profissional ou serviço inválido.' });
    }
    next(err);
  }
});

// PATCH /api/appointments/:id/status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({ error: `Status inválido. Use: ${VALID_STATUS.join(', ')}.` });
    }
    const { rows } = await query(
      'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Agendamento não encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/appointments/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { rows } = await query('DELETE FROM appointments WHERE id = $1 RETURNING id', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Agendamento não encontrado.' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
