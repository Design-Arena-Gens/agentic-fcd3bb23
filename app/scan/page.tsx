"use client";
import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();
    let controls: { stop: () => void } | null = null;
    let stopped = false;

    async function start() {
      try {
        const video = videoRef.current!;
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        video.srcObject = stream;
        await video.play();
        controls = await codeReader.decodeFromVideoDevice(undefined, video, (res, err) => {
          if (stopped) return;
          if (res) setResult(res.getText());
          if (err && String(err).includes('NotFoundException')) {
            // ignore
          } else if (err) {
            setError(String(err));
          }
        });
      } catch (e: any) {
        setError(e?.message || String(e));
      }
    }

    start();
    return () => {
      stopped = true;
      controls?.stop();
      const video = videoRef.current;
      const stream = video?.srcObject as MediaStream | undefined;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <main className="space-y-4">
      <section className="card">
        <h2 className="text-lg font-medium">Scan barcode</h2>
        <div className="mt-3 aspect-video w-full overflow-hidden rounded-lg bg-black">
          <video ref={videoRef} className="h-full w-full object-cover" muted playsInline></video>
        </div>
        <div className="mt-3 text-sm">
          {result ? (
            <div>
              <div className="text-white/60">Detected code:</div>
              <div className="font-mono">{result}</div>
              <div className="mt-2 text-xs text-white/60">Use this code to map to your foods CSV (add a barcode column).</div>
            </div>
          ) : (
            <div className="text-white/60">Point your camera at a barcode?</div>
          )}
          {error && <div className="mt-2 text-xs text-red-400">{error}</div>}
        </div>
      </section>
    </main>
  );
}
