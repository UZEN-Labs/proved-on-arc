"use client";

import { useState } from "react";
import Nav from "@/components/Nav";
import { API_BASE } from "@/lib/config";

interface ScoreBreakdown {
  general: { label: string; score: number; detail: string }[];
  projects: { name: string; weight: number; score: number; breakdown: { label: string; score: number; interactions: number }[] }[];
  total: number;
  cached?: boolean;
  address?: string;
}

export default function ScoreLookup() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ScoreBreakdown | null>(null);
  const [error, setError] = useState("");

  const lookup = async () => {
    if (!address.trim()) return;
    setLoading(true); setError(""); setData(null);
    try {
      const res = await fetch(`${API_BASE}/api/proved/score/${address.trim()}`).then(r => r.json());
      if (res.error) { setError(res.error); } else { setData(res); }
    } catch { setError("Failed to fetch score"); }
    setLoading(false);
  };

  const inp = "w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 text-sm text-on-surface outline-none focus:border-primary transition-colors placeholder:text-muted font-mono";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Nav />
      <main className="flex-1 max-w-[800px] mx-auto px-6 pt-16 pb-24 flex flex-col items-center">
        <div className="text-center mb-12 mt-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.02em] text-on-surface mb-3">Proved on Arc</h1>
          <p className="text-lg text-on-surface-variant max-w-xl">Onchain activity score with diminishing returns &amp; project weights.</p>
        </div>

        <div className="w-full max-w-xl flex gap-3 mb-12">
          <input value={address} onChange={e => setAddress(e.target.value)} onKeyDown={e => e.key === "Enter" && lookup()} placeholder="Enter wallet address (0x...)" className={inp} />
          <button onClick={lookup} disabled={loading || !address.trim()} className="bg-primary text-on-primary px-6 py-3 rounded-lg font-bold text-sm hover:opacity-90 disabled:opacity-40 transition-all cursor-pointer border-0 whitespace-nowrap">{loading ? "..." : "Look Up"}</button>
        </div>

        {error && <div className="w-full max-w-xl p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400 mb-8">{error}</div>}

        {data && (
          <div className="w-full max-w-xl space-y-8">
            {/* Total */}
            <div className="bg-surface border border-outline-variant rounded-xl p-8 text-center">
              <div className="text-xs text-muted uppercase tracking-wider font-bold mb-2">Total Score</div>
              <div className="text-6xl font-bold text-primary font-mono">{data.total.toLocaleString()}</div>
              {data.address && <div className="text-xs text-muted mt-3 font-mono truncate">{data.address}</div>}
              {data.cached && <div className="text-[10px] text-muted mt-1">cached</div>}
            </div>

            {/* General Activity */}
            {data.general.length > 0 && (
              <div>
                <div className="text-xs text-muted uppercase tracking-wider font-bold mb-3">Activity Score</div>
                <div className="bg-surface border border-outline-variant rounded-xl divide-y divide-outline-variant/20">
                  {data.general.map((g) => (
                    <div key={g.label} className="flex items-center justify-between p-4">
                      <div>
                        <span className="text-sm text-on-surface font-medium">{g.label}</span>
                        <span className="text-xs text-muted ml-2">{g.detail}</span>
                      </div>
                      <span className="font-mono text-sm font-bold text-on-surface">+{g.score.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Project Bonuses */}
            {data.projects.length > 0 && (
              <div>
                <div className="text-xs text-muted uppercase tracking-wider font-bold mb-3">Project Bonuses</div>
                <div className="space-y-3">
                  {data.projects.map((proj) => (
                    <div key={proj.name} className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between p-4 bg-surface-container-low">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-on-surface font-bold">{proj.name}</span>
                          <span className="text-[10px] bg-surface-container-high text-muted px-2 py-0.5 rounded font-mono">{proj.weight}× weight</span>
                        </div>
                        <span className="font-mono text-sm font-bold text-secondary">+{proj.score.toLocaleString()}</span>
                      </div>
                      <div className="divide-y divide-outline-variant/10">
                        {proj.breakdown.map((b) => (
                          <div key={b.label} className="flex items-center justify-between px-4 py-2.5">
                            <div>
                              <code className="text-xs font-mono text-on-surface-variant">{b.label}</code>
                              <span className="text-[10px] text-muted ml-2">{b.interactions} interactions</span>
                            </div>
                            <span className="font-mono text-xs text-on-surface-variant">+{b.score}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Formula note */}
            <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-4 text-center">
              <p className="text-xs text-muted leading-relaxed">
                Diminishing returns: each interaction = <code className="text-primary">10 / √(1+n)</code> points × project weight.<br/>
                First interaction earns 10pts, 10th earns ~3pts, 100th earns ~1pt.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
