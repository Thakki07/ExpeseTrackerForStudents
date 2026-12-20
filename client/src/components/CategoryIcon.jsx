import { Utensils, Bus, BookOpen, ShoppingBag, HeartPulse, Clapperboard, ReceiptText, Shapes } from 'lucide-react';

const map = {
  Food: [Utensils, 'bg-[#fff2e7] text-[#c8844a]'],
  Transport: [Bus, 'bg-[#edf2fc] text-[#6481ba]'],
  Education: [BookOpen, 'bg-[#f0edfb] text-[#8874bc]'],
  Shopping: [ShoppingBag, 'bg-[#fcecf0] text-[#c57991]'],
  Health: [HeartPulse, 'bg-[#e9f5ee] text-[#4d986c]'],
  Entertainment: [Clapperboard, 'bg-[#fff0e8] text-[#c7794b]'],
  Bills: [ReceiptText, 'bg-[#edf1f0] text-[#75857c]'],
  Other: [Shapes, 'bg-[#f0effb] text-[#8078b6]']
};

export default function CategoryIcon({ category, size = 17 }) {
  const [Icon, tone] = map[category] || map.Other;
  return <span className={`category-icon ${tone}`}><Icon size={size} strokeWidth={1.9} /></span>;
}
