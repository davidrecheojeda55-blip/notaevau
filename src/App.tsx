import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Info,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CalculatorPanel } from './components/CalculatorPanel';
import { DataInfoModal } from './components/DataInfoModal';
import { DegreeCard } from './components/DegreeCard';
import { DegreeDetailDrawer } from './components/DegreeDetailDrawer';
import { KpiSummary } from './components/KpiSummary';
import { Navbar } from './components/Navbar';
import { SUGERENCIAS_BUSQUEDA } from './data/catalogs';
import { loadGrados } from './lib/dataSource';
import { formatNota } from './lib/format';
import { calcularResumenPau, evaluarGrado } from './lib/pauCalculator';
import { matchGradoQuery } from './lib/search';
import {
  loadNotasFromStorage,
  loadTemaFromStorage,
  NOTAS_POR_DEFECTO,
  saveNotasToStorage,
  saveTemaToStorage,
} from './lib/storage';
import type {
  CalculadoraModo,
  CriterioOrden,
  FiltroAcceso,
  FiltroCentro,
  FiltroTipoGrado,
  Grado,
  NotasUsuario,
  ResultadoGrado,
} from './types/pau';

export function App() {
  const [grados, setGrados] = useState<Grado[]>([]);
  const [isDemoData, setIsDemoData] = useState(true);
  const [loading, setLoading] = useState(true);

  const [notas, setNotas] = useState<NotasUsuario>(() => loadNotasFromStorage());
  const [guardadoReciente, setGuardadoReciente] = useState(false);

  const [tema, setTema] = useState<'light' | 'dark'>(() => loadTemaFromStorage());
  const [mobileCalcOpen, setMobileCalcOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);

  // Search & filters
  const [busqueda, setBusqueda] = useState('');
  const [filtroCcaa, setFiltroCcaa] = useState('todas');
  const [filtroProvincia, setFiltroProvincia] = useState('todas');
  const [filtroUniversidad, setFiltroUniversidad] = useState('todas');
  const [filtroCentro, setFiltroCentro] = useState<FiltroCentro>('todos');
  const [filtroTipoGrado, setFiltroTipoGrado] = useState<FiltroTipoGrado>('todos');
  const [filtroAcceso, setFiltroAcceso] = useState<FiltroAcceso>('todos');
  const [orden, setOrden] = useState<CriterioOrden>('cercania');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);

  // Detail drawer
  const [selectedGradoId, setSelectedGradoId] = useState<string | null>(null);

  // Apply dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (tema === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTemaToStorage(tema);
  }, [tema]);

  // Load dataset
  useEffect(() => {
    let active = true;
    loadGrados().then((res) => {
      if (!active) return;
      setGrados(res.grados);
      setIsDemoData(res.isDemoData);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist user grades to localStorage with subtle feedback
  useEffect(() => {
    saveNotasToStorage(notas);
    setGuardadoReciente(true);
    const timer = window.setTimeout(() => setGuardadoReciente(false), 1600);
    return () => window.clearTimeout(timer);
  }, [notas]);

  const resumen = useMemo(() => calcularResumenPau(notas), [notas]);

  const totalUniversidades = useMemo(
    () => new Set(grados.map((g) => g.universidad)).size,
    [grados],
  );

  // Reset pagination when filters/search/sort change
  useEffect(() => {
    setVisibleCount(24);
  }, [
    busqueda,
    filtroCcaa,
    filtroProvincia,
    filtroUniversidad,
    filtroCentro,
    filtroTipoGrado,
    filtroAcceso,
    orden,
  ]);

  // Cascading location & university filter options
  const comunidadesOptions = useMemo(() => {
    const set = new Set(grados.map((g) => g.comunidad_autonoma));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [grados]);

  const provinciasOptions = useMemo(() => {
    const source =
      filtroCcaa === 'todas'
        ? grados
        : grados.filter((g) => g.comunidad_autonoma === filtroCcaa);
    const set = new Set(source.map((g) => g.provincia));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [grados, filtroCcaa]);

  const universidadesOptions = useMemo(() => {
    const source = grados.filter((g) => {
      if (filtroCcaa !== 'todas' && g.comunidad_autonoma !== filtroCcaa) return false;
      if (filtroProvincia !== 'todas' && g.provincia !== filtroProvincia) return false;
      if (filtroCentro !== 'todos' && g.tipo_centro !== filtroCentro) return false;
      return true;
    });
    const set = new Set(source.map((g) => g.universidad));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [grados, filtroCcaa, filtroProvincia, filtroCentro]);

  // Evaluate every degree personalized to the user's grades & CCAA rules
  const resultadosFiltrados = useMemo(() => {
    const query = busqueda.trim();

    const evaluados: ResultadoGrado[] = [];
    for (const grado of grados) {
      if (filtroCcaa !== 'todas' && grado.comunidad_autonoma !== filtroCcaa) continue;
      if (filtroProvincia !== 'todas' && grado.provincia !== filtroProvincia) continue;
      if (filtroUniversidad !== 'todas' && grado.universidad !== filtroUniversidad) continue;
      if (filtroCentro !== 'todos' && grado.tipo_centro !== filtroCentro) continue;
      if (filtroTipoGrado === 'simple' && grado.es_doble_grado) continue;
      if (filtroTipoGrado === 'doble' && !grado.es_doble_grado) continue;

      let relevancia = 0;
      let motivo: string | null = null;
      if (query) {
        const match = matchGradoQuery(grado, query);
        if (match.score === 0) continue;
        relevancia = match.score;
        motivo = match.motivo;
      }

      const evaluado = evaluarGrado(grado, notas, resumen, relevancia, motivo);

      if (filtroAcceso === 'margen' && evaluado.estado !== 'margen') continue;
      if (filtroAcceso === 'limite' && evaluado.estado !== 'limite') continue;
      if (
        filtroAcceso === 'accesibles' &&
        evaluado.estado !== 'margen' &&
        evaluado.estado !== 'limite'
      ) {
        continue;
      }
      if (
        filtroAcceso === 'insuficiente' &&
        evaluado.estado !== 'insuficiente' &&
        evaluado.estado !== 'no_superado'
      ) {
        continue;
      }

      evaluados.push(evaluado);
    }

    evaluados.sort((a, b) => {
      // When searching, prioritize strong direct matches gently if using default sort
      if (query && orden === 'cercania' && Math.abs(b.relevanciaBusqueda - a.relevanciaBusqueda) >= 20) {
        return b.relevanciaBusqueda - a.relevanciaBusqueda;
      }
      switch (orden) {
        case 'corte_asc':
          return a.ultimaNotaCorte - b.ultimaNotaCorte;
        case 'corte_desc':
          return b.ultimaNotaCorte - a.ultimaNotaCorte;
        case 'admision_desc':
          return (b.notaAdmision ?? -1) - (a.notaAdmision ?? -1);
        case 'plazas_desc':
          return b.grado.plazas - a.grado.plazas;
        case 'nombre_asc':
          return a.grado.nombre_grado.localeCompare(b.grado.nombre_grado, 'es');
        case 'cercania':
        default: {
          // Put reachable/close degrees near the top, sorted by closest margin first
          const scoreA = a.diferencia !== null ? Math.abs(a.diferencia) : 99;
          const scoreB = b.diferencia !== null ? Math.abs(b.diferencia) : 99;
          const groupA = a.estado === 'margen' ? 0 : a.estado === 'limite' ? 1 : 2;
          const groupB = b.estado === 'margen' ? 0 : b.estado === 'limite' ? 1 : 2;
          if (groupA !== groupB) return groupA - groupB;
          if (groupA === 0) return (b.diferencia ?? 0) - (a.diferencia ?? 0);
          return scoreA - scoreB;
        }
      }
    });

    return evaluados;
  }, [
    grados,
    busqueda,
    filtroCcaa,
    filtroProvincia,
    filtroUniversidad,
    filtroCentro,
    filtroTipoGrado,
    filtroAcceso,
    orden,
    notas,
    resumen,
  ]);

  const selectedResultado = useMemo(() => {
    if (!selectedGradoId) return null;
    const found = resultadosFiltrados.find((r) => r.grado.id === selectedGradoId);
    if (found) return found;
    const grado = grados.find((g) => g.id === selectedGradoId);
    return grado ? evaluarGrado(grado, notas, resumen) : null;
  }, [selectedGradoId, resultadosFiltrados, grados, notas, resumen]);

  const hayFiltrosActivos =
    filtroCcaa !== 'todas' ||
    filtroProvincia !== 'todas' ||
    filtroUniversidad !== 'todas' ||
    filtroCentro !== 'todos' ||
    filtroTipoGrado !== 'todos' ||
    filtroAcceso !== 'todos' ||
    busqueda.trim() !== '';

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroCcaa('todas');
    setFiltroProvincia('todas');
    setFiltroUniversidad('todas');
    setFiltroCentro('todos');
    setFiltroTipoGrado('todos');
    setFiltroAcceso('todos');
  };

  const handleModoChange = (modo: CalculadoraModo) => {
    setNotas((prev) => ({ ...prev, modo }));
  };

  const handleCcaaChange = (value: string) => {
    setFiltroCcaa(value);
    setFiltroProvincia('todas');
    setFiltroUniversidad('todas');
  };

  const handleProvinciaChange = (value: string) => {
    setFiltroProvincia(value);
    setFiltroUniversidad('todas');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar
        modo={notas.modo}
        onModoChange={handleModoChange}
        tema={tema}
        onToggleTema={() => setTema((t) => (t === 'light' ? 'dark' : 'light'))}
        isDemoData={isDemoData}
        onOpenDataInfo={() => setDataModalOpen(true)}
      />

      {/* Discrete demo dataset notice */}
      {isDemoData && (
        <div className="border-b border-slate-200/70 bg-white/60 dark:border-slate-800/70 dark:bg-slate-900/40">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
              Datos orientativos de demostración ({grados.length} grados en{' '}
              {totalUniversidades} universidades de toda España). Preparado para conectar
              CSV oficial de QEDU / datos.gob.es.
            </span>
            <button
              type="button"
              onClick={() => setDataModalOpen(true)}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Ver guía de importación
            </button>
          </div>
        </div>
      )}

      {/* Mobile compact score bar */}
      <div className="sticky top-[105px] z-20 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md sm:top-[61px] lg:hidden dark:border-slate-800 dark:bg-slate-900/95">
        <button
          type="button"
          onClick={() => setMobileCalcOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Tu CAU:
            </span>
            <span className="font-display text-lg font-extrabold text-indigo-700 tabular-nums dark:text-indigo-400">
              {formatNota(resumen.cau)}
            </span>
            <span className="text-[11px] text-slate-400">
              ({notas.comunidadExamen})
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {mobileCalcOpen ? 'Ocultar notas' : 'Editar notas'}
            {mobileCalcOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </button>
      </div>

      {/* Main layout */}
      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left rail: Calculator */}
          <div
            className={`${
              mobileCalcOpen ? 'block' : 'hidden'
            } w-full shrink-0 lg:sticky lg:top-[84px] lg:block lg:max-h-[calc(100vh-104px)] lg:w-[356px] lg:overflow-y-auto lg:pr-1`}
          >
            <CalculatorPanel
              notas={notas}
              resumen={resumen}
              onChange={setNotas}
              onReset={() => setNotas(NOTAS_POR_DEFECTO)}
              guardadoReciente={guardadoReciente}
            />
          </div>

          {/* Right workspace: Search, KPIs, Filters & Results */}
          <div className="min-w-0 flex-1 space-y-5">
            {/* Heading & Smart Search */}
            <section className="space-y-3">
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px] dark:text-white">
                  {busqueda.trim()
                    ? `Resultados para «${busqueda.trim()}»`
                    : 'Explora qué carreras encajan con tu nota'}
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Recalculamos automáticamente tu{' '}
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">
                    Nota de Admisión sobre 14
                  </strong>{' '}
                  según las ponderaciones específicas de cada grado y universidad.
                </p>
              </div>

              {/* Search bar */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Busca carrera, familia o ciudad (ej. Finanzas, ADE, Marketing, Medicina, Madrid...)"
                  aria-label="Buscar carreras, familias de grados o universidades"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400"
                />
                {busqueda && (
                  <button
                    type="button"
                    onClick={() => setBusqueda('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Quick discovery chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    busqueda.trim() === ''
                      ? 'bg-slate-900 text-white dark:bg-indigo-600'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  Explorar todo
                </button>
                {SUGERENCIAS_BUSQUEDA.map((term) => {
                  const active = busqueda.trim().toLowerCase() === term.toLowerCase();
                  return (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setBusqueda(term)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300'
                      }`}
                    >
                      {term}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* KPI Summary + Mini Evolution Chart */}
            {!loading && resultadosFiltrados.length > 0 && (
              <KpiSummary resultados={resultadosFiltrados} isDark={tema === 'dark'} />
            )}

            {/* Filter & Sort Toolbar */}
            <section
              aria-label="Filtros y ordenación"
              className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setShowFiltersMobile((s) => !s)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filtros y orden
                </button>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {resultadosFiltrados.length} opciones
                </span>
              </div>

              <div
                className={`${
                  showFiltersMobile ? 'flex' : 'hidden'
                } mt-3 flex-col gap-2.5 lg:mt-0 lg:flex`}
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <select
                    aria-label="Filtrar por Comunidad Autónoma"
                    value={filtroCcaa}
                    onChange={(e) => handleCcaaChange(e.target.value)}
                    className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="todas">Todas las CCAA</option>
                    {comunidadesOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por Provincia"
                    value={filtroProvincia}
                    onChange={(e) => handleProvinciaChange(e.target.value)}
                    className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="todas">Todas las provincias</option>
                    {provinciasOptions.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por Universidad"
                    value={filtroUniversidad}
                    onChange={(e) => setFiltroUniversidad(e.target.value)}
                    className="min-w-0 truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="todas">
                      Todas las universidades ({universidadesOptions.length})
                    </option>
                    {universidadesOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <select
                    aria-label="Filtrar por tipo de universidad"
                    value={filtroCentro}
                    onChange={(e) => setFiltroCentro(e.target.value as FiltroCentro)}
                    className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="todos">Pública y Privada</option>
                    <option value="Pública">Solo Públicas</option>
                    <option value="Privada">Solo Privadas</option>
                  </select>

                  <select
                    aria-label="Filtrar por grado simple o doble grado"
                    value={filtroTipoGrado}
                    onChange={(e) =>
                      setFiltroTipoGrado(e.target.value as FiltroTipoGrado)
                    }
                    className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="todos">Simples y Dobles</option>
                    <option value="simple">Solo Grados simples</option>
                    <option value="doble">Solo Dobles grados</option>
                  </select>

                  <select
                    aria-label="Filtrar por estado de acceso"
                    value={filtroAcceso}
                    onChange={(e) => setFiltroAcceso(e.target.value as FiltroAcceso)}
                    className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="todos">Cualquier estado</option>
                    <option value="accesibles">Entras o en límite</option>
                    <option value="margen">Entras con margen</option>
                    <option value="limite">En el límite / Espera</option>
                    <option value="insuficiente">Por debajo del corte</option>
                  </select>

                  <select
                    aria-label="Ordenar resultados"
                    value={orden}
                    onChange={(e) => setOrden(e.target.value as CriterioOrden)}
                    className="min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  >
                    <option value="cercania">Orden: Mejor encaje</option>
                    <option value="corte_asc">Corte: menor a mayor</option>
                    <option value="corte_desc">Corte: mayor a menor</option>
                    <option value="admision_desc">Tu nota: mayor a menor</option>
                    <option value="plazas_desc">Más plazas</option>
                    <option value="nombre_asc">Nombre (A–Z)</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Results count & reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                Mostrando{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  {Math.min(visibleCount, resultadosFiltrados.length)}
                </strong>
                {resultadosFiltrados.length > visibleCount
                  ? ` de ${resultadosFiltrados.length}`
                  : ''}{' '}
                {resultadosFiltrados.length === 1 ? 'grado' : 'grados'}
              </span>
              {hayFiltrosActivos && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Limpiar filtros
                </button>
              )}
            </div>

            {/* Results List */}
            {loading ? (
              <div className="grid gap-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ))}
              </div>
            ) : resultadosFiltrados.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
                <Search className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  No hay grados con esa combinación de filtros
                </h3>
                <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                  Prueba a ampliar la búsqueda, quitar el filtro de provincia o explorar
                  todos los grados disponibles en España.
                </p>
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="grid gap-3">
                {resultadosFiltrados.slice(0, visibleCount).map((res) => (
                  <DegreeCard
                    key={res.grado.id}
                    resultado={res}
                    onSelect={(r) => setSelectedGradoId(r.grado.id)}
                  />
                ))}
                {resultadosFiltrados.length > visibleCount && (
                  <div className="flex flex-col items-center gap-2 pt-2">
                    <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      Mostrando {Math.min(visibleCount, resultadosFiltrados.length)} de{' '}
                      {resultadosFiltrados.length} grados
                    </span>
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 24)}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
                    >
                      Cargar 24 grados más ({resultadosFiltrados.length - visibleCount} restantes)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-200/80 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          NotaEVAU · Notas medias y de corte en España. Las notas se guardan localmente
          en tu navegador (<code className="font-mono text-[11px]">localStorage</code>).
        </div>
      </footer>

      {/* Detail & Reverse Simulator Drawer */}
      <DegreeDetailDrawer
        resultado={selectedResultado}
        notas={notas}
        isDark={tema === 'dark'}
        onClose={() => setSelectedGradoId(null)}
        onApplyNotas={(next) => setNotas(next)}
      />

      {/* Data Source & Import Guide Modal */}
      <DataInfoModal
        open={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
        totalGrados={grados.length}
        totalUniversidades={totalUniversidades}
        isDemoData={isDemoData}
      />
    </div>
  );
}

export default App;
