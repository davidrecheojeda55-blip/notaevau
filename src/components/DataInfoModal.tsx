import { Database, FileCode2, Info, X } from 'lucide-react';

interface DataInfoModalProps {
  open: boolean;
  onClose: () => void;
  totalGrados: number;
  totalUniversidades: number;
  isDemoData: boolean;
}

export function DataInfoModal({
  open,
  onClose,
  totalGrados,
  totalUniversidades,
  isDemoData,
}: DataInfoModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-info-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="data-info-title"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Origen y estructura de datos
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {totalGrados} grados en {totalUniversidades} universidades desde{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] dark:bg-slate-800">
                  data/grados.json
                </code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {isDemoData && (
            <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p>
                <strong>Dataset de demostración:</strong> las notas de corte (2024–2026) y
                ponderaciones actuales son orientativas y representativas para probar la
                herramienta. Verifica siempre la convocatoria oficial de tu universidad.
              </p>
            </div>
          )}

          <p>
            La aplicación funciona de forma 100% abierta y está preparada para importar
            exportaciones oficiales de{' '}
            <strong>QEDU (Ministerio de Universidades)</strong>,{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-slate-800">
              datos.gob.es
            </code>{' '}
            y portales autonómicos de preinscripción universitaria.
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
              <FileCode2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Script incluido en el proyecto
            </div>
            <pre className="overflow-x-auto text-[11px] text-slate-700 dark:text-slate-300">
              <code>node scripts/import_qedu.mjs --input ./raw/qedu.csv --output ./data/grados.json</code>
            </pre>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Consulta{' '}
              <code className="font-medium text-slate-700 dark:text-slate-300">
                docs/GUIA_IMPORTACION_DATOS.md
              </code>{' '}
              para actualizar el catálogo con datos oficiales.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
