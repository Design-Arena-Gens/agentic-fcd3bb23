"use client";

import { useEffect, useMemo, useState } from 'react';
import { getDb } from '@/lib/db';
import { format, isToday } from '@/lib/date';
import Link from 'next/link';

export default function Page() {
  const [todayLogs, setTodayLogs] = useState<any[]>([]);
  const [target, setTarget] = useState<number>(2000);
  const [quickName, setQuickName] = useState('');
  const [quickCalories, setQuickCalories] = useState<number>(0);

  useEffect(() => {
    (async () => {
      const db = await getDb();
      const settings = (await db.get('settings', 'dailyTarget')) as number | undefined;
      if (settings) setTarget(settings);
      const all = await db.getAll('logs');
      const today = all.filter((l) => isToday(new Date(l.date)));
      setTodayLogs(today);
    })();
  }, []);

  const totals = useMemo(() => {
    return todayLogs.reduce(
      (acc, l) => ({
        calories: acc.calories + (l.calories || 0),
        protein: acc.protein + (l.protein || 0),
        carbs: acc.carbs + (l.carbs || 0),
        fat: acc.fat + (l.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [todayLogs]);

  async function addQuick() {
    if (!quickName || !quickCalories) return;
    const db = await getDb();
    const entry = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      name: quickName,
      calories: quickCalories,
      protein: 0,
      carbs: 0,
      fat: 0,
    };
    await db.add('logs', entry);
    setTodayLogs((x) => [entry, ...x]);
    setQuickName('');
    setQuickCalories(0);
  }

  return (
    <main className="space-y-6">
      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Today ? {format(new Date())}</h2>
          <span className="text-sm text-white/70">Target: {target} kcal</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Calories" value={totals.calories} suffix="kcal" emphasize />
          <Stat label="Protein" value={totals.protein} suffix="g" />
          <Stat label="Carbs" value={totals.carbs} suffix="g" />
          <Stat label="Fat" value={totals.fat} suffix="g" />
        </div>
        <div className="mt-4">
          <Progress value={(totals.calories / target) * 100} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link className="btn" href="/foods">Add from Foods</Link>
          <Link className="btn" href="/scan">Scan Barcode</Link>
          <Link className="btn" href="/settings">Adjust Target</Link>
        </div>
      </section>

      <section className="card">
        <h3 className="font-medium">Quick add</h3>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input className="input" placeholder="Name (e.g., Banana)" value={quickName} onChange={(e) => setQuickName(e.target.value)} />
          <input className="input" type="number" placeholder="Calories" value={quickCalories || ''} onChange={(e) => setQuickCalories(Number(e.target.value))} />
          <button className="btn" onClick={addQuick}>Add</button>
        </div>
      </section>

      <section className="card">
        <h3 className="font-medium">Today\'s log</h3>
        <ul className="mt-3 divide-y divide-white/10">
          {todayLogs.length === 0 && <li className="py-4 text-sm text-white/60">No entries yet.</li>}
          {todayLogs.map((l) => (
            <li key={l.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-medium">{l.name}</div>
                <div className="text-xs text-white/60">P {l.protein}g / C {l.carbs}g / F {l.fat}g</div>
              </div>
              <div className="text-sm">{l.calories} kcal</div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function Stat({ label, value, suffix = '', emphasize = false }: { label: string; value: number; suffix?: string; emphasize?: boolean }) {
  return (
    <div>
      <div className="text-xs text-white/60">{label}</div>
      <div className={"text-2xl font-semibold " + (emphasize ? 'text-brand' : '')}>{Math.round(value)} {suffix}</div>
    </div>
  );
}

function Progress({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
      <div className="h-full bg-brand" style={{ width: `${v}%` }} />
    </div>
  );
}
