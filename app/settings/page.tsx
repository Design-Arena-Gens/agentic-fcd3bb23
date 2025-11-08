"use client";
import { useEffect, useState } from 'react';
import { getDb } from '@/lib/db';

export default function SettingsPage() {
  const [target, setTarget] = useState<number>(2000);

  useEffect(() => {
    (async () => {
      const db = await getDb();
      const t = (await db.get('settings', 'dailyTarget')) as number | undefined;
      if (t) setTarget(t);
    })();
  }, []);

  async function save() {
    const db = await getDb();
    await db.put('settings', target, 'dailyTarget');
    alert('Saved');
  }

  async function exportData() {
    const db = await getDb();
    const foods = await db.getAll('foods');
    const logs = await db.getAll('logs');
    const data = { foods, logs };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caltrack-export.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="space-y-4">
      <section className="card">
        <h2 className="text-lg font-medium">Settings</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-sm">
            Daily calories target
            <input className="input mt-1" type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
          </label>
          <button className="btn self-end" onClick={save}>Save</button>
          <button className="btn self-end" onClick={exportData}>Export data</button>
        </div>
      </section>

      <section className="card">
        <h3 className="font-medium">PWA</h3>
        <p className="mt-2 text-sm text-white/70">Install this app to your home screen from your browser menu for an app-like experience. Works offline.</p>
      </section>
    </main>
  );
}
