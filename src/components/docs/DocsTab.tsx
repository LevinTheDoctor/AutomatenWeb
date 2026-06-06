import {
  Info, Layers, Code as CodeIcon, BookOpen, MousePointer2,
  PlusCircle, ArrowRight, Trash2, Play, GraduationCap,
} from 'lucide-react';

// ─── small primitives ───────────────────────────────────────────────────────

function Section({ icon: Icon, title, children }: {
  icon: React.ElementType; title: string; children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
          <Icon size={20} />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h2>
      </div>
      <div className="text-sm text-slate-600 dark:text-slate-400 space-y-3 leading-relaxed">
        {children}
      </div>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <div className="relative group">
      <pre className="bg-slate-950 text-indigo-300 rounded-2xl p-5 text-xs font-mono leading-relaxed overflow-x-auto border border-slate-800 shadow-2xl">
        {children}
      </pre>
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
      </div>
    </div>
  );
}

function Pill({ children, color = 'indigo' }: { children: React.ReactNode; color?: string }) {
  const cls = color === 'indigo'
    ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-200/30'
    : color === 'purple'
    ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 border-purple-200/30'
    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/30';
  return (
    <span className={`inline-block px-2 py-0.5 rounded-lg border font-mono text-[11px] font-bold ${cls}`}>
      {children}
    </span>
  );
}

function Term({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 items-start group">
      <div className="mt-0.5"><Pill>{term}</Pill></div>
      <span className="text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">{children}</span>
    </div>
  );
}

// ─── Example card ────────────────────────────────────────────────────────────

function Example({ title, alphabet, desc, code }: {
  title: string; alphabet: string; desc: string; code: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-sm transition-all hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-900/50">
      <div className="flex items-center justify-between px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{title}</span>
        <span className="bg-indigo-600 text-white font-mono text-[10px] px-2 py-0.5 rounded-lg shadow-sm shadow-indigo-600/20">Σ = {alphabet}</span>
      </div>
      <div className="p-5 space-y-3">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium italic">„{desc}”</p>
        <pre className="bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-indigo-300 rounded-xl p-4 text-[11px] font-mono leading-relaxed overflow-x-auto border border-slate-200 dark:border-slate-800 whitespace-pre shadow-inner">
          {code}
        </pre>
      </div>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function DocsTab() {
  return (
    <div className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 custom-scrollbar">
      <div className="max-w-3xl mx-auto px-6 pt-20 pb-16 space-y-16">

        {/* Hero */}
        <div className="text-center space-y-4 pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold uppercase tracking-widest mb-2 border border-indigo-200/50">
            <GraduationCap size={14} />
            Theoretische Informatik
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Endliche Automaten</h1>
          <p className="text-base text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            Ein Leitfaden zur formalen Definition, visuellen Syntax und praktischen Bedienung des Visual Builders.
          </p>
        </div>

        {/* Was ist ein Automat */}
        <Section icon={Info} title="Konzept & Intuition">
          <p>
            Ein <strong>endlicher Automat</strong> (Finite Automaton, FA) ist ein abstraktes mathematisches
            Modell zur Beschreibung von Prozessen mit einer endlichen Anzahl von Zuständen. Er liest eine
            Eingabe (Wort) Zeichen für Zeichen und wechselt entsprechend definierter Regeln zwischen Zuständen.
          </p>
          <p>
            Ein Wort wird von einem Automaten <strong>akzeptiert</strong>, wenn er nach dem vollständigen Lesen
            des Wortes in einem <em>akzeptierenden Zustand</em> (Endzustand) verweilt. Die Menge aller akzeptierten
            Wörter bildet die <strong>Sprache</strong> des Automaten <Pill>L(M)</Pill>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 transition-all hover:border-indigo-400 shadow-sm">
              <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 mb-2 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                DFA (Deterministisch)
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Für jeden Zustand und jedes Eingabesymbol existiert <strong>genau ein</strong> definierter Folgezustand.
              </div>
            </div>
            <div className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 transition-all hover:border-purple-400 shadow-sm">
              <div className="text-[10px] font-bold text-purple-600 dark:text-purple-400 mb-2 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                NFA (Nichtdeterministisch)
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                Erlaubt <strong>mehrere</strong> oder <strong>keine</strong> Übergänge pro Symbol sowie spontane ε-Übergänge ohne Eingabe.
              </div>
            </div>
          </div>
        </Section>

        {/* Formale Definition */}
        <Section icon={Layers} title="Formale Definition (5-Tupel)">
          <p>Mathematisch wird ein endlicher Automat als <strong>5-Tupel</strong> definiert:</p>
          <div className="relative group my-6">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
            <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center shadow-xl">
              <span className="font-mono text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-500 dark:from-indigo-400 dark:to-violet-300">
                M = (Q, Σ, δ, q₀, F)
              </span>
            </div>
          </div>
          <div className="space-y-3 pt-2">
            <Term term="Q">Endliche <strong>Menge der Zustände</strong> — z.&nbsp;B. {'{q₀, q₁, q₂}'}</Term>
            <Term term="Σ">Endliches <strong>Alphabet</strong> — Menge der zulässigen Eingabesymbole.</Term>
            <Term term="δ">
              <strong>Übergangsfunktion</strong>:<br />
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center gap-2"><Pill>δ: Q × Σ → Q</Pill> <span className="text-[11px] opacity-60">(DFA)</span></div>
                <div className="flex items-center gap-2"><Pill>δ: Q × (Σ ∪ {'{ε}'}) → ℘(Q)</Pill> <span className="text-[11px] opacity-60">(NFA)</span></div>
              </div>
            </Term>
            <Term term="q₀"><strong>Startzustand</strong> — das Element <Pill>q₀ ∈ Q</Pill>, bei dem die Verarbeitung beginnt.</Term>
            <Term term="F">Menge der <strong>akzeptierenden Zustände</strong> (Endzustände) — <Pill>F ⊆ Q</Pill>.</Term>
          </div>
        </Section>

        {/* Visuelle Konventionen */}
        <Section icon={BookOpen} title="Visuelle Darstellung">
          <p>Der Builder nutzt Standard-Notation für die grafische Repräsentation:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                svg: (
                  <svg width="60" height="60">
                    <circle cx="30" cy="30" r="22" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5"/>
                    <text x="30" y="30" textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="bold" fontFamily="monospace" fill="#1e293b">q0</text>
                  </svg>
                ),
                label: 'Zustand', sub: 'Einfacher Kreis (Knoten)',
              },
              {
                svg: (
                  <svg width="60" height="60">
                    <circle cx="30" cy="30" r="22" fill="#f8fafc" stroke="#4f46e5" strokeWidth="2.5"/>
                    <circle cx="30" cy="30" r="16" fill="none" stroke="#4f46e5" strokeWidth="1.5"/>
                    <text x="30" y="30" textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="bold" fontFamily="monospace" fill="#4f46e5">q1</text>
                  </svg>
                ),
                label: 'Endzustand', sub: 'Doppelring (Akzeptierend)',
              },
              {
                svg: (
                  <svg width="80" height="60">
                    <defs><marker id="da" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#10b981"/></marker></defs>
                    <path d="M 6 30 L 32 30" fill="none" stroke="#10b981" strokeWidth="2.5" markerEnd="url(#da)"/>
                    <circle cx="56" cy="30" r="20" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5"/>
                    <text x="56" y="30" textAnchor="middle" dominantBaseline="middle" fontSize="12" fontWeight="bold" fontFamily="monospace" fill="#1e293b">q0</text>
                  </svg>
                ),
                label: 'Startzustand', sub: 'Gekennzeichnet durch Eintrittspfeil',
              },
              {
                svg: (
                  <svg width="100" height="60">
                    <defs><marker id="db" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#94a3b8"/></marker></defs>
                    <circle cx="20" cy="30" r="16" fill="#f8fafc" stroke="#64748b" strokeWidth="2"/>
                    <path d="M 36 30 L 64 30" fill="none" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#db)"/>
                    <text x="50" y="24" textAnchor="middle" fontSize="11" fontWeight="bold" fontFamily="monospace" fill="#6366f1">a</text>
                    <circle cx="80" cy="30" r="16" fill="#f8fafc" stroke="#64748b" strokeWidth="2"/>
                  </svg>
                ),
                label: 'Übergang', sub: 'Beschriftete Kante (Pfeil)',
              },
            ].map(({ svg, label, sub }) => (
              <div key={label} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div className="shrink-0 group-hover:scale-110 transition-transform duration-300">{svg}</div>
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-0.5">{label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-500 font-medium leading-snug">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Textuelle Syntax */}
        <Section icon={CodeIcon} title="Datenformate & Syntax">
          <p>Der Builder nutzt ein proprietäres <strong>JSON-Schema</strong> für Persistenz und Austausch:</p>
          <Code>{`{
  "states": [
    { "id": "s1", "name": "q0", "x": 100, "y": 100,
      "isStart": true, "isAccept": false }
  ],
  "transitions": [
    { "id": "t1", "fromId": "s1", "toId": "s1", "symbol": "a" }
  ]
}`}</Code>
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 rounded-2xl p-4 flex gap-3 text-xs text-amber-800 dark:text-amber-300 shadow-sm shadow-amber-500/5">
            <Info size={16} className="shrink-0 mt-0.5 text-amber-500" />
            <div className="leading-relaxed">
              <strong>ε-Übergänge:</strong> Diese Übergänge erlauben Zustandswechsel ohne Konsum eines Eingabesymbols.
              Im Builder lässt du das Symbol-Feld einfach <em>leer</em> – das System setzt automatisch das <Pill>ε</Pill>-Symbol.
            </div>
          </div>
        </Section>

        {/* Builder-Anleitung */}
        <Section icon={MousePointer2} title="Builder-Bedienung">
          <div className="grid grid-cols-1 gap-3">
            {[
              { icon: MousePointer2, name: 'Auswählen & Bewegen', desc: 'Klicke Elemente an, um sie im Seitenpanel zu editieren. Zustände können per Drag & Drop verschoben werden.' },
              { icon: PlusCircle, name: 'Zustand erstellen', desc: 'Wähle das Tool und klicke auf eine freie Stelle. Der erste Zustand wird automatisch als Startzustand markiert.' },
              { icon: ArrowRight, name: 'Übergang ziehen', desc: 'Klicke erst auf den Quell-, dann auf den Zielzustand. Ein Dialog fragt nach dem Übergangssymbol.' },
              { icon: Trash2, name: 'Löschen', desc: 'Wähle das Löschen-Tool oder nutze die „Entf"-Taste bei selektierten Elementen, um sie permanent zu entfernen.' },
            ].map(({ icon: Icon, name, desc }) => (
              <div key={name} className="flex gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-800">
                  <Icon size={18} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mb-1 tracking-tight">{name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-indigo-600 rounded-2xl p-4 text-xs text-white flex items-center gap-4 shadow-lg shadow-indigo-600/20">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Info size={20} />
            </div>
            <div>
              <div className="font-black uppercase tracking-widest text-[10px] opacity-70 mb-1">Expertentipp</div>
              <div className="font-bold">
                Nutze <Pill color="slate">Doppelklick</Pill> auf Zustände zum schnellen Umbenennen und <Pill color="slate">ESC</Pill> zum Abbrechen von Aktionen.
              </div>
            </div>
          </div>
        </Section>

        {/* Beispiele */}
        <Section icon={Play} title="Anwendungsbeispiele">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Example
              title='DFA: Endet auf "ab"'
              alphabet="{a, b}"
              desc='Akzeptiert Wörter über {a, b}, die auf "ab" enden.'
              code={`ZUSTÄNDE: q0(S), q1, q2(E)
ÜBERGÄNGE:
q0 --a--> q1   q0 --b--> q0
q1 --a--> q1   q1 --b--> q2
q2 --a--> q1   q2 --b--> q0`}
            />
            <Example
              title="DFA: Binär mod 3"
              alphabet="{0, 1}"
              desc="Binärzahlen, die durch 3 teilbar sind."
              code={`ZUSTÄNDE: r0(S+E), r1, r2
ÜBERGÄNGE:
r0 --0--> r0   r0 --1--> r1
r1 --0--> r2   r1 --1--> r0
r2 --0--> r1   r2 --1--> r2`}
            />
          </div>
        </Section>

        <div className="text-center pt-8 border-t border-slate-200 dark:border-slate-800">
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 dark:text-slate-700">
            AutomatenWeb · Visual Theory & Design
          </div>
        </div>
      </div>
    </div>
  );
}
