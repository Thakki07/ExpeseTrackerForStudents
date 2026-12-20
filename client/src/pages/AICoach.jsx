import { useState } from 'react';
import { Bot, Sparkles, Send, ShieldCheck, TrendingUp, Wallet, Lightbulb, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { currency, monthLabel } from '../lib/format';
import PageHeader from '../components/PageHeader';

const suggestions = [
  'Where is most of my money going?',
  'Give me a realistic 7-day savings plan.',
  'Which budgets should I pay attention to?'
];

function inlineFormat(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**')
    ? <strong key={index} className="font-bold text-ink">{part.slice(2, -2)}</strong>
    : <span key={index}>{part}</span>);
}

function AnswerContent({ text }) {
  const lines = String(text || '').split('\n');
  return <div className="space-y-1.5 text-[12px] leading-[1.75] text-[#53635a]">
    {lines.map((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={index} className="h-1" />;
      if (trimmed.startsWith('## ')) return <h4 key={index} className="pt-2 font-display text-[13px] font-extrabold text-ink">{trimmed.slice(3)}</h4>;
      if (trimmed.startsWith('- ')) return <div key={index} className="flex gap-2 pl-1"><span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#74a583]" /><p>{inlineFormat(trimmed.slice(2))}</p></div>;
      if (/^\d+[.)]\s/.test(trimmed)) return <div key={index} className="flex gap-2 pl-1"><span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#eaf3ec] text-[9px] font-bold text-forest">{trimmed.match(/^\d+/)[0]}</span><p>{inlineFormat(trimmed.replace(/^\d+[.)]\s/, ''))}</p></div>;
      return <p key={index}>{inlineFormat(trimmed)}</p>;
    })}
  </div>;
}

export default function AICoach() {
  const { month, summary, budgets, notify } = useApp();
  const [question, setQuestion] = useState('Give me a spending analysis and a practical savings plan for this month.');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function sendQuestion(value = question) {
    const clean = value.trim();
    if (!clean || loading) return;
    setMessages((current) => [...current, { role: 'user', content: clean }]);
    setQuestion('');
    setLoading(true);
    try {
      const result = await api.coach({ month, question: clean });
      setMessages((current) => [...current, { role: 'assistant', content: result.data.answer, mode: result.data.mode, notice: result.data.notice, model: result.data.model }]);
    } catch (error) {
      notify(error.message || 'Could not reach your AI coach.', 'error');
    } finally { setLoading(false); }
  }

  const clearConversation = () => { setMessages([]); setQuestion('Give me a spending analysis and a practical savings plan for this month.'); };
  const totalBudget = summary?.totalBudget || 0;
  const usedPercent = totalBudget ? Math.min(100, Math.round((summary?.totalExpenses || 0) / totalBudget * 100)) : 0;

  return (
    <>
      <PageHeader eyebrow="A LITTLE CLARITY, POWERED BY AI" title="A money coach in your corner." description="Ask questions about your spending and get suggestions grounded in your recorded transactions." />

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.75fr)]">
        <section className="surface-card overflow-hidden">
          <div className="flex items-center gap-3 border-b border-line bg-[#fbfcfa] px-5 py-4"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8f3eb] text-forest"><Bot size={20} /></div><div className="min-w-0 flex-1"><p className="text-[13px] font-extrabold text-ink">StudentSpend coach</p><p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Ready to help you make sense of your money</p></div><button onClick={clearConversation} className="row-action" title="Clear conversation"><RotateCcw size={15} /></button></div>

          <div className="min-h-[360px] space-y-5 px-4 py-5 sm:px-5">
            {!messages.length && <div className="mx-auto max-w-[440px] py-7 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[19px] bg-[#edf5ef] text-forest"><Sparkles size={25} /></span><h3 className="mt-4 font-display text-[18px] font-extrabold tracking-[-.6px] text-ink">Let's make your money make sense.</h3><p className="mx-auto mt-2 max-w-[350px] text-[11px] leading-[1.7] text-muted">Your coach looks at your recorded income, expenses and category budgets to offer practical suggestions. Start with a question below.</p><div className="mt-5 flex flex-wrap justify-center gap-2">{suggestions.map((item) => <button key={item} onClick={() => sendQuestion(item)} className="suggestion-chip">{item}</button>)}</div></div>}

            {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`flex gap-2.5 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {message.role === 'assistant' && <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8f3eb] text-forest"><Sparkles size={16} /></span>}
              <div className={message.role === 'user' ? 'max-w-[82%] rounded-2xl rounded-tr-sm bg-forest px-4 py-3 text-[12px] leading-relaxed text-white' : 'max-w-[88%] min-w-0 rounded-2xl rounded-tl-sm border border-line bg-white px-4 py-3.5'}>
                {message.role === 'user' ? message.content : <><div className="mb-2 flex items-center gap-2"><span className="text-[9px] font-extrabold uppercase tracking-[.9px] text-forest">Your money insight</span><span className={`rounded-full px-2 py-0.5 text-[8px] font-bold ${message.mode === 'gemini' ? 'bg-[#e9f2ec] text-forest' : 'bg-[#f3f4f1] text-[#77827a]'}`}>{message.mode === 'gemini' ? 'Gemini AI' : 'Demo insight'}</span></div><AnswerContent text={message.content} />{message.notice && <p className="mt-3 border-t border-line pt-2 text-[10px] text-muted">{message.notice}</p>}</>}
              </div>
              {message.role === 'user' && <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f1f3f0] text-[10px] font-bold text-[#718077]">You</span>}
            </div>)}
            {loading && <div className="flex items-start gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e8f3eb] text-forest"><Sparkles size={16} /></span><div className="rounded-2xl rounded-tl-sm border border-line px-4 py-3"><div className="flex items-center gap-1.5 text-[11px] text-muted"><span className="typing-dot" /><span className="typing-dot delay-1" /><span className="typing-dot delay-2" /><span className="ml-1">Looking at your numbers...</span></div></div></div>}
          </div>

          <form onSubmit={(event) => { event.preventDefault(); sendQuestion(); }} className="border-t border-line bg-[#fbfcfa] p-4 sm:p-5"><div className="flex items-end gap-2 rounded-2xl border border-[#e5eae5] bg-white p-2 shadow-sm focus-within:border-[#a9c9b2]"><textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows="2" maxLength={500} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendQuestion(); } }} placeholder="Ask about your spending, budgets or savings..." className="max-h-28 min-h-[45px] flex-1 resize-none bg-transparent px-2 py-2 text-[12px] text-ink outline-none placeholder:text-[#a2aaa4]" /><button type="submit" disabled={!question.trim() || loading} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-white transition hover:bg-[#194d3b] disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send question"><Send size={16} /></button></div><div className="mt-2 flex items-center justify-between px-1 text-[9px] text-muted"><span>Enter to send · Shift + Enter for a new line</span><span>{question.length}/500</span></div></form>
        </section>

        <aside className="space-y-4">
          <div className="surface-card p-5"><div className="flex items-center justify-between"><div><p className="section-eyebrow">YOUR NUMBERS</p><h3 className="card-title mt-1">{monthLabel(month)}</h3></div><span className="rounded-xl bg-[#eef5ef] p-2 text-forest"><Wallet size={17} /></span></div><div className="mt-5 space-y-4"><div className="flex items-center justify-between"><span className="text-[11px] text-muted">Money received</span><span className="text-[12px] font-bold text-forest">{currency(summary?.totalIncome || 0)}</span></div><div className="flex items-center justify-between"><span className="text-[11px] text-muted">Money spent</span><span className="text-[12px] font-bold text-ink">{currency(summary?.totalExpenses || 0)}</span></div><div className="flex items-center justify-between"><span className="text-[11px] text-muted">Remaining balance</span><span className="text-[12px] font-bold text-ink">{currency(summary?.balance || 0)}</span></div><div className="border-t border-line pt-4"><div className="mb-2 flex justify-between text-[10px]"><span className="text-muted">Budget used</span><span className="font-bold text-ink">{usedPercent}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#edf0ed]"><div className="h-full rounded-full bg-[#78aa88]" style={{ width: `${usedPercent}%` }} /></div><p className="mt-2 text-[9px] text-muted">{currency(summary?.totalExpenses || 0)} of {currency(totalBudget)} planned</p></div></div></div>

          <div className="surface-card p-5"><div className="flex items-center gap-2"><span className="rounded-lg bg-[#fff3e6] p-2 text-[#c17b3f]"><Lightbulb size={16} /></span><h3 className="text-[12px] font-extrabold text-ink">Better questions, better insights</h3></div><div className="mt-3 space-y-2">{suggestions.map((item) => <button key={item} onClick={() => sendQuestion(item)} disabled={loading} className="flex w-full items-center justify-between gap-2 rounded-xl border border-line px-3 py-2.5 text-left text-[10px] font-medium text-[#627067] transition hover:border-[#c8ddcc] hover:bg-[#fbfdfb] disabled:opacity-50"><span>{item}</span><span className="text-forest">↗</span></button>)}</div></div>

          <div className="rounded-2xl border border-[#e5ece6] bg-[#f4f8f4] p-4"><div className="flex items-start gap-2.5"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-forest" /><div><p className="text-[10px] font-bold text-ink">Your data, handled carefully</p><p className="mt-1 text-[10px] leading-[1.65] text-[#6c7d71]">The AI coach receives transaction titles, categories, dates and amounts to prepare its response. Do not enter account numbers or other sensitive details in your questions.</p></div></div></div>
        </aside>
      </div>
    </>
  );
}
