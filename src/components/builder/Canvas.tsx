import { useRef, useState, useEffect } from 'react';
import { AutomatonState, Transition, BuilderTool } from '../../types';

export const CANVAS_SVG_ID = 'automaton-svg';
const R = 32;
const ACCEPT_R = 25;

interface CanvasProps {
  states: AutomatonState[];
  transitions: Transition[];
  selectedId: string | null;
  tool: BuilderTool;
  pendingFrom: string | null;
  onCanvasClick: (x: number, y: number) => void;
  onStateClick: (id: string) => void;
  onStateDoubleClick: (id: string) => void;
  onStateMove: (id: string, x: number, y: number) => void;
  onTransitionClick: (id: string) => void;
}

interface TransitionGroup {
  key: string;
  ids: string[];
  label: string;
  path: string;
  lx: number; ly: number; bgW: number;
}

function svgPt(e: MouseEvent | React.MouseEvent, el: SVGSVGElement) {
  const r = el.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

function buildGroups(states: AutomatonState[], transitions: Transition[]): TransitionGroup[] {
  const sm = new Map(states.map(s => [s.id, s]));
  const gm = new Map<string, { ids: string[]; syms: string[]; from: string; to: string }>();
  for (const t of transitions) {
    const k = `${t.fromId}||${t.toId}`;
    if (!gm.has(k)) gm.set(k, { ids: [], syms: [], from: t.fromId, to: t.toId });
    const g = gm.get(k)!;
    g.ids.push(t.id); g.syms.push(t.symbol);
  }
  const out: TransitionGroup[] = [];
  for (const [key, g] of gm) {
    const from = sm.get(g.from), to = sm.get(g.to);
    if (!from || !to) continue;
    const label = g.syms.join(', ');
    const bgW = Math.max(label.length * 8 + 16, 28);
    const bidir = g.from !== g.to && gm.has(`${g.to}||${g.from}`);
    let path: string, lx: number, ly: number;
    if (g.from === g.to) {
      const { x, y } = from;
      path = `M ${x - 16} ${y - R} C ${x - 56} ${y - 95},${x + 56} ${y - 95},${x + 16} ${y - R}`;
      lx = x; ly = y - R - 56;
    } else {
      const dx = to.x - from.x, dy = to.y - from.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = dx / len, ny = dy / len;
      const sx = from.x + nx * R, sy = from.y + ny * R;
      const ex = to.x - nx * (R + 3), ey = to.y - ny * (R + 3);
      if (bidir) {
        const off = 56;
        const cx = (from.x + to.x) / 2 - ny * off;
        const cy = (from.y + to.y) / 2 + nx * off;
        path = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;
        lx = 0.25 * sx + 0.5 * cx + 0.25 * ex - ny * 16;
        ly = 0.25 * sy + 0.5 * cy + 0.25 * ey + nx * 16;
      } else {
        path = `M ${sx} ${sy} L ${ex} ${ey}`;
        lx = (sx + ex) / 2 - ny * 16;
        ly = (sy + ey) / 2 + nx * 16;
      }
    }
    out.push({ key, ids: g.ids, label, path, lx, ly, bgW });
  }
  return out;
}

export default function Canvas({
  states, transitions, selectedId, tool, pendingFrom,
  onCanvasClick, onStateClick, onStateDoubleClick, onStateMove, onTransitionClick,
}: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const isDragging = useRef(false);
  const didDrag = useRef(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!pendingFrom) return;
    const h = (e: MouseEvent) => {
      if (svgRef.current) setMouse(svgPt(e, svgRef.current));
    };
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, [pendingFrom]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCanvasClick(-1, -1); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onCanvasClick]);

  function startDrag(e: React.MouseEvent, stateId: string) {
    if (tool !== 'select') return;
    e.stopPropagation();
    e.preventDefault();

    const svg = svgRef.current!;
    const origin = svgPt(e, svg);
    const state = states.find(s => s.id === stateId)!;
    const offX = origin.x - state.x;
    const offY = origin.y - state.y;

    isDragging.current = false;
    didDrag.current = false;

    const onMove = (ev: MouseEvent) => {
      const p = svgPt(ev, svg);
      isDragging.current = true;
      didDrag.current = true;
      onStateMove(stateId, p.x - offX, p.y - offY);
    };
    const onUp = () => {
      isDragging.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function handleSVGClick(e: React.MouseEvent<SVGSVGElement>) {
    if (didDrag.current) { didDrag.current = false; return; }
    const p = svgPt(e, svgRef.current!);
    onCanvasClick(p.x, p.y);
  }

  const groups = buildGroups(states, transitions);
  const baseCursor = tool === 'addState' ? 'crosshair' : tool === 'delete' ? 'not-allowed' : 'default';

  return (
    <svg
      id={CANVAS_SVG_ID}
      ref={svgRef}
      className="w-full h-full select-none"
      style={{
        cursor: baseCursor,
        backgroundColor: 'var(--canvas-bg, #f8fafc)',
      }}
      onClick={handleSVGClick}
    >
      <style>{`
        :root {
          --canvas-bg: #f8fafc;
          --canvas-dot: #e2e8f0;
          --state-fill: #ffffff;
          --state-stroke: #64748b;
          --state-text: #1e293b;
          --state-sel-fill: #eef2ff;
          --state-sel-stroke: #4f46e5;
          --state-pend-fill: #f5f3ff;
          --state-pend-stroke: #7c3aed;
          --trans-stroke: #94a3b8;
          --trans-sel-stroke: #4f46e5;
          --label-bg: #ffffff;
          --label-text: #475569;
          --start-arrow: #10b981;
        }
        .dark {
          --canvas-bg: #020617;
          --canvas-dot: #1e293b;
          --state-fill: #0f172a;
          --state-stroke: #475569;
          --state-text: #f1f5f9;
          --state-sel-fill: #1e1b4b;
          --state-sel-stroke: #818cf8;
          --state-pend-fill: #2e1065;
          --state-pend-stroke: #a78bfa;
          --trans-stroke: #334155;
          --trans-sel-stroke: #818cf8;
          --label-bg: #0f172a;
          --label-text: #94a3b8;
          --start-arrow: #10b981;
        }
      `}</style>

      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
          <feOffset dx="0" dy="2" result="offsetblur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.1" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="dot-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="16" cy="16" r="1" fill="var(--canvas-dot)" />
        </pattern>
        <marker id="arr"       markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="strokeWidth"><polygon points="0 0,10 4,0 8" fill="var(--trans-stroke)" /></marker>
        <marker id="arr-sel"   markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="strokeWidth"><polygon points="0 0,10 4,0 8" fill="var(--trans-sel-stroke)" /></marker>
        <marker id="arr-pend"  markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="strokeWidth"><polygon points="0 0,10 4,0 8" fill="var(--state-pend-stroke)" /></marker>
        <marker id="arr-start" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="strokeWidth"><polygon points="0 0,10 4,0 8" fill="var(--start-arrow)" /></marker>
      </defs>

      <rect width="100%" height="100%" fill="url(#dot-grid)" />

      {/* Transitions */}
      {groups.map(tg => {
        const sel = tg.ids.some(id => id === selectedId);
        return (
          <g key={tg.key}
             style={{ cursor: tool === 'delete' ? 'not-allowed' : 'pointer' }}
             onClick={e => { e.stopPropagation(); onTransitionClick(tg.ids[0]); }}>
            <path d={tg.path} fill="none" stroke="transparent" strokeWidth="16" />
            <path d={tg.path} fill="none"
              stroke={sel ? 'var(--trans-sel-stroke)' : 'var(--trans-stroke)'}
              strokeWidth={sel ? 2.5 : 2}
              markerEnd={sel ? 'url(#arr-sel)' : 'url(#arr)'}
              className="transition-all duration-200" />
            <rect x={tg.lx - tg.bgW / 2} y={tg.ly - 10} width={tg.bgW} height={20} rx="6"
              fill="var(--label-bg)" stroke={sel ? 'var(--trans-sel-stroke)' : 'var(--canvas-dot)'}
              strokeWidth="1" style={{ pointerEvents: 'none' }} />
            <text x={tg.lx} y={tg.ly} textAnchor="middle" dominantBaseline="middle"
              fontSize="11" fontFamily="monospace" fontWeight={sel ? '700' : '600'}
              fill={sel ? 'var(--trans-sel-stroke)' : 'var(--label-text)'}
              style={{ pointerEvents: 'none' }}>{tg.label}</text>
          </g>
        );
      })}

      {/* Pending-transition dashed preview */}
      {pendingFrom && (() => {
        const from = states.find(s => s.id === pendingFrom);
        if (!from) return null;
        const dx = mouse.x - from.x, dy = mouse.y - from.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        return (
          <path
            d={`M ${from.x + (dx / len) * R} ${from.y + (dy / len) * R} L ${mouse.x} ${mouse.y}`}
            fill="none" stroke="var(--state-pend-stroke)"
            strokeWidth="2.5" strokeDasharray="6 4"
            markerEnd="url(#arr-pend)" style={{ pointerEvents: 'none' }} />
        );
      })()}

      {/* States */}
      {states.map(state => {
        const sel  = state.id === selectedId;
        const pend = state.id === pendingFrom;

        const stroke = pend ? 'var(--state-pend-stroke)' : sel ? 'var(--state-sel-stroke)' : 'var(--state-stroke)';
        const fill   = pend ? 'var(--state-pend-fill)'   : sel ? 'var(--state-sel-fill)'   : 'var(--state-fill)';

        return (
          <g key={state.id}
             transform={`translate(${state.x},${state.y})`}
             style={{ cursor: tool === 'delete' ? 'not-allowed' : tool === 'select' ? 'grab' : 'pointer' }}
             onMouseDown={e => startDrag(e, state.id)}
             onClick={e => {
               e.stopPropagation();
               if (didDrag.current) { didDrag.current = false; return; }
               onStateClick(state.id);
             }}
             onDoubleClick={e => { e.stopPropagation(); onStateDoubleClick(state.id); }}
             filter="url(#shadow)"
          >
            {state.isStart && (
              <path d={`M ${-R - 48} 0 L ${-R - 4} 0`}
                fill="none" stroke="var(--start-arrow)" strokeWidth="3"
                markerEnd="url(#arr-start)" style={{ pointerEvents: 'none' }} />
            )}
            <circle r={R} fill={fill} stroke={stroke} strokeWidth={sel || pend ? 3 : 2} className="transition-all duration-200" />
            {state.isAccept && (
              <circle r={ACCEPT_R} fill="none" stroke={stroke} strokeWidth={sel ? 2.5 : 1.5} className="transition-all duration-200" />
            )}
            <text textAnchor="middle" dominantBaseline="middle"
              fontSize="14" fontWeight="700"
              fontFamily="monospace" fill={sel || pend ? stroke : 'var(--state-text)'}
              style={{ pointerEvents: 'none' }}>
              {state.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

