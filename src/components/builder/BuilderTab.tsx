import { useState, useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useToast } from '@levin-the-doctor/simple-tailwind-ui';
import { CANVAS_SVG_ID } from './Canvas';
import { AutomatonState, Transition, BuilderTool, Automaton } from '../../types';
import Canvas from './Canvas';
import Sidebar from './Sidebar';

const EMPTY: Automaton = { states: [], transitions: [] };
const LS_KEY = 'automatonbuilder_v1';

function loadFromStorage(): Automaton {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return EMPTY;
    const data = JSON.parse(raw) as Automaton;
    if (Array.isArray(data.states) && Array.isArray(data.transitions)) return data;
  } catch { /* ignore */ }
  return EMPTY;
}

export default function BuilderTab() {
  const [automaton, setAutomaton] = useState<Automaton>(loadFromStorage);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [tool, setTool] = useState<BuilderTool>('select');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);

  // Symbol modal
  const [symOpen, setSymOpen] = useState(false);
  const [symInput, setSymInput] = useState('');
  const [pendingTrans, setPendingTrans] = useState<{ fromId: string; toId: string } | null>(null);
  const symInputRef = useRef<HTMLInputElement>(null);

  // Rename modal
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  const [renameId, setRenameId] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  const { show } = useToast();

  // Persist to localStorage on every change (debounced would be better but simple is fine for now)
  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(automaton));
  }, [automaton]);

  // ID Generation helpers
  const generateStateId = useCallback(() => {
    const max = automaton.states.reduce((acc, s) => {
      const n = parseInt(s.id.replace('s', ''));
      return isNaN(n) ? acc : Math.max(acc, n);
    }, 0);
    return `s${max + 1}`;
  }, [automaton.states]);

  const generateTransId = useCallback(() => {
    const max = automaton.transitions.reduce((acc, t) => {
      const n = parseInt(t.id.replace('t', ''));
      return isNaN(n) ? acc : Math.max(acc, n);
    }, 0);
    return `t${max + 1}`;
  }, [automaton.transitions]);

  // Auto-focus symbol input when modal opens
  useEffect(() => {
    if (symOpen) setTimeout(() => symInputRef.current?.focus(), 50);
  }, [symOpen]);

  useEffect(() => {
    if (renameOpen) setTimeout(() => renameInputRef.current?.select(), 50);
  }, [renameOpen]);

  const selectedState = automaton.states.find(s => s.id === selectedId);
  const selectedTransition = automaton.transitions.find(t => t.id === selectedId);

  // Keyboard: Delete/Backspace deletes selected element
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (symOpen || renameOpen) return;
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (selectedState) deleteState(selectedState.id);
      else if (selectedTransition) deleteTransition(selectedTransition.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ── Automaton mutations ──────────────────────────────────────────────────

  const addState = useCallback((x: number, y: number) => {
    const id = generateStateId();
    setAutomaton(prev => {
      const name = `q${prev.states.length}`;
      return {
        ...prev,
        states: [...prev.states, { id, name, x, y, isStart: prev.states.length === 0, isAccept: false }],
      };
    });
    setSelectedId(id);
  }, [generateStateId]);

  const moveState = useCallback((id: string, x: number, y: number) => {
    setAutomaton(prev => ({
      ...prev,
      states: prev.states.map(s => s.id === id ? { ...s, x, y } : s),
    }));
  }, []);

  const updateState = useCallback((id: string, updates: Partial<AutomatonState>) => {
    setAutomaton(prev => {
      let states = prev.states.map(s => s.id === id ? { ...s, ...updates } : s);
      if (updates.isStart) states = states.map(s => s.id !== id ? { ...s, isStart: false } : s);
      return { ...prev, states };
    });
  }, []);

  const updateTransition = useCallback((id: string, symbol: string) => {
    setAutomaton(prev => ({
      ...prev,
      transitions: prev.transitions.map(t => t.id === id ? { ...t, symbol } : t),
    }));
  }, []);

  const deleteState = useCallback((id: string) => {
    setAutomaton(prev => ({
      states: prev.states.filter(s => s.id !== id),
      transitions: prev.transitions.filter(t => t.fromId !== id && t.toId !== id),
    }));
    setSelectedId(sel => sel === id ? null : sel);
  }, []);

  const deleteTransition = useCallback((id: string) => {
    setAutomaton(prev => ({ ...prev, transitions: prev.transitions.filter(t => t.id !== id) }));
    setSelectedId(sel => sel === id ? null : sel);
  }, []);

  // ── Transition creation flow ─────────────────────────────────────────────

  const handleStateClick = useCallback((id: string) => {
    if (tool === 'delete') { deleteState(id); return; }
    if (tool === 'addTransition') {
      if (!pendingFrom) {
        setPendingFrom(id);
      } else {
        setPendingTrans({ fromId: pendingFrom, toId: id });
        setSymInput('');
        setSymOpen(true);
        setPendingFrom(null);
      }
      return;
    }
    setSelectedId(id);
  }, [tool, pendingFrom, deleteState]);

  const handleTransitionClick = useCallback((id: string) => {
    if (tool === 'delete') { deleteTransition(id); return; }
    setSelectedId(id);
  }, [tool, deleteTransition]);

  const handleCanvasClick = useCallback((x: number, y: number) => {
    if (x < 0) { setPendingFrom(null); return; } // Escape
    if (tool === 'addState') { addState(x, y); return; }
    if (tool === 'addTransition' && pendingFrom) { setPendingFrom(null); return; }
    setSelectedId(null);
  }, [tool, addState, pendingFrom]);

  // ── Modals ───────────────────────────────────────────────────────────────

  const confirmSymbol = useCallback(() => {
    if (!pendingTrans) return;
    const symbol = symInput.trim() || 'ε';
    const id = generateTransId();
    setAutomaton(prev => ({
      ...prev,
      transitions: [...prev.transitions, { id, ...pendingTrans, symbol }],
    }));
    setSymOpen(false);
    setPendingTrans(null);
    setSymInput('');
    show(`Übergang „${symbol}" hinzugefügt`, { type: 'success' });
  }, [pendingTrans, symInput, show, generateTransId]);

  const cancelSymbol = () => { setSymOpen(false); setPendingTrans(null); setSymInput(''); };

  const openRename = useCallback((id: string) => {
    const state = automaton.states.find(s => s.id === id);
    if (!state) return;
    setRenameId(id);
    setRenameInput(state.name);
    setRenameOpen(true);
  }, [automaton.states]);

  const confirmRename = useCallback(() => {
    if (renameId) updateState(renameId, { name: renameInput.trim() || 'q?' });
    setRenameOpen(false);
    setRenameId(null);
  }, [renameId, renameInput, updateState]);

  // ── Global actions ───────────────────────────────────────────────────────

  const handleClear = useCallback(() => {
    setAutomaton(EMPTY);
    setSelectedId(null);
    setPendingFrom(null);
    show('Automat gelöscht', { type: 'info' });
  }, [show]);

  const handleExportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(automaton, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'automat.json'; a.click();
    URL.revokeObjectURL(url);
    show('JSON exportiert!', { type: 'success' });
  }, [automaton, show]);

  const handleExportPNG = useCallback(() => {
    const svgEl = document.getElementById(CANVAS_SVG_ID) as SVGSVGElement | null;
    if (!svgEl) return;

    const w = svgEl.clientWidth, h = svgEl.clientHeight;
    const clone = svgEl.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('width', String(w));
    clone.setAttribute('height', String(h));
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    // Resolve CSS custom-property vars to actual values
    const cs = getComputedStyle(document.documentElement);
    const resolve = (val: string) =>
      val.replace(/var\(([^)]+)\)/g, (_, v) => cs.getPropertyValue(v.trim()).trim() || '#888');

    const walk = (node: Element) => {
      for (const attr of Array.from(node.attributes)) {
        if (attr.value.includes('var(')) attr.value = resolve(attr.value);
      }
      if ((node as HTMLElement).style?.cssText) {
        (node as HTMLElement).style.cssText = resolve((node as HTMLElement).style.cssText);
      }
      for (const child of Array.from(node.children)) walk(child);
    };
    walk(clone);

    // Inline background
    clone.style.background = cs.getPropertyValue('--canvas-bg').trim() || '#111827';

    const svgStr = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = w * 2; canvas.height = h * 2;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(2, 2);
      ctx.fillStyle = cs.getPropertyValue('--canvas-bg').trim() || '#111827';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(svgUrl);
      canvas.toBlob(blob => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'automat.png'; a.click();
        show('PNG exportiert!', { type: 'success' });
      });
    };
    img.onerror = () => { URL.revokeObjectURL(svgUrl); show('PNG-Export fehlgeschlagen', { type: 'error' }); };
    img.src = svgUrl;
  }, [show]);

  const handleImport = useCallback((json: string) => {
    try {
      const data = JSON.parse(json) as Automaton;
      if (!Array.isArray(data.states) || !Array.isArray(data.transitions)) throw new Error();
      setAutomaton(data);
      setSelectedId(null); setPendingFrom(null);
      show('Importiert!', { type: 'success' });
    } catch { show('Ungültiges JSON-Format', { type: 'error' }); }
  }, [show]);

  // ── Names for symbol modal ───────────────────────────────────────────────
  const fromName = pendingTrans ? (automaton.states.find(s => s.id === pendingTrans.fromId)?.name ?? '?') : '';
  const toName   = pendingTrans ? (automaton.states.find(s => s.id === pendingTrans.toId)?.name   ?? '?') : '';

  return (
    <div className="flex h-[calc(100vh-104px)] relative overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Sidebar Container */}
      <div className={[
        'absolute inset-y-0 left-0 z-30 transition-all duration-300 ease-in-out',
        'md:relative', // On desktop it takes space
        sidebarOpen 
          ? 'translate-x-0 w-64' 
          : '-translate-x-full md:translate-x-0 md:w-0', // On desktop we just collapse width
      ].join(' ')}>
        <div className="w-64 h-full overflow-hidden">
          <Sidebar
            tool={tool}
            onToolChange={t => { setTool(t); setPendingFrom(null); setSelectedId(null); }}
            selectedState={selectedState}
            selectedTransition={selectedTransition}
            onUpdateState={updateState}
            onUpdateTransition={updateTransition}
            onDeleteState={deleteState}
            onDeleteTransition={deleteTransition}
            automaton={automaton}
            onClear={handleClear}
            onExportJSON={handleExportJSON}
            onExportPNG={handleExportPNG}
            onImport={handleImport}
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative">
        {/* Unified Sidebar Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={[
            'absolute top-4 z-40 w-10 h-10 flex items-center justify-center rounded-xl shadow-lg transition-all duration-300 active:scale-95 border',
            sidebarOpen 
              ? 'left-4 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-indigo-600' 
              : 'left-4 bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-700 shadow-indigo-600/20'
          ].join(' ')}
          title={sidebarOpen ? 'Sidebar schließen' : 'Sidebar öffnen'}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>

        {/* Empty state hint */}
        {automaton.states.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-3xl p-10 text-center shadow-2xl shadow-indigo-500/10 border border-slate-200 dark:border-slate-800 max-w-xs animate-in zoom-in-95 duration-500">
              <div className="w-16 h-16 bg-gradient-to-tr from-indigo-100 to-violet-100 dark:from-indigo-900/40 dark:to-violet-900/40 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-indigo-600 dark:text-indigo-400">
                  <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                </svg>
              </div>
              <p className="text-slate-900 dark:text-white font-bold text-lg mb-2 tracking-tight">Leere Leinwand</p>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Wähle das <strong>Zustand-Tool</strong> und klicke irgendwo, um deinen ersten Knoten zu setzen.
              </p>
            </div>
          </div>
        )}

        {/* Pending-transition hint banner */}
        {pendingFrom && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 bg-indigo-600 text-white text-xs font-bold px-6 py-2 rounded-full shadow-xl shadow-indigo-500/30 border border-indigo-400/30 animate-in slide-in-from-top-4 duration-300">
            Quellzustand gewählt — klicke auf Ziel-Zustand
          </div>
        )}

        <Canvas
          states={automaton.states}
          transitions={automaton.transitions}
          selectedId={selectedId}
          tool={tool}
          pendingFrom={pendingFrom}
          onCanvasClick={handleCanvasClick}
          onStateClick={handleStateClick}
          onStateDoubleClick={openRename}
          onStateMove={moveState}
          onTransitionClick={handleTransitionClick}
        />
      </div>

      {/* ── Symbol dialog ─────────────────────────────────────────────── */}
      {symOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={cancelSymbol} />
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Neuer Übergang</h2>
              <button onClick={cancelSymbol} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"><X size={18} /></button>
            </div>
            <div className="px-6 py-6 space-y-6">
              <div className="flex items-center justify-center gap-3 py-3 px-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <code className="px-2 py-1 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 font-mono text-xs font-bold">{fromName}</code>
                <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700 relative">
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t-2 border-r-2 border-slate-300 dark:border-slate-600 rotate-45" />
                </div>
                <code className="px-2 py-1 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 font-mono text-xs font-bold">{toName}</code>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Symbol (leer für ε)</label>
                <input
                  ref={symInputRef}
                  type="text"
                  value={symInput}
                  onChange={e => setSymInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') confirmSymbol(); if (e.key === 'Escape') cancelSymbol(); }}
                  placeholder="a, b, 0, 1 …"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-mono"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={cancelSymbol} className="flex-1 px-4 py-3 rounded-2xl text-sm font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Abbrechen</button>
                <button onClick={confirmSymbol} className="flex-1 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]">Hinzufügen</button>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* ── Rename dialog ─────────────────────────────────────────────── */}
      {renameOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setRenameOpen(false)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Zustand umbenennen</h2>
              <button onClick={() => setRenameOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"><X size={18} /></button>
            </div>
            <div className="px-6 py-6 space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Neuer Name</label>
                <input
                  ref={renameInputRef}
                  type="text"
                  value={renameInput}
                  onChange={e => setRenameInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') confirmRename(); if (e.key === 'Escape') setRenameOpen(false); }}
                  placeholder="q0, q1, A, B …"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-mono"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setRenameOpen(false)} className="flex-1 px-4 py-3 rounded-2xl text-sm font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Abbrechen</button>
                <button onClick={confirmRename} className="flex-1 px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]">Speichern</button>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

