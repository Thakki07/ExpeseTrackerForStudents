import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { categories, readDatabase, writeDatabase, monthKey } from '../db.js';
import { isValidMonth } from '../utils.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const month = isValidMonth(req.query.month) ? req.query.month : monthKey(new Date());
    const database = await readDatabase();
    const expenses = database.transactions.filter((item) => item.type === 'expense' && item.date.startsWith(month));
    const budgets = categories.map((category) => {
      const saved = database.budgets.find((item) => item.category === category && item.month === month);
      const spent = expenses.filter((item) => item.category === category).reduce((sum, item) => sum + item.amount, 0);
      return { id: saved?.id || null, category, limit: saved?.limit || 0, spent, remaining: (saved?.limit || 0) - spent };
    });
    res.json({ data: budgets, month });
  } catch (error) { next(error); }
});

router.put('/', async (req, res, next) => {
  try {
    const { category, limit } = req.body || {};
    const month = isValidMonth(req.body?.month) ? req.body.month : monthKey(new Date());
    const numericLimit = Number(limit);
    if (!categories.includes(category)) return res.status(400).json({ message: 'Choose a valid category.' });
    if (!Number.isFinite(numericLimit) || numericLimit < 0 || numericLimit > 100000000) return res.status(400).json({ message: 'Enter a valid budget amount.' });
    const database = await readDatabase();
    let budget = database.budgets.find((item) => item.category === category && item.month === month);
    if (budget) budget.limit = Math.round(numericLimit * 100) / 100;
    else {
      budget = { id: randomUUID(), category, limit: Math.round(numericLimit * 100) / 100, month };
      database.budgets.push(budget);
    }
    await writeDatabase(database);
    res.json({ data: budget, message: 'Budget saved.' });
  } catch (error) { next(error); }
});

router.delete('/:category', async (req, res, next) => {
  try {
    const month = isValidMonth(req.query.month) ? req.query.month : monthKey(new Date());
    const database = await readDatabase();
    const before = database.budgets.length;
    database.budgets = database.budgets.filter((item) => !(item.category === req.params.category && item.month === month));
    if (before === database.budgets.length) return res.status(404).json({ message: 'Budget not found.' });
    await writeDatabase(database);
    res.json({ message: 'Budget removed.' });
  } catch (error) { next(error); }
});

export default router;
