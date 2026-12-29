import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowDownRight, ArrowUpRight, CheckCircle2, TrendingUp } from 'lucide-react';
import type { ResultadoGrado } from '../types/pau';
import { formatNota } from '../lib/format';

interface KpiSummaryProps {
  resultados: ResultadoGrado[];
  isDark: boolean;
}

export function KpiSummary({ resultados, isDark }: KpiSummaryProps) {
  const stats = useMemo(() => {
    if (resultados.length === 0) return null;

    let min = resultados[0];
    let max = resultados[0];
    let sum = 0;
    let conMargen = 0;
    let enLimite = 0;

    const porAnio = new Map<number, { sum: number; count: number }>();

    for (const r of resultados) {
      if (r.ultimaNotaCorte < min.ultimaNotaCorte) min = r;
      if (r.ultimaNotaCorte > max.ultimaNotaCorte) max = r;
      sum += r.ultimaNotaCorte;
      if (r.estado === 'margen') conMargen++;
      if (r.estado === 'limite') enLimite++;

      for (const nc of r.grado.notas_corte) {
        const entry = porAnio.get(nc.anio) ?? { sum: 0, count: 0 };
        entry.sum += nc.nota;
        entry.count += 1;
        porAnio.set(nc.anio, entry);
      }
    }

    const evolucion = Array.from(porAnio.entries())
      .sort(([a], [b]) => a - b)
      .map(([anio, { sum: s, count }]) => ({
        anio: String(anio),
        media: Math.round((s / count) * 100) / 100,
      }));

    return {
      min,
      max,
      total: resultados.length,
      conMargen,
      enLimite,
      accesibles: conMargen + enLimite,
      media: sum / resultados.length,
      evolucion,
    };
  }, [resultados]);

  if (!stats) return null;

  const pctAccesibles = Math.round((stats.accesibles / stats.total) * 100);
  const strokeColor = isDark ? '#818cf8' : '#4f46e5';

  return (
    <section
      aria-label="Resumen nacional de la búsqueda"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* KPI 1: Nota más baja */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Corte más bajo en España</span>
          <ArrowDownRight className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {formatNota(stats.min.ultimaNotaCorte)}
        </div>
        <p
          className="mt-1.5 line-clamp-2 text-xs leading-snug text-slate-600 dark:text-slate-400"
          title={`${stats.min.grado.nombre_grado} — ${stats.min.grado.universidad}`}
        >
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {stats.min.grado.siglas || stats.min.grado.universidad}
          </span>
          {' · '}
          {stats.min.grado.nombre_grado.replace(/^(Grado|Doble Grado) en /, '')}
        </p>
      </div>

      {/* KPI 2: Nota más alta */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Corte más alto en España</span>
          <ArrowUpRight className="h-4 w-4 text-rose-600 dark:text-rose-400" />
        </div>
        <div className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {formatNota(stats.max.ultimaNotaCorte)}
        </div>
        <p
          className="mt-1.5 line-clamp-2 text-xs leading-snug text-slate-600 dark:text-slate-400"
          title={`${stats.max.grado.nombre_grado} — ${stats.max.grado.universidad}`}
        >
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {stats.max.grado.siglas || stats.max.grado.universidad}
          </span>
          {' · '}
          {stats.max.grado.nombre_grado.replace(/^(Grado|Doble Grado) en /, '')}
        </p>
      </div>

      {/* KPI 3: Opciones encontradas / accesibles */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Opciones accesibles</span>
          <CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {stats.accesibles}
          </span>
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            de {stats.total} ({pctAccesibles}%)
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span className="text-emerald-700 dark:text-emerald-400">
            {stats.conMargen} con margen
          </span>
          {stats.enLimite > 0 && (
            <span className="text-amber-700 dark:text-amber-400">
              {stats.enLimite} en el límite
            </span>
          )}
        </div>
      </div>

      {/* KPI 4: Media nacional + gráfica de evolución */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>Media nacional</span>
          <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="mt-1 flex items-end justify-between gap-2">
          <div>
            <div className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">
              {formatNota(stats.media)}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Evolución {stats.evolucion[0]?.anio}–
              {stats.evolucion[stats.evolucion.length - 1]?.anio}
            </span>
          </div>
          <div className="h-12 w-28 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.evolucion} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
                <defs>
                  <linearGradient id="kpiEvolutionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="anio" hide />
                <YAxis domain={['dataMin - 0.3', 'dataMax + 0.3']} hide />
                <Tooltip
                  contentStyle={{
                    fontSize: '11px',
                    padding: '4px 8px',
                    borderRadius: '8px',
                    border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    color: isDark ? '#f1f5f9' : '#0f172a',
                  }}
                  formatter={(value) => [formatNota(Number(value), 2), 'Media']}
                />
                <Area
                  type="monotone"
                  dataKey="media"
                  stroke={strokeColor}
                  strokeWidth={2}
                  fill="url(#kpiEvolutionGrad)"
                  dot={{ r: 2.5, fill: strokeColor }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
