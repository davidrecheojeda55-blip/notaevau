import { AlertTriangle, Check, Info, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { NOMBRE_CORTO_ASIGNATURA, ASIGNATURAS_MODALIDAD, ASIGNATURAS_PONDERABLES, COMUNIDADES_AUTONOMAS, LENGUAS_EXTRANJERAS, REGLAS_POR_COMUNIDAD } from '../data/catalogs';
import { formatNota, parseInputNota } from '../lib/format';
import type { HistoriaOpcion, NotasUsuario, ResumenPau } from '../types/pau';

interface CalculatorPanelProps {
  notas: NotasUsuario;
  resumen: ResumenPau;
  onChange: (next: NotasUsuario) => void;
  onReset: () => void;
  guardadoReciente: boolean;
}

interface NotaFieldProps {
  id: string;
  label: string;
  value: number | null;
  onChange: (val: number | null) => void;
  showSlider: boolean;
  hint?: string;
}

function NotaField({ id, label, value, onChange, showSlider, hint }: NotaFieldProps) {
  const numVal = value ?? 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={10}
          step={0.05}
          placeholder="0–10"
          value={value === null ? '' : value}
          onChange={(e) => onChange(parseInputNota(e.target.value))}
          className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 tabular-nums transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-400"
        />
      </div>
      {showSlider && (
        <input
          type="range"
          min={0}
          max={10}
          step={0.1}
          value={numVal}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`Ajustar ${label}`}
          className="pau-slider w-full"
          style={{ '--slider-pct': `${numVal * 10}%` } as React.CSSProperties}
        />
      )}
      {hint && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}

export function CalculatorPanel({
  notas,
  resumen,
  onChange,
  onReset,
  guardadoReciente,
}: CalculatorPanelProps) {
  const showSliders = notas.modo === 'estimacion';
  const regla = REGLAS_POR_COMUNIDAD[notas.comunidadExamen];

  const handleAddOptativa = () => {
    if (notas.optativas.length >= 4) return;
    const usadas = new Set(notas.optativas.map((o) => o.asignatura));
    const disponible =
      ASIGNATURAS_PONDERABLES.find(
        (a) => !usadas.has(a.nombre) && a.nombre !== notas.modalidadNombre,
      )?.nombre ?? ASIGNATURAS_PONDERABLES[0].nombre;

    onChange({
      ...notas,
      optativas: [
        ...notas.optativas,
        {
          id: `opt-${Date.now()}`,
          asignatura: disponible,
          nota: notas.modo === 'estimacion' ? 7.5 : null,
        },
      ],
    });
  };

  const handleUpdateOptativa = (
    id: string,
    patch: { asignatura?: string; nota?: number | null },
  ) => {
    onChange({
      ...notas,
      optativas: notas.optativas.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    });
  };

  const handleRemoveOptativa = (id: string) => {
    onChange({
      ...notas,
      optativas: notas.optativas.filter((o) => o.id !== id),
    });
  };

  return (
    <aside
      aria-label="Calculadora de nota PAU"
      className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header + Live CAU readout */}
      <div className="border-b border-slate-100 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Calculadora PAU / Selectividad
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {notas.modo === 'estimacion'
                ? 'Simula notas para estimar tus opciones'
                : 'Introduce tus calificaciones definitivas'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {guardadoReciente && (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
                title="Guardado automáticamente en tu navegador"
              >
                <Check className="h-3 w-3" />
                Guardado
              </span>
            )}
            <button
              type="button"
              onClick={onReset}
              title="Restablecer notas de ejemplo"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Live Admisión / 14 summary strip */}
        <div className="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nota de Admisión
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-2xl font-extrabold tracking-tight text-indigo-700 tabular-nums dark:text-indigo-400">
                {formatNota(resumen.notaAdmision14)}
              </span>
              <span className="text-xs font-semibold text-slate-400 tabular-nums">
                / 14
              </span>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-slate-200/70 pt-2 text-[11px] text-slate-600 tabular-nums dark:border-slate-800 dark:text-slate-400">
            <span>
              CAU (sobre 10):{' '}
              <strong className="text-slate-900 dark:text-slate-200">
                {formatNota(resumen.cau)}
              </strong>
            </span>
            <span className="text-right">
              Optativas:{' '}
              <strong className="text-indigo-700 dark:text-indigo-300">
                +{formatNota(resumen.sumaAdmisionBase)}
              </strong>
            </span>
            <span>
              Bach (60%):{' '}
              <strong className="text-slate-900 dark:text-slate-200">
                {formatNota(resumen.mediaBachillerato, 2)}
              </strong>
            </span>
            <span className="text-right">
              Oblig (40%):{' '}
              <strong className="text-slate-900 dark:text-slate-200">
                {formatNota(resumen.notaFaseObligatoria, 2)}
              </strong>
            </span>
          </div>
          {resumen.ponderacionesBase.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {resumen.ponderacionesBase.map((p) => (
                <span
                  key={p.asignatura}
                  title={`${p.asignatura}: ${formatNota(p.nota, 2)} × 0,2 = +${formatNota(p.aporte, 3)}`}
                  className="inline-flex items-center gap-1 rounded-md border border-indigo-100 bg-indigo-50/70 px-1.5 py-0.5 text-[10px] font-medium text-indigo-800 tabular-nums dark:border-indigo-900/50 dark:bg-indigo-500/15 dark:text-indigo-300"
                >
                  {NOMBRE_CORTO_ASIGNATURA[p.asignatura] ?? p.asignatura} ×0,2 (+{formatNota(p.aporte, 2)})
                </span>
              ))}
            </div>
          )}
          {resumen.completo && (!resumen.superaFaseObligatoria || !resumen.superaCau) && (
            <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {!resumen.superaFaseObligatoria
                  ? 'La fase obligatoria debe ser ≥ 4,000 para superar la PAU.'
                  : 'La Nota de Acceso (CAU) debe ser ≥ 5,000 para acceder a la universidad.'}
              </span>
            </div>
          )}
          <p className="mt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            Cálculo estimado sobre 14 con tus 2 mejores materias (×0,2). En cada grado se ajusta con la ponderación exacta de su universidad (0,1 o 0,2).
          </p>
        </div>
      </div>

      {/* Scrollable form body */}
      <div className="space-y-5 p-4">
        {/* Comunidad Autónoma de examen */}
        <div className="space-y-1.5">
          <label
            htmlFor="ccaa-examen"
            className="text-xs font-semibold text-slate-900 dark:text-slate-100"
          >
            Comunidad Autónoma de examen
          </label>
          <select
            id="ccaa-examen"
            value={notas.comunidadExamen}
            onChange={(e) => onChange({ ...notas, comunidadExamen: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {COMUNIDADES_AUTONOMAS.map((c) => (
              <option key={c.nombre} value={c.nombre}>
                {c.nombre}
              </option>
            ))}
          </select>
          {regla && (
            <p className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              <Info className="mt-0.5 h-3 w-3 shrink-0 text-indigo-500" />
              <span>{regla.descripcionRegla}</span>
            </p>
          )}
        </div>

        {/* Bachillerato */}
        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Bachillerato (60%)
            </h3>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-300">
              Media: {formatNota(resumen.mediaBachillerato, 2)}
            </span>
          </div>
          <NotaField
            id="bach-1"
            label="1º de Bachillerato"
            value={notas.bachillerato1}
            onChange={(val) => onChange({ ...notas, bachillerato1: val })}
            showSlider={showSliders}
          />
          <NotaField
            id="bach-2"
            label="2º de Bachillerato"
            value={notas.bachillerato2}
            onChange={(val) => onChange({ ...notas, bachillerato2: val })}
            showSlider={showSliders}
          />
        </div>

        {/* Fase Obligatoria */}
        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Fase Obligatoria (40%)
            </h3>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-300">
              Media: {formatNota(resumen.notaFaseObligatoria, 2)}
            </span>
          </div>

          <NotaField
            id="oblig-lengua"
            label="Lengua Castellana y Literatura II"
            value={notas.lengua}
            onChange={(val) => onChange({ ...notas, lengua: val })}
            showSlider={showSliders}
          />

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <select
                aria-label="Elegir Historia de España o Historia de la Filosofía"
                value={notas.historiaOpcion}
                onChange={(e) =>
                  onChange({ ...notas, historiaOpcion: e.target.value as HistoriaOpcion })
                }
                className="max-w-[190px] truncate rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="Historia de España">Historia de España</option>
                <option value="Historia de la Filosofía">Historia de la Filosofía</option>
              </select>
              <input
                id="oblig-historia"
                type="number"
                inputMode="decimal"
                min={0}
                max={10}
                step={0.05}
                placeholder="0–10"
                value={notas.historia === null ? '' : notas.historia}
                onChange={(e) => onChange({ ...notas, historia: parseInputNota(e.target.value) })}
                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            {showSliders && (
              <input
                type="range"
                min={0}
                max={10}
                step={0.1}
                value={notas.historia ?? 0}
                onChange={(e) => onChange({ ...notas, historia: Number(e.target.value) })}
                className="pau-slider w-full"
                style={{ '--slider-pct': `${(notas.historia ?? 0) * 10}%` } as React.CSSProperties}
              />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Lengua Extr. II
                </span>
                <select
                  aria-label="Idioma de Lengua Extranjera II"
                  value={notas.lenguaExtranjeraNombre}
                  onChange={(e) =>
                    onChange({ ...notas, lenguaExtranjeraNombre: e.target.value })
                  }
                  className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  {LENGUAS_EXTRANJERAS.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
              <input
                id="oblig-idioma"
                type="number"
                inputMode="decimal"
                min={0}
                max={10}
                step={0.05}
                placeholder="0–10"
                value={notas.lenguaExtranjera === null ? '' : notas.lenguaExtranjera}
                onChange={(e) =>
                  onChange({ ...notas, lenguaExtranjera: parseInputNota(e.target.value) })
                }
                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            {showSliders && (
              <input
                type="range"
                min={0}
                max={10}
                step={0.1}
                value={notas.lenguaExtranjera ?? 0}
                onChange={(e) =>
                  onChange({ ...notas, lenguaExtranjera: Number(e.target.value) })
                }
                className="pau-slider w-full"
                style={{ '--slider-pct': `${(notas.lenguaExtranjera ?? 0) * 10}%` } as React.CSSProperties}
              />
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <select
                aria-label="Materia de modalidad"
                value={notas.modalidadNombre}
                onChange={(e) =>
                  onChange({ ...notas, modalidadNombre: e.target.value })
                }
                className="max-w-[190px] truncate rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                {ASIGNATURAS_MODALIDAD.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                id="oblig-modalidad"
                type="number"
                inputMode="decimal"
                min={0}
                max={10}
                step={0.05}
                placeholder="0–10"
                value={notas.modalidad === null ? '' : notas.modalidad}
                onChange={(e) =>
                  onChange({ ...notas, modalidad: parseInputNota(e.target.value) })
                }
                className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            {showSliders && (
              <input
                type="range"
                min={0}
                max={10}
                step={0.1}
                value={notas.modalidad ?? 0}
                onChange={(e) => onChange({ ...notas, modalidad: Number(e.target.value) })}
                className="pau-slider w-full"
                style={{ '--slider-pct': `${(notas.modalidad ?? 0) * 10}%` } as React.CSSProperties}
              />
            )}
            <label className="mt-1 flex cursor-pointer items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <input
                type="checkbox"
                checked={notas.incluirModalidadEnAdmision}
                onChange={(e) =>
                  onChange({ ...notas, incluirModalidadEnAdmision: e.target.checked })
                }
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Permitir que también pondere en admisión si ≥ 5</span>
            </label>
          </div>
        </div>

        {/* Fase de Admisión / Voluntaria */}
        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Fase de Admisión (hasta +4 pts)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Se eligen automáticamente las 2 mejores (≥ 5)
              </p>
            </div>
            <span className="text-[11px] font-medium text-slate-400 tabular-nums">
              {notas.optativas.length}/4
            </span>
          </div>

          <div className="space-y-2.5">
            {notas.optativas.map((opt, idx) => (
              <div
                key={opt.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label={`Asignatura optativa ${idx + 1}`}
                    value={opt.asignatura}
                    onChange={(e) =>
                      handleUpdateOptativa(opt.id, { asignatura: e.target.value })
                    }
                    className="min-w-0 flex-1 truncate rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {ASIGNATURAS_PONDERABLES.map((a) => (
                      <option key={a.nombre} value={a.nombre}>
                        {a.nombre}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={10}
                    step={0.05}
                    placeholder="0–10"
                    aria-label={`Nota de ${opt.asignatura}`}
                    value={opt.nota === null ? '' : opt.nota}
                    onChange={(e) =>
                      handleUpdateOptativa(opt.id, {
                        nota: parseInputNota(e.target.value),
                      })
                    }
                    className="w-14 shrink-0 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-right text-xs font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveOptativa(opt.id)}
                    aria-label={`Eliminar ${opt.asignatura}`}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {showSliders && (
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.1}
                    value={opt.nota ?? 0}
                    onChange={(e) =>
                      handleUpdateOptativa(opt.id, { nota: Number(e.target.value) })
                    }
                    className="pau-slider mt-2 w-full"
                    style={{ '--slider-pct': `${(opt.nota ?? 0) * 10}%` } as React.CSSProperties}
                  />
                )}
              </div>
            ))}
          </div>

          {notas.optativas.length < 4 && (
            <button
              type="button"
              onClick={handleAddOptativa}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2 text-xs font-semibold text-indigo-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:text-indigo-400 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-950/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Añadir asignatura optativa
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
