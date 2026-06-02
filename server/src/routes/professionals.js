import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// GET /api/professionals?all=true  -> lista (por padrão só ativos)
router.get('/', async (req, res, next) => {
  try {
    const includeInactive = req.query.all === 'true';
    const sql = includeInactive
      ? 'SELECT * FROM professionals ORDER BY name'
      : 'SELECT * FROM professionals WHERE active = TRUE ORDER BY name';
    const { rows } = await query(sql);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/professionals
router.post('/', async (req, res, next) => {
  try {
    const { name, specialty } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'O nome é obrigatório.' });
    }
    const { rows } = await query(
      'INSERT INTO professionals (name, specialty) VALUES ($1, $2) RETURNING *',
      [name.trim(), specialty?.trim() || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/professionals/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { name, specialty, active } = req.body;
    const { rows } = await query(
      `UPDATE professionals
         SET name = COALESCE($1, name),
             specialty = $2,
             active = COALESCE($3, active)
       WHERE id = $4
       RETURNING *`,
      [name?.trim() || null, specialty?.trim() || null, active, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Profissional não encontrado.' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/professionals/:id  -> desativa (soft delete, preserva histórico)
router.delete('/:id', async (req, res, next) => {
  try {
    const { rows } = await query(
      'UPDATE professionals SET active = FALSE WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Profissional não encontrado.' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
