import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// GET /api/services?all=true
router.get('/', async (req, res, next) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM services ORDER BY name'
      : 'SELECT * FROM services WHERE active = TRUE ORDER BY name';
    const { rows } = await query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/services
router.post('/', async (req, res, next) => {
  try {
    const { name, duration_min, price } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'O nome é obrigatório.' });
    }
    const duration = Number(duration_min) || 30;
    const value = Number(price) || 0;
    if (duration <= 0) return res.status(400).json({ error: 'Duração deve ser positiva.' });
    if (value < 0) return res.status(400).json({ error: 'Preço não pode ser negativo.' });

    const { rows } = await query(
      'INSERT INTO services (name, duration_min, price) VALUES ($1, $2, $3) RETURNING *',
      [name.trim(), duration, value]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/services/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { name, duration_min, price, active } = req.body;
    const { rows } = await query(
      `UPDATE services
         SET name = COALESCE($1, name),
             duration_min = COALESCE($2, duration_min),
             price = COALESCE($3, price),
             active = COALESCE($4, active)
       WHERE id = $5
       RETURNING *`,
      [name?.trim() || null, duration_min, price, active, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Serviço não encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/services/:id -> soft delete
router.delete('/:id', async (req, res, next) => {
  try {
    const { rows } = await query(
      'UPDATE services SET active = FALSE WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Serviço não encontrado.' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
