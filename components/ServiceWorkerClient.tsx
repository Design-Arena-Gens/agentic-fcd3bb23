"use client";
import { useEffect, useState } from 'react';

export function ServiceWorkerClient() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(() => setReady(true)).catch(() => {});
    }
  }, []);

  return (
    <div className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2">
      {ready && (
        <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs text-white shadow">Offline ready</span>
      )}
    </div>
  );
}
