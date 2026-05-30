"use client";

import Nav from "@/components/Nav";
import { ECOSYSTEM_PROJECTS } from "@/lib/config";

export default function Ecosystem() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Nav />
      <main className="flex-1 max-w-[900px] mx-auto px-6 pt-20 pb-24">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.02em] text-on-surface mb-3">Ecosystem</h1>
          <p className="text-on-surface-variant">Projects building on Arc Testnet. Each project contributes weight to your score.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {ECOSYSTEM_PROJECTS.map((p) => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-surface border border-outline-variant rounded-xl p-6 no-underline hover:border-primary/30 hover:shadow-lg transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="text-3xl">{p.icon}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-on-surface group-hover:text-primary transition-colors mb-1">
                    {p.name}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="inline ml-1.5 opacity-40 group-hover:opacity-100">
                      <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
                    </svg>
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed mb-3">{p.description}</p>
                  {p.contracts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {p.contracts.map((c) => (
                        <code key={c} className="text-[11px] font-mono bg-surface-container-high text-muted px-2 py-0.5 rounded">
                          {c.slice(0, 6)}...{c.slice(-4)}
                        </code>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>

        <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-6 text-center">
          <h3 className="font-bold text-on-surface mb-2">Got a project on Arc?</h3>
          <p className="text-sm text-on-surface-variant mb-4">
            Submit a PR to add your project to the directory. Each project gets a weight based on participation.
          </p>
          <a
            href="https://github.com/UZEN-Labs/proved-on-arc"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-primary text-on-primary px-5 py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-all no-underline"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
            Add Your Project
          </a>
        </div>
      </main>
    </div>
  );
}
