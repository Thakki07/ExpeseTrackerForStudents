import { Router } from 'express';
import { monthKey, readDatabase } from '../db.js';
import { buildSummary, isValidMonth } from '../utils.js';

const router = Router();

function buildFallbackInsight(summary, question) {
  const ranked = [...summary.categorySpend].filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent);
  const top = ranked[0];
  const overspent = ranked.filter((item) => item.limit > 0 && item.spent > item.limit);
  const nearLimit = ranked.filter((item) => item.limit > 0 && item.spent / item.limit >= 0.8 && item.spent <= item.limit);
  const savingTarget = Math.max(100, Math.round(summary.totalExpenses * 0.1));

  const lines = [
    '## Your money snapshot',
    `You have recorded **₹${Math.round(summary.totalIncome).toLocaleString('en-IN')}** in income and **₹${Math.round(summary.totalExpenses).toLocaleString('en-IN')}** in expenses this month. Your tracked balance is **₹${Math.round(summary.balance).toLocaleString('en-IN')}**.`,
    '',
    '## What stands out',
    top ? `- **${top.category}** is your highest-spend category at ₹${Math.round(top.spent).toLocaleString('en-IN')}. Review small, repeated purchases in this category first.` : '- Add a few transactions to unlock category-level insights.',
    overspent.length ? `- You are over budget in **${overspent.map((item) => item.category).join(', ')}**. Pause non-essential spending in those categories until the next month.` : '- No category is currently over its saved budget.',
    nearLimit.length ? `- **${nearLimit.map((item) => item.category).join(', ')}** is approaching its budget limit. Check the remaining amount before making another purchase.` : '',
    '',
    '## A realistic action plan',
    `1. Set aside **₹${savingTarget.toLocaleString('en-IN')}** as a small savings target. Treat it as an expense you pay to your future self.`,
    '2. Before buying something non-essential, wait 24 hours and check whether it fits your remaining category budget.',
    '3. Record expenses on the same day. A quick, consistent log makes your monthly picture much more reliable.',
    '',
    question ? `**Your question:** ${question}\n\nThis is a local demo insight. Add a Gemini API key to receive a response tailored by Gemini to your question and transaction history.` : 'Connect Gemini in the server environment to turn this snapshot into a personalised AI coaching session.'
  ].filter(Boolean);
  return lines.join('\n');
}

router.post('/coach', async (req, res, next) => {
  try {
    const month = isValidMonth(req.body?.month) ? req.body.month : monthKey(new Date());
    const question = String(req.body?.question || 'Analyse my spending and give me a practical savings plan.').trim().slice(0, 500);
    const database = await readDatabase();
    const summary = buildSummary(database, month);
    const monthTransactions = database.transactions.filter((item) => item.date.startsWith(month));
    const compactTransactions = monthTransactions.map(({ title, category, type, amount, date }) => ({ title, category, type, amount, date }));
    const prompt = `You are StudentSpend's practical, supportive personal budgeting coach for college students in India. Analyse only the financial data provided; do not invent transactions or assume facts not present. This is budgeting education, not investment advice. Use INR (₹). Be encouraging and specific, not judgemental.\n\nCURRENT MONTH SUMMARY:\n${JSON.stringify(summary, null, 2)}\n\nTRANSACTIONS:\n${JSON.stringify(compactTransactions, null, 2)}\n\nSTUDENT'S QUESTION:\n${question}\n\nRespond in plain Markdown with these concise sections: 1) Money snapshot, 2) What the data tells you (cite actual amounts/categories), 3) Three practical actions for the next 7 days, 4) One realistic savings target for this month. Clearly mention if the data is too limited. Keep it under 250 words.`;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({ data: { answer: buildFallbackInsight(summary, question), mode: 'demo', model: null } });
    }

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',
          input: prompt,
          store: false
        }),
        signal: AbortSignal.timeout(35000)
      });
      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Gemini API returned an error:', response.status, errorBody.slice(0, 500));
        throw new Error('The AI service could not complete the request.');
      }
      const result = await response.json();
      const answer = result.output_text || result.output?.map((part) => part.content?.map((content) => content.text || '').join('')).join('\n') || '';
      if (!answer.trim()) throw new Error('The AI service returned an empty response.');
      res.json({ data: { answer, mode: 'gemini', model: process.env.GEMINI_MODEL || 'gemini-4-hydrogen' } });
    } catch (aiError) {
      console.error('AI coach fallback:', aiError.message);
      res.json({ data: { answer: buildFallbackInsight(summary, question), mode: 'demo', model: null, notice: 'Gemini could not be reached, so the app generated a local insight instead.' } });
    }
  } catch (error) { next(error); }
});

export default router;
