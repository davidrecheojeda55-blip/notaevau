import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  Minus,
  Users,
} from 'lucide-react';
import { NOMBRE_CORTO_ASIGNATURA } from '../data/catalogs';
import { formatDiff, formatNota } from '../lib/format';
import type { ResultadoGrado } from '../types/pau';

interface DegreeCardProps {
  resultado: ResultadoGrado;
  onSelect: (resultado: ResultadoGrado) => void;
}

export function DegreeCard({ resultado, onSelect }: DegreeCardProps) {
  const {
    grado,
    variacion,
    notaAdmision,
    ponderacionesAplicadas,
    diferencia,
    estado,
    motivoCoincidencia,
  } = resultado;

  const ultimos3 = [...grado.notas_corte]
    .sort((a, b) => a.anio - b.anio)
    .slice(-3);

  const renderBadge = () => {
    if (estado === 'margen') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Entras con margen ({formatDiff(diferencia)})
        </span>
      );
    }
    if (estado === 'limite') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
          <Clock className="h-3.5 w-3.5" />
          En el límite / Lista de espera ({formatDiff(diferencia)})
        </span>
      );
    }
    if (estado === 'insuficiente') {
      const falta = Math.abs(diferencia ?? 0);
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30">
          <AlertCircle className="h-3.5 w-3.5" />
          Te faltan {formatNota(falta, 2)} puntos
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
        Acceso no superado
      </span>
    );
  };

  const renderTrend = () => {
    if (variacion === null) return null;
    if (variacion > 0.005) {
      return (
        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-rose-600 tabular-nums dark:text-rose-400">
          <ArrowUp className="h-3 w-3" />+{formatNota(variacion, 2)}
        </span>
      );
    }
    if (variacion < -0.005) {
      return (
        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
          <ArrowDown className="h-3 w-3" />
          {formatNota(variacion, 2)}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
        <Minus className="h-3 w-3" />
        0,00
      </span>
    );
  };

  return (
    <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-indigo-300/80 hover:shadow-[0_6px_20px_-8px_rgba(15,23,42,0.12)] sm:p-5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40">
      {/* Top row: Meta + status badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {grado.tipo_centro}
          </span>
          {grado.es_doble_grado && (
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              Doble grado
            </span>
          )}
          {motivoCoincidencia && motivoCoincidencia !== 'Coincidencia directa' && (
            <span className="text-slate-400 dark:text-slate-500">
              · {motivoCoincidencia}
            </span>
          )}
        </div>
        {renderBadge()}
      </div>

      {/* Main content row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        {/* Title & University */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="font-display text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
            {grado.nombre_grado}
          </h3>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {grado.universidad}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {grado.campus}, {grado.provincia} ({grado.comunidad_autonoma})
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Users className="h-3.5 w-3.5 shrink-0" />
              {grado.plazas} plazas
            </span>
          </div>

          {/* Applied ponderaciones */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
            {ponderacionesAplicadas.length > 0 ? (
              <>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Te ponderan:
                </span>
                {ponderacionesAplicadas.map((p) => (
                  <span
                    key={p.asignatura}
                    title={`${p.asignatura}: ${formatNota(p.nota, 2)} × ${String(p.coeficiente).replace('.', ',')} = +${formatNota(p.aporte, 3)}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 tabular-nums dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300"
                  >
                    <span>{NOMBRE_CORTO_ASIGNATURA[p.asignatura] ?? p.asignatura}</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      ×{String(p.coeficiente).replace('.', ',')}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      (+{formatNota(p.aporte, 2)})
                    </span>
                  </span>
                ))}
              </>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Sin optativas aprobadas (≥ 5) que ponderen en este grado
              </span>
            )}
          </div>
        </div>

        {/* Scores comparison: 3-year cutoff history + personalized admission */}
        <div className="flex shrink-0 flex-wrap items-stretch justify-between gap-4 border-t border-slate-100 pt-3 md:flex-col md:items-end md:justify-start md:border-t-0 md:border-l md:pl-5 md:pt-0 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-[11px] font-medium text-slate-500 md:justify-end dark:text-slate-400">
              <span>Notas de corte (últimos 3 años)</span>
              {renderTrend()}
            </div>
            <div className="flex items-center gap-2">
              {ultimos3.map((nc, idx) => {
                const esUltimo = idx === ultimos3.length - 1;
                return (
                  <div
                    key={nc.anio}
                    className={`rounded-lg px-2.5 py-1.5 text-center tabular-nums ${
                      esUltimo
                        ? 'border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800'
                        : 'bg-slate-50 dark:bg-slate-950/70'
                    }`}
                  >
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {nc.anio}
                    </div>
                    <div
                      className={`font-display text-sm font-bold ${
                        esUltimo
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {formatNota(nc.nota)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-baseline justify-end gap-2 self-end md:self-auto">
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Tu admisión:
            </span>
            <span className="font-display text-2xl font-extrabold leading-none text-indigo-700 tabular-nums dark:text-indigo-300">
              {formatNota(notaAdmision)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer action */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {resultado.reglaAplicada ? (
            <span className="text-amber-700 dark:text-amber-400">
              {resultado.reglaAplicada}
            </span>
          ) : (
            grado.rama
          )}
        </span>

        <button
          type="button"
          onClick={() => onSelect(resultado)}
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <span>Ver detalle / Simular objetivo</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
