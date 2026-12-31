export type TipoCentro = 'Pública' | 'Privada';

export interface NotaCorteAnual {
  anio: number;
  nota: number;
}

export interface Grado {
  id: string;
  universidad: string;
  siglas?: string;
  campus: string;
  comunidad_autonoma: string;
  provincia: string;
  tipo_centro: TipoCentro;
  nombre_grado: string;
  rama: string;
  es_doble_grado: boolean;
  familia_palabras_clave: string[];
  notas_corte: NotaCorteAnual[];
  plazas: number;
  ponderaciones: Record<string, number>;
}

export type CalculadoraModo = 'estimacion' | 'real';

export type HistoriaOpcion = 'Historia de España' | 'Historia de la Filosofía';

export interface OptativaInput {
  id: string;
  asignatura: string;
  nota: number | null;
}

export interface NotasUsuario {
  modo: CalculadoraModo;
  comunidadExamen: string;
  bachillerato1: number | null;
  bachillerato2: number | null;
  lengua: number | null;
  historiaOpcion: HistoriaOpcion;
  historia: number | null;
  lenguaExtranjera: number | null;
  lenguaExtranjeraNombre: string;
  modalidadNombre: string;
  modalidad: number | null;
  incluirModalidadEnAdmision: boolean;
  optativas: OptativaInput[];
}

export interface PonderacionAplicada {
  asignatura: string;
  nota: number;
  coeficiente: number;
  aporte: number;
  origen: 'optativa' | 'modalidad';
}

export type EstadoAcceso = 'margen' | 'limite' | 'insuficiente' | 'no_superado';

export interface ResultadoGrado {
  grado: Grado;
  ultimaNotaCorte: number;
  ultimoAnio: number;
  notaCorteAnterior: number | null;
  anioAnterior: number | null;
  variacion: number | null;
  notaAdmision: number | null;
  cau: number | null;
  ponderacionesAplicadas: PonderacionAplicada[];
  diferencia: number | null;
  estado: EstadoAcceso;
  reglaAplicada: string | null;
  relevanciaBusqueda: number;
  motivoCoincidencia: string | null;
}

export interface ResumenPau {
  mediaBachillerato: number | null;
  notaFaseObligatoria: number | null;
  cau: number | null;
  notaAdmision14: number | null;
  sumaAdmisionBase: number;
  ponderacionesBase: PonderacionAplicada[];
  superaFaseObligatoria: boolean;
  superaCau: boolean;
  completo: boolean;
}

export interface ReglaComunidad {
  nombre: string;
  tieneLenguaCooficial: boolean;
  lenguaCooficial?: string;
  evitarMatematicasSimultaneas: boolean;
  descripcionRegla: string;
}

export type FiltroCentro = 'todos' | TipoCentro;
export type FiltroTipoGrado = 'todos' | 'simple' | 'doble';
export type FiltroAcceso = 'todos' | 'margen' | 'limite' | 'accesibles' | 'insuficiente';
export type CriterioOrden =
  | 'cercania'
  | 'corte_asc'
  | 'corte_desc'
  | 'admision_desc'
  | 'plazas_desc'
  | 'nombre_asc';
