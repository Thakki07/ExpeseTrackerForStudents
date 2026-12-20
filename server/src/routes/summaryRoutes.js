import { Router } from 'express';
import { monthKey, readDatabase } from '../db.js';
import { buildSummary, isValidMonth } from '../utils.js';

const router = Router();
router.get('/', async (req, res, next) => {
  try {
    const month = isValidMonth(req.query.month) ? req.query.month : monthKey(new Date());
    const database = await readDatabase();
    res.json({ data: buildSummary(database, month) });
  } catch (error) { next(error); }
});
export default router;
