import type { Grado } from '../types/pau';
import { normalizeText } from './format';

/**
 * Diccionario semántico de familias y sinónimos académicos en España.
 * Permite que búsquedas como "Finanzas", "ADE" o "Marketing" incluyan
 * variantes, menciones y dobles grados relacionados automáticamente.
 */
const SINONIMOS_FAMILIA: Record<string, string[]> = {
  finanzas: ['finanzas', 'contabilidad', 'banca', 'seguros', 'actuarial', 'bolsa', 'inversion', 'economia', 'ade'],
  banca: ['banca', 'finanzas', 'contabilidad', 'seguros', 'economia'],
  contabilidad: ['contabilidad', 'finanzas', 'auditoria', 'fiscal', 'ade'],
  ade: [
    'ade',
    'administracion de empresas',
    'administracion y direccion',
    'direccion de empresas',
    'economia y empresa',
    'management',
    'bba',
    'negocios',
  ],
  empresa: ['empresa', 'ade', 'administracion de empresas', 'economia', 'management', 'negocios', 'finanzas'],
  economia: ['economia', 'econometria', 'macroeconomia', 'finanzas', 'empresa', 'ade'],
  marketing: [
    'marketing',
    'publicidad',
    'rrpp',
    'relaciones publicas',
    'investigacion de mercados',
    'comercio',
    'comercial',
    'ventas',
    'marca',
  ],
  publicidad: ['publicidad', 'rrpp', 'relaciones publicas', 'marketing', 'comunicacion'],
  derecho: ['derecho', 'leyes', 'abogacia', 'juridico', 'criminologia', 'justicia', 'politicas'],
  leyes: ['derecho', 'leyes', 'abogacia', 'juridico'],
  ingenieria: ['ingenieria', 'aeroespacial', 'industrial', 'telecomunicaciones', 'civil', 'biomedica', 'informatica', 'software'],
  informatica: ['informatica', 'software', 'programacion', 'computacion', 'datos', 'ia', 'inteligencia artificial'],
  programacion: ['informatica', 'software', 'datos', 'ia', 'ingenieria'],
  ia: ['inteligencia artificial', 'datos', 'informatica', 'matematicas', 'analytics'],
  datos: ['datos', 'analytics', 'ia', 'estadistica', 'informatica'],
  medicina: ['medicina', 'medico', 'salud', 'biomedicina', 'sanidad', 'cirugia'],
  salud: ['medicina', 'enfermeria', 'psicologia', 'biomedicina', 'salud', 'sanidad', 'biotecnologia'],
  enfermeria: ['enfermeria', 'salud', 'sanidad', 'cuidados'],
  psicologia: ['psicologia', 'salud mental', 'neurociencia', 'conducta'],
  comunicacion: ['periodismo', 'publicidad', 'rrpp', 'marketing', 'medios'],
  profesor: ['educacion', 'magisterio', 'maestro', 'primaria', 'docencia'],
  magisterio: ['educacion', 'magisterio', 'maestro', 'primaria'],
};

export interface MatchResult {
  score: number;
  motivo: string | null;
}

function containsTerm(haystack: string, term: string): boolean {
  if (term.length <= 3) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(haystack);
  }
  return haystack.includes(term);
}

export function matchGradoQuery(grado: Grado, rawQuery: string): MatchResult {
  const q = normalizeText(rawQuery);
  if (!q) return { score: 0, motivo: null };

  const nombre = normalizeText(grado.nombre_grado);
  const uni = normalizeText(grado.universidad);
  const siglas = normalizeText(grado.siglas ?? '');
  const ciudad = normalizeText(`${grado.provincia} ${grado.campus} ${grado.comunidad_autonoma}`);
  const rama = normalizeText(grado.rama);
  const keywords = grado.familia_palabras_clave.map(normalizeText);

  // Coincidencia exacta / directa en el nombre del grado
  if (containsTerm(nombre, q)) {
    const esPrincipal = !grado.es_doble_grado;
    return {
      score: esPrincipal ? 100 : 88,
      motivo: grado.es_doble_grado ? 'Doble grado relacionado' : 'Coincidencia directa',
    };
  }

  // Coincidencia por universidad, siglas o ciudad
  if (containsTerm(uni, q) || siglas === q || containsTerm(ciudad, q)) {
    return { score: 75, motivo: 'Universidad o ubicación' };
  }

  // Expansión semántica por tokens
  const tokens = q.split(/\s+/).filter(Boolean);
  let bestScore = 0;
  let motivo: string | null = null;

  for (const token of tokens) {
    if (containsTerm(nombre, token)) {
      bestScore = Math.max(bestScore, 80);
      motivo = 'Nombre del grado';
      continue;
    }

    if (keywords.some((kw) => containsTerm(kw, token) || (kw.length >= 4 && token.includes(kw)))) {
      bestScore = Math.max(bestScore, 68);
      motivo = 'Familia de carrera';
      continue;
    }

    // Buscar sinónimos
    const sinonimos = SINONIMOS_FAMILIA[token] ?? [];
    for (const sin of sinonimos) {
      if (containsTerm(nombre, sin)) {
        bestScore = Math.max(bestScore, 62);
        motivo = 'Grado relacionado';
        break;
      }
      if (keywords.some((kw) => containsTerm(kw, sin))) {
        bestScore = Math.max(bestScore, 48);
        motivo = 'Afinidad temática';
      }
    }

    if (containsTerm(rama, token)) {
      bestScore = Math.max(bestScore, 40);
      motivo = 'Misma rama';
    }
  }

  return { score: bestScore, motivo };
}
