import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.resolve(process.env.DATA_DIR || path.resolve(here, '../data'));
const databasePath = path.join(dataDirectory, 'db.json');

const categories = ['Food', 'Transport', 'Education', 'Shopping', 'Health', 'Entertainment', 'Bills', 'Other'];

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function relativeDate(monthOffset, day) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + monthOffset, day);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createSeedData() {
  const currentMonth = monthKey(new Date());
  const transactions = [
    { id: 'tx-1001', title: 'Monthly allowance', category: 'Other', type: 'income', amount: 8500, date: relativeDate(0, 2), note: 'Pocket money from home' },
    { id: 'tx-1002', title: 'Hostel mess', category: 'Food', type: 'expense', amount: 1450, date: relativeDate(0, 3), note: 'Monthly mess contribution' },
    { id: 'tx-1003', title: 'College bus pass', category: 'Transport', type: 'expense', amount: 650, date: relativeDate(0, 4), note: 'Local commute' },
    { id: 'tx-1004', title: 'Data recharge', category: 'Bills', type: 'expense', amount: 299, date: relativeDate(0, 5), note: 'Mobile plan' },
    { id: 'tx-1005', title: 'DSA course', category: 'Education', type: 'expense', amount: 799, date: relativeDate(0, 7), note: 'Online learning subscription' },
    { id: 'tx-1006', title: 'Coffee with friends', category: 'Food', type: 'expense', amount: 180, date: relativeDate(0, 8), note: '' },
    { id: 'tx-1007', title: 'Freelance landing page', category: 'Other', type: 'income', amount: 2200, date: relativeDate(0, 9), note: 'Small freelance project' },
    { id: 'tx-1008', title: 'Auto to campus', category: 'Transport', type: 'expense', amount: 120, date: relativeDate(0, 10), note: '' },
    { id: 'tx-1009', title: 'Notebook and pens', category: 'Education', type: 'expense', amount: 260, date: relativeDate(0, 11), note: 'Stationery' },
    { id: 'tx-1010', title: 'Movie ticket', category: 'Entertainment', type: 'expense', amount: 320, date: relativeDate(0, 13), note: 'Weekend plan' },
    { id: 'tx-1011', title: 'Lunch outside', category: 'Food', type: 'expense', amount: 240, date: relativeDate(0, 14), note: '' },
    { id: 'tx-1012', title: 'Gym membership', category: 'Health', type: 'expense', amount: 600, date: relativeDate(0, 15), note: 'Monthly membership' },
    { id: 'tx-1013', title: 'Online shopping', category: 'Shopping', type: 'expense', amount: 890, date: relativeDate(0, 16), note: 'T-shirt and accessories' },
    { id: 'tx-1014', title: 'Snacks', category: 'Food', type: 'expense', amount: 210, date: relativeDate(0, 18), note: '' },
    { id: 'tx-1015', title: 'Electricity share', category: 'Bills', type: 'expense', amount: 350, date: relativeDate(0, 19), note: 'Room expenses' },
    { id: 'tx-1016', title: 'Previous month allowance', category: 'Other', type: 'income', amount: 8000, date: relativeDate(-1, 2), note: 'Pocket money from home' },
    { id: 'tx-1017', title: 'Previous month food', category: 'Food', type: 'expense', amount: 2450, date: relativeDate(-1, 8), note: 'Mess and eating out' },
    { id: 'tx-1018', title: 'Previous month travel', category: 'Transport', type: 'expense', amount: 780, date: relativeDate(-1, 12), note: 'Bus and auto' },
    { id: 'tx-1019', title: 'Previous month course', category: 'Education', type: 'expense', amount: 1100, date: relativeDate(-1, 18), note: 'Learning resources' },
    { id: 'tx-1020', title: 'Previous month shopping', category: 'Shopping', type: 'expense', amount: 1250, date: relativeDate(-1, 22), note: '' }
  ];

  const budgetLimits = {
    Food: 2500,
    Transport: 1200,
    Education: 1800,
    Shopping: 1000,
    Health: 800,
    Entertainment: 700,
    Bills: 900,
    Other: 1000
  };

  const budgets = Object.entries(budgetLimits).map(([category, limit], index) => ({
    id: `bd-${index + 1}`,
    category,
    limit,
    month: currentMonth
  }));

  return { transactions, budgets, categories };
}

let writeQueue = Promise.resolve();

export async function ensureDatabase() {
  await fs.mkdir(dataDirectory, { recursive: true });
  try {
    await fs.access(databasePath);
  } catch {
    await fs.writeFile(databasePath, JSON.stringify(createSeedData(), null, 2), 'utf8');
  }
}

export async function readDatabase() {
  await ensureDatabase();
  const raw = await fs.readFile(databasePath, 'utf8');
  return JSON.parse(raw);
}

export async function writeDatabase(data) {
  await ensureDatabase();
  writeQueue = writeQueue.catch(() => {}).then(() => fs.writeFile(databasePath, JSON.stringify(data, null, 2), 'utf8'));
  await writeQueue;
  return data;
}

export async function resetDatabase() {
  const fresh = createSeedData();
  await writeDatabase(fresh);
  return fresh;
}

export { categories, monthKey };
