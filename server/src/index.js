import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import transactionRoutes from './routes/transactionRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import summaryRoutes from './routes/summaryRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { ensureDatabase, resetDatabase } from './db.js';

const app = express();
const port = Number(process.env.PORT) || 5000;
const here = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',').map((item) => item.trim()) : true }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', name: 'StudentSpend AI API', timestamp: new Date().toISOString() }));
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api/ai', aiRoutes);

app.post('/api/demo/reset', async (_req, res, next) => {
  try {
    const database = await resetDatabase();
    res.json({ message: 'Demo data restored.', transactionCount: database.transactions.length });
  } catch (error) { next(error); }
});

// In production, serve the built React app from the same Express server.
const clientDist = path.resolve(here, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), (error) => error && next());
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
});

ensureDatabase().then(() => {
  app.listen(port, () => console.log(`StudentSpend API running at http://localhost:${port}`));
}).catch((error) => {
  console.error('Could not initialise database:', error);
  process.exit(1);
});
