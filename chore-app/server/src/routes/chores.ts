import { Router, Request, Response } from 'express';
import { RRule } from 'rrule';
import db from '../db';

const router = Router();

interface DbMember {
  id: number;
  name: string;
  color: string;
  role: string | null;
}

interface DbChore {
  id: number;
  title: string;
  description: string | null;
  assignee_id: number | null;
  rrule: string | null;
  start_date: string;
  end_date: string | null;
  created_at: string;
}

interface DbOverride {
  chore_id: number;
  original_date: string;
  new_date: string | null;
  new_title: string | null;
  new_assignee_id: number | null;
  is_deleted: number;
  is_completed: number;
  completed_at: string | null;
}

function toUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function subtractOneDay(dateStr: string): string {
  const d = toUtcDate(dateStr);
  d.setUTCDate(d.getUTCDate() - 1);
  return formatDate(d);
}

function expandOccurrences(chore: DbChore, rangeStart: string, rangeEnd: string): string[] {
  const start = toUtcDate(rangeStart);
  const end = toUtcDate(rangeEnd);
  end.setUTCHours(23, 59, 59, 999);

  if (!chore.rrule) {
    const d = toUtcDate(chore.start_date);
    if (d >= start && d <= end) return [chore.start_date];
    return [];
  }

  const dtstart = toUtcDate(chore.start_date);
  const options = RRule.parseString(chore.rrule);
  const rule = new RRule({
    ...options,
    dtstart,
    until: chore.end_date ? toUtcDate(chore.end_date) : undefined,
  });

  return rule.between(start, end, true).map(formatDate);
}

// GET /api/chores?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/', (req: Request, res: Response) => {
  const { start, end } = req.query as { start: string; end: string };
  if (!start || !end) {
    res.status(400).json({ error: 'start and end query params required' });
    return;
  }

  const chores = db.prepare(`
    SELECT * FROM chores
    WHERE start_date <= ? AND (end_date IS NULL OR end_date >= ?)
  `).all(end, start) as unknown as DbChore[];

  const members = db.prepare('SELECT * FROM members').all() as unknown as DbMember[];
  const memberMap = new Map(members.map((m) => [m.id, m]));

  const overrides = db.prepare(`
    SELECT o.* FROM chore_overrides o
    INNER JOIN chores c ON c.id = o.chore_id
    WHERE c.start_date <= ? AND (c.end_date IS NULL OR c.end_date >= ?)
  `).all(end, start) as unknown as DbOverride[];

  const overrideMap = new Map<string, DbOverride>();
  for (const o of overrides) {
    overrideMap.set(`${o.chore_id}:${o.original_date}`, o);
  }

  const events: object[] = [];

  for (const chore of chores) {
    const occurrences = expandOccurrences(chore, start, end);

    for (const occDate of occurrences) {
      const key = `${chore.id}:${occDate}`;
      const override = overrideMap.get(key);

      if (override?.is_deleted) continue;

      const effectiveDate = override?.new_date ?? occDate;
      const effectiveTitle = override?.new_title ?? chore.title;
      const effectiveAssigneeId =
        override && override.new_assignee_id !== null
          ? override.new_assignee_id
          : chore.assignee_id;

      const member = effectiveAssigneeId ? memberMap.get(effectiveAssigneeId) : undefined;

      events.push({
        choreId: chore.id,
        originalDate: occDate,
        date: effectiveDate,
        title: effectiveTitle,
        description: chore.description,
        assigneeId: effectiveAssigneeId,
        memberName: member?.name ?? null,
        memberColor: member?.color ?? null,
        isCompleted: override?.is_completed === 1,
        isRecurring: !!chore.rrule,
        rrule: chore.rrule,
        endDate: chore.end_date,
      });
    }
  }

  res.json(events);
});

// POST /api/chores
router.post('/', (req: Request, res: Response) => {
  const { title, description, assigneeId, rrule, startDate, endDate } = req.body as {
    title: string;
    description?: string;
    assigneeId?: number | null;
    rrule?: string | null;
    startDate: string;
    endDate?: string | null;
  };

  if (!title?.trim() || !startDate) {
    res.status(400).json({ error: 'title and startDate are required' });
    return;
  }

  const result = db.prepare(`
    INSERT INTO chores (title, description, assignee_id, rrule, start_date, end_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(title.trim(), description ?? null, assigneeId ?? null, rrule ?? null, startDate, endDate ?? null);

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

// PUT /api/chores/:id
router.put('/:id', (req: Request, res: Response) => {
  const { scope, originalDate, title, description, assigneeId, rrule, startDate, endDate } = req.body as {
    scope: 'this' | 'thisAndFuture' | 'all';
    originalDate: string;
    title: string;
    description?: string;
    assigneeId?: number | null;
    rrule?: string | null;
    startDate: string;
    endDate?: string | null;
  };

  const chore = db.prepare('SELECT * FROM chores WHERE id = ?').get(Number(req.params.id)) as unknown as DbChore | undefined;
  if (!chore) { res.status(404).json({ error: 'chore not found' }); return; }

  if (scope === 'all') {
    db.prepare(`
      UPDATE chores SET title=?, description=?, assignee_id=?, rrule=?, start_date=?, end_date=?
      WHERE id=?
    `).run(title, description ?? null, assigneeId ?? null, rrule ?? null, startDate, endDate ?? null, chore.id);
    db.prepare('DELETE FROM chore_overrides WHERE chore_id=? AND (new_title IS NOT NULL OR new_assignee_id IS NOT NULL)').run(chore.id);
    res.json({ id: chore.id });

  } else if (scope === 'thisAndFuture') {
    const newEndDate = subtractOneDay(originalDate);
    db.prepare('UPDATE chores SET end_date=? WHERE id=?').run(newEndDate, chore.id);
    db.prepare('DELETE FROM chore_overrides WHERE chore_id=? AND original_date >= ?').run(chore.id, originalDate);
    const result = db.prepare(`
      INSERT INTO chores (title, description, assignee_id, rrule, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(title, description ?? null, assigneeId ?? null, rrule ?? null, startDate, endDate ?? null);
    res.json({ id: Number(result.lastInsertRowid) });

  } else {
    db.prepare(`
      INSERT INTO chore_overrides (chore_id, original_date, new_date, new_title, new_assignee_id)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(chore_id, original_date) DO UPDATE SET
        new_date=excluded.new_date,
        new_title=excluded.new_title,
        new_assignee_id=excluded.new_assignee_id
    `).run(
      chore.id,
      originalDate,
      startDate !== originalDate ? startDate : null,
      title !== chore.title ? title : null,
      assigneeId ?? null,
    );
    res.json({ id: chore.id });
  }
});

// DELETE /api/chores/:id
router.delete('/:id', (req: Request, res: Response) => {
  const { scope, originalDate } = req.body as {
    scope: 'this' | 'thisAndFuture' | 'all';
    originalDate: string;
  };

  const chore = db.prepare('SELECT * FROM chores WHERE id = ?').get(Number(req.params.id)) as unknown as DbChore | undefined;
  if (!chore) { res.status(404).json({ error: 'chore not found' }); return; }

  if (scope === 'all') {
    db.prepare('DELETE FROM chores WHERE id=?').run(chore.id);

  } else if (scope === 'thisAndFuture') {
    const newEndDate = subtractOneDay(originalDate);
    if (newEndDate < chore.start_date) {
      db.prepare('DELETE FROM chores WHERE id=?').run(chore.id);
    } else {
      db.prepare('UPDATE chores SET end_date=? WHERE id=?').run(newEndDate, chore.id);
      db.prepare('DELETE FROM chore_overrides WHERE chore_id=? AND original_date >= ?').run(chore.id, originalDate);
    }

  } else {
    db.prepare(`
      INSERT INTO chore_overrides (chore_id, original_date, is_deleted)
      VALUES (?, ?, 1)
      ON CONFLICT(chore_id, original_date) DO UPDATE SET is_deleted=1
    `).run(chore.id, originalDate);
  }

  res.json({ ok: true });
});

// POST /api/chores/:id/complete
router.post('/:id/complete', (req: Request, res: Response) => {
  const { originalDate } = req.body as { originalDate: string };
  const chore = db.prepare('SELECT id FROM chores WHERE id = ?').get(Number(req.params.id)) as unknown as { id: number } | undefined;
  if (!chore) { res.status(404).json({ error: 'chore not found' }); return; }

  db.prepare(`
    INSERT INTO chore_overrides (chore_id, original_date, is_completed, completed_at)
    VALUES (?, ?, 1, datetime('now'))
    ON CONFLICT(chore_id, original_date) DO UPDATE SET is_completed=1, completed_at=datetime('now')
  `).run(Number(req.params.id), originalDate);

  res.json({ ok: true });
});

// DELETE /api/chores/:id/complete
router.delete('/:id/complete', (req: Request, res: Response) => {
  const { originalDate } = req.body as { originalDate: string };
  db.prepare(`
    UPDATE chore_overrides SET is_completed=0, completed_at=NULL
    WHERE chore_id=? AND original_date=?
  `).run(Number(req.params.id), originalDate);
  res.json({ ok: true });
});

export default router;
