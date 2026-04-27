import { Router } from 'express';
import db from '../db';

const router = Router();

router.get('/', (_req, res) => {
  const members = db.prepare('SELECT * FROM members ORDER BY name').all();
  res.json(members);
});

router.post('/', (req, res) => {
  const { name, color = '#4F46E5', role } = req.body as {
    name: string;
    color?: string;
    role?: string;
  };
  if (!name?.trim()) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  const result = db
    .prepare('INSERT INTO members (name, color, role) VALUES (?, ?, ?)')
    .run(name.trim(), color, role ?? null);
  const member = db
    .prepare('SELECT * FROM members WHERE id = ?')
    .get(Number(result.lastInsertRowid));
  res.status(201).json(member);
});

router.put('/:id', (req, res) => {
  const { name, color, role } = req.body as {
    name?: string;
    color?: string;
    role?: string;
  };
  const existing = db
    .prepare('SELECT * FROM members WHERE id = ?')
    .get(Number(req.params.id)) as unknown as { role: string | null } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'member not found' });
    return;
  }
  db.prepare(
    'UPDATE members SET name = COALESCE(?, name), color = COALESCE(?, color), role = ? WHERE id = ?'
  ).run(name ?? null, color ?? null, role !== undefined ? role : existing.role, Number(req.params.id));
  const updated = db
    .prepare('SELECT * FROM members WHERE id = ?')
    .get(Number(req.params.id));
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM members WHERE id = ?')
    .run(Number(req.params.id));
  if (result.changes === 0) {
    res.status(404).json({ error: 'member not found' });
    return;
  }
  res.json({ ok: true });
});

export default router;
