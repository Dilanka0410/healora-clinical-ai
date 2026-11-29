import React, { useEffect, useState } from 'react';
import { ShieldPlus, Sparkles } from 'lucide-react';

export default function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const t1 = setTimeout(() => setProgress(58), 180);
    const t2 = setTimeout(() => setProgress(92), 750);
    const t3 = setTimeout(() => setProgress(100), 1250);
    const doneTimer = setTimeout(() => {
      onComplete?.();
    }, 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div className="flex-1 min-h-screen flex flex-col items-center justify-between px-8 py-12 bg-gradient-to-b from-blue-950 via-blue-900 to-indigo-950 text-white relative overflow-hidden">
      {/* Ambient medical glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

      <div className="w-full flex justify-center pt-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-blue-100 tracking-wide">
          <Sparkles className="w-3 h-3 text-cyan-300" />
          Sri Lanka Tele-Dermatology
        </span>
      </div>

      {/* Center Brand Icon & Title */}
      <div className="flex flex-col items-center text-center space-y-5 relative z-10">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-cyan-400/30 blur-xl animate-pulse" />
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 border border-white/25 shadow-2xl flex items-center justify-center">
            <ShieldPlus className="w-12 h-12 text-white drop-shadow-md" />
          </div>
          <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-400 border-4 border-blue-950 flex items-center justify-center shadow-md">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          </span>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2">
            <h1 className="text-3xl font-black tracking-tight text-white">Healora</h1>
            <span className="px-2 py-0.5 rounded-lg bg-cyan-400/20 border border-cyan-300/40 text-cyan-200 text-xs font-extrabold tracking-wider">
              PRO
            </span>
          </div>
          <p className="text-sm font-medium text-blue-100/90 tracking-wide">
            Clinical AI Dermatology Triage
          </p>
        </div>
      </div>

      {/* Smooth Progress Loader */}
      <div className="w-full max-w-[240px] space-y-3 pb-4 relative z-10">
        <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-semibold text-blue-200/80 uppercase tracking-widest">
          <span>Initializing Clinical Suite</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
}
