import { useEffect, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { formatDiff, formatNota } from '../lib/format';
import {
  calcularResumenPau,
  calcularSimulacionInversa,
  evaluarGrado,
} from '../lib/pauCalculator';
import type { NotasUsuario, ResultadoGrado } from '../types/pau';

interface DegreeDetailDrawerProps {
  resultado: ResultadoGrado | null;
  notas: NotasUsuario;
  isDark: boolean;
  onClose: () => void;
  onApplyNotas: (next: NotasUsuario) => void;
}

export function DegreeDetailDrawer({
  resultado,
  notas,
  isDark,
  onClose,
  onApplyNotas,
}: DegreeDetailDrawerProps) {
  const [simDeltaOblig, setSimDeltaOblig] = useState(0);
  const [simDeltaOpt, setSimDeltaOpt] = useState(0);

  useEffect(() => {
    setSimDeltaOblig(0);
    setSimDeltaOpt(0);
  }, [resultado?.grado.id]);

  useEffect(() => {
    if (!resultado) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resultado, onClose]);

  const simulado = useMemo(() => {
    if (!resultado) return null;
    const clamp = (v: number | null, delta: number) =>
      v === null ? null : Math.min(10, Math.max(0, Math.round((v + delta) * 100) / 100));

    const notasSim: NotasUsuario = {
      ...notas,
      lengua: clamp(notas.lengua, simDeltaOblig),
      historia: clamp(notas.historia, simDeltaOblig),
      lenguaExtranjera: clamp(notas.lenguaExtranjera, simDeltaOblig),
      modalidad: clamp(notas.modalidad, simDeltaOblig),
      optativas: notas.optativas.map((o) => ({
        ...o,
        nota: clamp(o.nota, simDeltaOpt),
      })),
    };
    const resSim = calcularResumenPau(notasSim);
    const evalSim = evaluarGrado(resultado.grado, notasSim, resSim);
    return { notasSim, resSim, evalSim };
  }, [resultado, notas, simDeltaOblig, simDeltaOpt]);

  const inversa = useMemo(() => {
    if (!resultado) return null;
    const resActual = calcularResumenPau(notas);
    return calcularSimulacionInversa(resultado, notas, resActual);
  }, [resultado, notas]);

  if (!resultado || !simulado || !inversa) return null;

  const { grado } = resultado;
  const chartData = [...grado.notas_corte]
    .sort((a, b) => a.anio - b.anio)
    .map((nc) => ({
      anio: String(nc.anio),
      corte: nc.nota,
    }));

  const aplicadasSet = new Set(
    resultado.ponderacionesAplicadas.map((p) => p.asignatura),
  );
  const optativasUsuarioSet = new Set([
    ...notas.optativas.map((o) => o.asignatura),
    ...(notas.incluirModalidadEnAdmision ? [notas.modalidadNombre] : []),
  ]);

  const ponderacionesOrdenadas = Object.entries(grado.ponderaciones).sort(
    ([a, coefA], [b, coefB]) => {
      if (coefB !== coefA) return coefB - coefA;
      return a.localeCompare(b, 'es');
    },
  );

  const activeSim = simDeltaOblig !== 0 || simDeltaOpt !== 0;
  const displayEval = activeSim ? simulado.evalSim : resultado;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-degree-title"
    >
      <div
        className="flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl animate-slide-in-right dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {grado.tipo_centro}
              </span>
              {grado.es_doble_grado && (
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  Doble grado
                </span>
              )}
              <span className="text-slate-500 dark:text-slate-400">
                {grado.rama}
              </span>
            </div>
            <h2
              id="drawer-degree-title"
              className="font-display text-lg font-bold leading-snug text-slate-900 dark:text-white"
            >
              {grado.nombre_grado}
            </h2>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {grado.universidad}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {grado.campus}, {grado.provincia} ({grado.comunidad_autonoma})
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="h-3.5 w-3.5" />
                {grado.plazas} plazas
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de detalle"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Score Comparison Summary */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Corte {resultado.ultimoAnio}
              </div>
              <div className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums dark:text-white">
                {formatNota(resultado.ultimaNotaCorte)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                {activeSim ? 'Nota simulada' : 'Tu admisión'}
              </div>
              <div className="mt-0.5 font-display text-xl font-extrabold text-indigo-700 tabular-nums dark:text-indigo-300">
                {formatNota(displayEval.notaAdmision)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Margen
              </div>
              <div
                className={`mt-0.5 font-display text-xl font-bold tabular-nums ${
                  displayEval.estado === 'margen'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : displayEval.estado === 'limite'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatDiff(displayEval.diferencia)}
              </div>
            </div>
          </div>

          {resultado.reglaAplicada && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{resultado.reglaAplicada}</span>
            </div>
          )}

          {/* Calculadora inversa rápida */}
          <section className="space-y-3">
            <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Calculadora inversa: ¿qué necesitas para entrar?
            </h3>

            {inversa.brecha <= 0 ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="font-semibold">
                    {resultado.estado === 'margen'
                      ? 'Ya superas la nota de corte con margen de seguridad.'
                      : 'Ya alcanzas la nota de corte, aunque el margen es ajustado.'}
                  </p>
                  <p className="mt-0.5 text-xs opacity-90">
                    Tu ventaja actual es de {formatDiff(resultado.diferencia)} puntos respecto a{' '}
                    {resultado.ultimoAnio}. Mantén el ritmo para asegurar plaza ante posibles subidas.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Te faltan{' '}
                  <strong className="text-rose-600 tabular-nums dark:text-rose-400">
                    {formatNota(inversa.brecha, 2)} puntos
                  </strong>{' '}
                  para igualar la última nota de corte ({formatNota(resultado.ultimaNotaCorte)}).
                  Estas son tus vías principales:
                </p>
                {inversa.caminos.map((c) => (
                  <div
                    key={c.titulo}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    {c.viabilidad === 'factible' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : c.viabilidad === 'exigente' ? (
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                    <div className="text-xs leading-relaxed">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {c.titulo}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">{c.detalle}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick interactive objective simulator */}
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/20">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                  Simulador rápido de mejora
                </span>
                {activeSim && (
                  <button
                    type="button"
                    onClick={() => {
                      setSimDeltaOblig(0);
                      setSimDeltaOpt(0);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 hover:underline dark:text-indigo-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reiniciar
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      Subir media Fase Obligatoria
                    </span>
                    <span className="font-semibold text-indigo-700 tabular-nums dark:text-indigo-300">
                      {formatDiff(simDeltaOblig, 2)} pts
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-1}
                    max={3}
                    step={0.1}
                    value={simDeltaOblig}
                    onChange={(e) => setSimDeltaOblig(Number(e.target.value))}
                    className="pau-slider mt-1.5 w-full"
                    style={{ '--slider-pct': `${((simDeltaOblig + 1) / 4) * 100}%` } as React.CSSProperties}
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      Subir notas en tus optativas
                    </span>
                    <span className="font-semibold text-indigo-700 tabular-nums dark:text-indigo-300">
                      {formatDiff(simDeltaOpt, 2)} pts
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-1}
                    max={3}
                    step={0.1}
                    value={simDeltaOpt}
                    onChange={(e) => setSimDeltaOpt(Number(e.target.value))}
                    className="pau-slider mt-1.5 w-full"
                    style={{ '--slider-pct': `${((simDeltaOpt + 1) / 4) * 100}%` } as React.CSSProperties}
                  />
                </div>

                {activeSim && (
                  <button
                    type="button"
                    onClick={() => {
                      onApplyNotas(simulado.notasSim);
                      setSimDeltaOblig(0);
                      setSimDeltaOpt(0);
                    }}
                    className="mt-1 w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                  >
                    Aplicar estas notas simuladas a mi calculadora
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Historical Chart */}
          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Histórico de notas de corte (últimos 3 años)
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {chartData.slice(-3).map((item, idx, arr) => {
                const prev = idx > 0 ? arr[idx - 1].corte : null;
                const diff = prev !== null ? item.corte - prev : null;
                const esUltimo = idx === arr.length - 1;
                return (
                  <div
                    key={item.anio}
                    className={`rounded-xl border px-3 py-2 text-center tabular-nums ${
                      esUltimo
                        ? 'border-slate-300 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-800/80'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/60'
                    }`}
                  >
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Curso {item.anio}
                    </div>
                    <div className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                      {formatNota(item.corte)}
                    </div>
                    <div
                      className={`text-[10px] font-semibold ${
                        diff === null
                          ? 'text-slate-400 dark:text-slate-500'
                          : diff > 0.005
                            ? 'text-rose-600 dark:text-rose-400'
                            : diff < -0.005
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {diff === null ? 'Base' : formatDiff(diff, 2)}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="h-52 w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#1e293b' : '#e2e8f0'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="anio"
                    tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[
                      (dataMin: number) =>
                        Math.max(5, Math.floor(Math.min(dataMin, displayEval.notaAdmision ?? dataMin) - 0.5)),
                      (dataMax: number) =>
                        Math.min(14, Math.ceil(Math.max(dataMax, displayEval.notaAdmision ?? dataMax) + 0.5)),
                    ]}
                    tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' }}
                    tickFormatter={(v) => formatNota(Number(v), 1)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '10px',
                      border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                    }}
                    formatter={(val) => [formatNota(Number(val)), 'Nota de corte']}
                  />
                  {displayEval.notaAdmision !== null && (
                    <ReferenceLine
                      y={displayEval.notaAdmision}
                      stroke={isDark ? '#818cf8' : '#4f46e5'}
                      strokeDasharray="5 4"
                      strokeWidth={1.5}
                      label={{
                        value: `Tú: ${formatNota(displayEval.notaAdmision, 2)}`,
                        position: 'insideTopRight',
                        fill: isDark ? '#a5b4fc' : '#4338ca',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="corte"
                    stroke={isDark ? '#f8fafc' : '#0f172a'}
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: isDark ? '#f8fafc' : '#0f172a' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Ponderaciones Table */}
          <section className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Tabla de ponderaciones ({grado.siglas || grado.universidad})
            </h3>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Asignatura</th>
                    <th className="px-3 py-2 text-right font-semibold">Coef.</th>
                    <th className="px-3 py-2 text-right font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
                  {ponderacionesOrdenadas.map(([asignatura, coef]) => {
                    const esAplicada = aplicadasSet.has(asignatura);
                    const laTienes = optativasUsuarioSet.has(asignatura);
                    return (
                      <tr
                        key={asignatura}
                        className={
                          esAplicada
                            ? 'bg-indigo-50/60 dark:bg-indigo-500/10'
                            : ''
                        }
                      >
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                          {asignatura}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums">
                          <span
                            className={`rounded-md px-1.5 py-0.5 ${
                              coef === 0.2
                                ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {String(coef).replace('.', ',')}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">
                          {esAplicada ? (
                            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                              Aplicada
                            </span>
                          ) : laTienes ? (
                            <span className="text-slate-500 dark:text-slate-400">
                              No elegida
                            </span>
                          ) : (
                            <span className="text-slate-300 dark:text-slate-600">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
