"use client";
import { useEffect, useMemo, useState } from 'react';
import { getDb } from '@/lib/db';
import { parseFoodsCsv } from '@/lib/csv';

export default function FoodsPage() {
  const [query, setQuery] = useState('');
  const [foods, setFoods] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    (async () => {
      const db = await getDb();
      const count = await db.count('foods');
      if (count === 0) {
        setStatus('Loading local foods dataset...');
        try {
          const res = await fetch('/data/foods.csv');
          const text = await res.text();
          const items = parseFoodsCsv(text);
          const tx = db.transaction('foods', 'readwrite');
          for (const it of items) await tx.store.put(it);
          await tx.done;
        } catch (e) {
          console.error(e);
        } finally {
          setStatus('');
        }
      }
      const all = await db.getAll('foods');
      setFoods(all);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return foods.slice(0, 100);
    return foods.filter((f) => f.name.toLowerCase().includes(q) || (f.tags || '').includes(q)).slice(0, 100);
  }, [foods, query]);

  async function addToLog(food: any) {
    const grams = 100; // per 100g default
    const factor = grams / (food.servingGrams || 100);
    const entry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      name: food.name,
      calories: Math.round((food.calories || 0) * factor),
      protein: Math.round((food.protein || 0) * factor),
      carbs: Math.round((food.carbs || 0) * factor),
      fat: Math.round((food.fat || 0) * factor),
    };
    const db = await getDb();
    await db.add('logs', entry);
    alert('Added to today\'s log');
  }

  async function onImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const items = parseFoodsCsv(text);
    const db = await getDb();
    const tx = db.transaction('foods', 'readwrite');
    for (const it of items) await tx.store.put(it);
    await tx.done;
    const all = await db.getAll('foods');
    setFoods(all);
    e.target.value = '';
  }

  return (
    <main className="space-y-4">
      <section className="card">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-medium">Foods</h2>
          <div className="text-xs text-white/60">{status}</div>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input className="input" placeholder="Search foods (e.g., dal, roti, biryani)" value={query} onChange={(e) => setQuery(e.target.value)} />
          <label className="btn cursor-pointer">
            Import CSV
            <input type="file" accept=".csv,text/csv" className="hidden" onChange={onImportCsv} />
          </label>
        </div>
      </section>

      <section className="card">
        <ul className="divide-y divide-white/10">
          {filtered.map((f) => (
            <li key={f.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium">{f.name}</div>
                <div className="text-xs text-white/60">{f.calories} kcal ? P {f.protein}g ? C {f.carbs}g ? F {f.fat}g</div>
              </div>
              <button className="btn" onClick={() => addToLog(f)}>Add</button>
            </li>
          ))}
          {filtered.length === 0 && <li className="py-6 text-sm text-white/60">No foods found.</li>}
        </ul>
      </section>
    </main>
  );
}
