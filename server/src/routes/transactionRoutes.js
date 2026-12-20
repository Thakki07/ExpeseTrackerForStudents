import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { readDatabase, writeDatabase } from '../db.js';
import { isValidMonth, validateTransaction } from '../utils.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const database = await readDatabase();
    let transactions = [...database.transactions];
    const { month, type, category, search } = req.query;
    if (month && isValidMonth(month)) transactions = transactions.filter((item) => item.date.startsWith(month));
    if (type && ['income', 'expense'].includes(type)) transactions = transactions.filter((item) => item.type === type);
    if (category) transactions = transactions.filter((item) => item.category === category);
    if (search) {
      const term = String(search).toLowerCase().slice(0, 80);
      transactions = transactions.filter((item) => `${item.title} ${item.category} ${item.note || ''}`.toLowerCase().includes(term));
    }
    transactions.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    res.json({ data: transactions });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { errors, value } = validateTransaction(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please check the transaction details.', errors });
    const database = await readDatabase();
    const transaction = { id: randomUUID(), ...value, createdAt: new Date().toISOString() };
    database.transactions.push(transaction);
    await writeDatabase(database);
    res.status(201).json({ data: transaction, message: 'Transaction added.' });
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { errors, value } = validateTransaction(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please check the transaction details.', errors });
    const database = await readDatabase();
    const index = database.transactions.findIndex((item) => item.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Transaction not found.' });
    database.transactions[index] = { ...database.transactions[index], ...value, updatedAt: new Date().toISOString() };
    await writeDatabase(database);
    res.json({ data: database.transactions[index], message: 'Transaction updated.' });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const database = await readDatabase();
    const index = database.transactions.findIndex((item) => item.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Transaction not found.' });
    const [deleted] = database.transactions.splice(index, 1);
    await writeDatabase(database);
    res.json({ data: deleted, message: 'Transaction deleted.' });
  } catch (error) { next(error); }
});

export default router;
