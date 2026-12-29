import { Calculator, Database, Moon, Sun, Target } from 'lucide-react';
import type { CalculadoraModo } from '../types/pau';

interface NavbarProps {
  modo: CalculadoraModo;
  onModoChange: (modo: CalculadoraModo) => void;
  tema: 'light' | 'dark';
  onToggleTema: () => void;
  isDemoData: boolean;
  onOpenDataInfo: () => void;
}

export function Navbar({
  modo,
  onModoChange,
  tema,
  onToggleTema,
  isDemoData,
  onOpenDataInfo,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="flex shrink-0 items-center focus:outline-none"
          aria-label="NotaEVAU — Notas medias y de corte"
        >
          <img
            src={tema === 'dark' ? '/logo-notaevau-dark.png' : '/logo-notaevau-light.png'}
            alt="NotaEVAU — Notas medias y de corte"
            className="h-9 w-auto object-contain sm:h-10"
          />
        </a>

        {/* Mode Selector (centered on desktop, full width wrap on mobile) */}
        <div
          role="tablist"
          aria-label="Modo de la calculadora"
          className="order-3 flex w-full items-center rounded-xl bg-slate-100 p-1 sm:order-2 sm:w-auto dark:bg-slate-900"
        >
          <button
            role="tab"
            type="button"
            aria-selected={modo === 'estimacion'}
            onClick={() => onModoChange('estimacion')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
              modo === 'estimacion'
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            <span>Modo Estimación</span>
            <span className="hidden text-[11px] font-medium opacity-75 md:inline">
              (Bachillerato)
            </span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={modo === 'real'}
            onClick={() => onModoChange('real')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:flex-initial sm:text-sm ${
              modo === 'real'
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>Modo Nota Real</span>
          </button>
        </div>

        {/* Right utilities */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenDataInfo}
            title="Información sobre el origen de los datos"
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800"
          >
            <Database className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">
              {isDemoData ? 'Datos demo' : 'Datos oficiales'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTema}
            aria-label={tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {tema === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
