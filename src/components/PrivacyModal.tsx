import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Shield } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function PrivacyModal({ open, onClose }: Props) {
  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Shield size={20} />
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Datenschutz
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto px-8 py-8 space-y-8 text-sm text-slate-600 dark:text-slate-400 custom-scrollbar leading-relaxed">
          <p className="font-medium text-slate-500 italic">
            Der Schutz Ihrer persönlichen Daten ist uns ein besonderes Anliegen. Wir verarbeiten Ihre Daten ausschließlich auf Grundlage der gesetzlichen Bestimmungen (DSGVO).
          </p>

          <div className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-100 dark:border-slate-800">
             <p>
              Diese Webseite wird über <strong>Cloudflare Pages</strong> bereitgestellt.
              Zur technischen Auslieferung und Absicherung der Seite verarbeitet Cloudflare unvermeidbare Metadaten.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Verantwortlicher</h3>
            <div className="px-5 py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm">
              <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Levin Rüßmann</p>
              <p className="text-xs mb-2">Webentwicklung & Software-Design</p>
              <a href="mailto:levin13c@gmail.com" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                levin13c@gmail.com
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Datenverarbeitung (Cloudflare)</h3>
            <p>
              Cloudflare, Inc. erhebt Daten, die zur stabilen Bereitstellung der Inhalte erforderlich sind. Dies erfolgt auf Basis unseres berechtigten Interesses gemäß Art. 6 Abs. 1 lit. f DSGVO.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'IP-Adresse', 'Browser-Kennung',
                'Betriebssystem', 'Herkunfts-URL',
                'Zeitstempel', 'Angeforderte Datei'
              ].map(item => (
                <li key={item} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/50 dark:bg-slate-800/50 rounded-xl text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-xs">
              Weitere Informationen finden Sie in der{' '}
              <a
                href="https://www.cloudflare.com/privacypolicy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
              >
                Datenschutzerklärung von Cloudflare
              </a>.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Lokale Speicherung</h3>
            <p>
              Sämtliche von Ihnen im Builder erstellten Automaten werden ausschließlich im <strong>lokalen Speicher Ihres Browsers</strong> (LocalStorage) gesichert. 
              Es findet zu keinem Zeitpunkt eine Synchronisierung oder Übertragung Ihrer Entwürfe an unsere oder fremde Server statt. 
              Sie behalten die volle Kontrolle über Ihre Daten.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Ihre Rechte</h3>
            <p>
              Ihnen stehen grundsätzlich die Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerruf und Widerspruch zu. 
              Da wir keine personenbezogenen Daten über den technischen Betrieb hinaus speichern, können Sie Ihre Entwürfe jederzeit selbst durch das Löschen des Browser-Speichers entfernen.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shrink-0 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-8 py-3 rounded-[1.25rem] bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98]"
          >
            Verstanden
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
