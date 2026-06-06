import { useRef } from 'react';
import {
  MousePointer2, PlusCircle, ArrowRight, Trash2,
  Download, Upload, RotateCcw, CheckCircle, Play, Hash, ImageDown, X,
} from 'lucide-react';
import { AutomatonState, Transition, BuilderTool, Automaton } from '../../types';

interface Props {
  tool: BuilderTool;
  onToolChange: (t: BuilderTool) => void;
  selectedState: AutomatonState | undefined;
  selectedTransition: Transition | undefined;
  onUpdateState: (id: string, updates: Partial<AutomatonState>) => void;
  onUpdateTransition: (id: string, symbol: string) => void;
  onDeleteState: (id: string) => void;
  onDeleteTransition: (id: string) => void;
  automaton: Automaton;
  onClear: () => void;
  onExportJSON: () => void;
  onExportPNG: () => void;
  onImport: (json: string) => void;
}

const TOOLS: { id: BuilderTool; label: string; icon: React.ElementType; hint: string }[] = [
  { id: 'select',        label: 'Auswählen', icon: MousePointer2, hint: 'Verschieben & Bearbeiten' },
  { id: 'addState',      label: 'Zustand',   icon: PlusCircle,    hint: 'Klick auf Canvas' },
  { id: 'addTransition', label: 'Übergang',  icon: ArrowRight,    hint: 'Quelle → Ziel' },
  { id: 'delete',        label: 'Löschen',   icon: Trash2,        hint: 'Element entfernen' },
];

export default function Sidebar({
  tool, onToolChange,
  selectedState, selectedTransition,
  onUpdateState, onUpdateTransition,
  onDeleteState, onDeleteTransition,
  automaton, onClear, onExportJSON, onExportPNG, onImport,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { states, transitions } = automaton;
  const alphabet = [...new Set(transitions.map(t => t.symbol))].filter(Boolean).sort();

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => onImport(ev.target?.result as string);
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside className="w-64 shrink-0 h-full flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 overflow-y-auto">

      {/* Tools */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800/50">
        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 ml-1">Werkzeuge</p>
        <div className="grid grid-cols-2 gap-2">
          {TOOLS.map(({ id, label, icon: Icon, hint }) => (
            <button key={id} onClick={() => onToolChange(id)} title={hint}
              className={[
                'flex flex-col items-center gap-1.5 py-3 px-1 rounded-2xl border text-[11px] font-bold transition-all active:scale-95',
                tool === id
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-700',
              ].join(' ')}>
              <Icon size={16} strokeWidth={tool === id ? 2.5 : 2} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Selection context */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {selectedState && (
          <div className="p-4 border-b border-slate-100 dark:border-slate-800/50 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1 ml-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              Zustand Editieren
            </p>
            <NameInput
              value={selectedState.name}
              onChange={name => onUpdateState(selectedState.id, { name })}
              onClear={() => onUpdateState(selectedState.id, { name: '' })}
            />
            <div className="space-y-2 px-1">
              <Toggle label="Startzustand" color="green" icon={Play}
                checked={selectedState.isStart}
                onChange={v => onUpdateState(selectedState.id, { isStart: v })} />
              <Toggle label="Endzustand" color="indigo" icon={CheckCircle}
                checked={selectedState.isAccept}
                onChange={v => onUpdateState(selectedState.id, { isAccept: v })} />
            </div>
            <button onClick={() => onDeleteState(selectedState.id)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-100 dark:border-red-900/30 text-red-500 dark:text-red-400 text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition-all active:scale-[0.98]">
              <Trash2 size={14} /> Element entfernen
            </button>
          </div>
        )}

        {selectedTransition && !selectedState && (
          <div className="p-4 border-b border-slate-100 dark:border-slate-800/50 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <p className="text-[10px] font-bold text-violet-600 dark:text-violet-400 uppercase tracking-widest mb-1 ml-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
              Übergang Editieren
            </p>
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-3 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
               <div className="flex flex-col gap-0.5">
                 <span className="text-[9px] font-bold text-slate-400 uppercase">Von</span>
                 <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">{automaton.states.find(s => s.id === selectedTransition.fromId)?.name ?? '?'}</span>
               </div>
               <ArrowRight size={14} className="text-slate-300" />
               <div className="flex flex-col gap-0.5 text-right">
                 <span className="text-[9px] font-bold text-slate-400 uppercase">Nach</span>
                 <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">{automaton.states.find(s => s.id === selectedTransition.toId)?.name ?? '?'}</span>
               </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Symbol</label>
              <input type="text" value={selectedTransition.symbol}
                onChange={e => onUpdateTransition(selectedTransition.id, e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
            <button onClick={() => onDeleteTransition(selectedTransition.id)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-100 dark:border-red-900/30 text-red-500 dark:text-red-400 text-xs font-bold hover:bg-red-50 dark:hover:bg-red-950/30 transition-all active:scale-[0.98]">
              <Trash2 size={14} /> Element entfernen
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/50 space-y-4">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">Statistiken</p>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Zustände"    value={states.length}                          color="indigo" />
            <Stat label="Übergänge"   value={transitions.length}                     color="purple" />
            <Stat label="Endzust."    value={states.filter(s => s.isAccept).length}  color="green"  />
            <Stat label="Startzust."  value={states.filter(s => s.isStart).length}   color="amber"  />
          </div>
          {alphabet.length > 0 && (
            <div className="bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl p-3 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <Hash size={12} /> Alphabet Σ
              </div>
              <div className="flex flex-wrap gap-1.5">
                {alphabet.map(s => (
                  <span key={s} className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg border border-slate-100 dark:border-slate-700 shadow-sm">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <ActionBtn icon={ImageDown}  label="Als Bild (PNG) exportieren" onClick={onExportPNG}    color="indigo" />
        <div className="grid grid-cols-2 gap-2">
          <ActionBtn icon={Download}   label="Export" onClick={onExportJSON}   color="neutral" />
          <ActionBtn icon={Upload}     label="Import" onClick={() => fileRef.current?.click()} color="neutral" />
        </div>
        <ActionBtn icon={RotateCcw}  label="Alles zurücksetzen"        onClick={onClear}        color="red" />
        <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFileImport} />
      </div>
    </aside>
  );
}

function NameInput({ value, onChange, onClear }: {
  value: string;
  onChange: (v: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="group relative">
      <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 ml-1">
        Zustandsname
      </label>
      <div className={[
        'flex items-center gap-2 rounded-2xl border transition-all duration-200',
        'bg-slate-50 dark:bg-slate-800/40',
        'border-slate-100 dark:border-slate-800',
        'focus-within:border-indigo-400 dark:focus-within:border-indigo-500',
        'focus-within:bg-white dark:focus-within:bg-slate-800',
        'focus-within:shadow-[0_0_0_4px_rgba(99,102,241,0.1)]',
      ].join(' ')}>
        <span className="pl-4 text-slate-400 dark:text-slate-500 font-mono text-sm select-none shrink-0 font-bold">
          q
        </span>
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          spellCheck={false}
          placeholder="Name…"
          className={[
            'flex-1 py-3 pr-2 bg-transparent text-sm font-mono font-bold',
            'text-slate-900 dark:text-white',
            'placeholder:text-slate-300 dark:placeholder:text-slate-600',
            'focus:outline-none min-w-0',
          ].join(' ')}
        />
        {value.length > 0 && (
          <button
            onClick={onClear}
            className="shrink-0 mr-2 w-7 h-7 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function Toggle({ label, color, icon: Icon, checked, onChange }: {
  label: string; color: 'green' | 'indigo'; icon: React.ElementType;
  checked: boolean; onChange: (v: boolean) => void;
}) {
  const on = color === 'green' ? 'bg-green-500' : 'bg-indigo-500';
  const text = checked
    ? (color === 'green' ? 'text-green-600 dark:text-green-400' : 'text-indigo-600 dark:text-indigo-400')
    : 'text-slate-400 dark:text-slate-500';

  return (
    <div className="flex items-center justify-between py-1">
      <div className="flex items-center gap-2.5">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${checked ? (color === 'green' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-indigo-100 dark:bg-indigo-900/30') : 'bg-slate-100 dark:bg-slate-800'}`}>
          <Icon size={14} className={text} />
        </div>
        <span className={`text-xs font-bold transition-colors ${checked ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>{label}</span>
      </div>
      <button onClick={() => onChange(!checked)}
        className={['relative inline-flex h-5 w-10 items-center rounded-full transition-all active:scale-95', checked ? on : 'bg-slate-200 dark:bg-slate-700'].join(' ')}>
        <span className={['inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform', checked ? 'translate-x-5.5' : 'translate-x-1'].join(' ')} />
      </button>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  const cls: Record<string, string> = {
    indigo: 'bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border-indigo-100/50 dark:border-indigo-900/30',
    purple: 'bg-purple-50/50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-100/50 dark:border-purple-900/30',
    green:  'bg-green-50/50  dark:bg-green-900/20  text-green-700  dark:text-green-300  border-green-100/50  dark:border-green-900/30',
    amber:  'bg-amber-50/50  dark:bg-amber-900/20  text-amber-700  dark:text-amber-300  border-amber-100/50  dark:border-amber-900/30',
  };
  return (
    <div className={`rounded-2xl px-3 py-2 border flex flex-col gap-1 transition-all hover:shadow-sm ${cls[color]}`}>
      <span className="text-[9px] font-bold uppercase tracking-wider opacity-70">{label}</span>
      <span className="text-lg font-black tabular-nums leading-none">{value}</span>
    </div>
  );
}

function ActionBtn({ icon: Icon, label, onClick, color }: {
  icon: React.ElementType; label: string; onClick: () => void; color: 'indigo' | 'neutral' | 'red';
}) {
  const cls = color === 'indigo'
    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/10'
    : color === 'red'
    ? 'border-red-200 dark:border-red-900/30 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30'
    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800';
  return (
    <button onClick={onClick}
      className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl border text-[11px] font-bold transition-all active:scale-[0.98] ${cls}`}>
      <Icon size={14} strokeWidth={2.5} />
      {label}
    </button>
  );
}

