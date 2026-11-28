"use client";
import React from "react";
import { experiments } from "@/data/experiments";

export default function ExperimentRealWorldSection({ experimentId }: { experimentId: string }) {
  const exp = experiments.find((e) => e.id === experimentId);
  if (!exp) return null;
  const phenomena = exp.realWorldPhenomena || [];
  const apps = exp.applications || [];
  if (!phenomena.length && !apps.length) return null;
  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/85 p-5 shadow-lg">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold text-base mb-3">
          <span>🌍</span><h3>Hiện tượng thực tế</h3>
        </div>
        <ul className="space-y-2 text-sm text-slate-200 list-disc pl-5 leading-relaxed">
          {phenomena.map((item, idx) => (<li key={idx}>{item}</li>))}
        </ul>
      </div>
      <div className="rounded-2xl border border-sky-500/30 bg-slate-900/85 p-5 shadow-lg">
        <div className="flex items-center gap-2 text-sky-400 font-semibold text-base mb-3">
          <span>⚙️</span><h3>Ứng dụng trong đời sống - kỹ thuật</h3>
        </div>
        <ul className="space-y-2 text-sm text-slate-200 list-disc pl-5 leading-relaxed">
          {apps.map((item, idx) => (<li key={idx}>{item}</li>))}
        </ul>
      </div>
    </div>
  );
}
