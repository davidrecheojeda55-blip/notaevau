import type { Grado } from '../types/pau';
import { normalizeText } from './format';

/**
 * Diccionario semántico de familias y sinónimos académicos en España.
 * Diseñado para incluir variantes reales y dobles grados de la misma familia
 * evitando arrastrar ramas enteras no relacionadas.
 */
const SINONIMOS_FAMILIA: Record<string, string[]> = {
  finanzas: ['finanzas', 'contabilidad', 'banca', 'seguros', 'actuarial', 'bolsa', 'inversion', 'economia y finanzas'],
  banca: ['banca', 'finanzas', 'contabilidad', 'seguros', 'actuarial'],
  contabilidad: ['contabilidad', 'finanzas', 'auditoria', 'fiscal'],
  ade: [
    'ade',
    'administracion de empresas',
    'administracion y direccion',
    'direccion de empresas',
    'economia y empresa',
    'management',
    'bba',
    'negocios internacionales',
  ],
  empresa: ['empresa', 'ade', 'administracion de empresas', 'management', 'negocios'],
  economia: ['economia', 'econometria', 'macroeconomia', 'economia y finanzas'],
  marketing: [
    'marketing',
    'investigacion de mercados',
    'publicidad',
    'comercio y marketing',
    'comercial',
  ],
  publicidad: ['publicidad', 'rrpp', 'relaciones publicas', 'marketing'],
  derecho: ['derecho', 'leyes', 'abogacia', 'juridico'],
  leyes: ['derecho', 'leyes', 'abogacia', 'juridico'],
  ingenieria: ['ingenieria', 'aeroespacial', 'industrial', 'telecomunicaciones', 'civil', 'biomedica', 'robotica', 'mecanica', 'electrica', 'electronica'],
  informatica: ['informatica', 'software', 'computacion', 'ciberseguridad', 'inteligencia artificial'],
  programacion: ['informatica', 'software', 'computacion'],
  ia: ['inteligencia artificial', 'ia', 'ciencia de datos', 'ciencia e ingenieria de datos'],
  datos: ['datos', 'analytics', 'estadistica', 'inteligencia artificial'],
  medicina: ['medicina', 'medico', 'cirugia', 'ciencias biomedicas', 'biomedicina'],
  salud: ['medicina', 'enfermeria', 'odontologia', 'farmacia', 'fisioterapia', 'biomedicina', 'logopedia', 'podologia', 'optica', 'nutricion'],
  enfermeria: ['enfermeria', 'cuidados'],
  psicologia: ['psicologia', 'salud mental', 'neurociencia'],
  comunicacion: ['periodismo', 'publicidad', 'rrpp', 'comunicacion audiovisual'],
  audiovisual: ['comunicacion audiovisual', 'audiovisual', 'cine'],
  profesor: ['educacion primaria', 'educacion infantil', 'magisterio', 'maestro', 'pedagogia'],
  magisterio: ['educacion primaria', 'educacion infantil', 'magisterio', 'maestro'],
  infantil: ['educacion infantil', 'infantil'],
  farmacia: ['farmacia', 'farmaceutico'],
  odontologia: ['odontologia', 'dentista', 'dental'],
  fisioterapia: ['fisioterapia', 'fisio', 'rehabilitacion'],
  veterinaria: ['veterinaria', 'salud animal'],
  nutricion: ['nutricion', 'dietetica', 'alimentacion'],
  criminologia: ['criminologia', 'penal', 'forense'],
  deporte: ['cafyd', 'inef', 'actividad fisica', 'educacion fisica'],
  cafyd: ['cafyd', 'inef', 'actividad fisica', 'deporte'],
  inef: ['cafyd', 'inef', 'actividad fisica', 'deporte'],
  rrii: ['relaciones internacionales', 'rrii', 'diplomacia'],
  internacional: ['relaciones internacionales', 'comercio internacional', 'negocios internacionales', 'rrii'],
  politicas: ['ciencias politicas', 'politica', 'administracion publica'],
  rrhh: ['recursos humanos', 'relaciones laborales', 'rrhh'],
  laborales: ['relaciones laborales', 'recursos humanos', 'rrhh'],
  turismo: ['turismo', 'hoteleria', 'direccion hotelera'],
  biologia: ['biologia', 'biotecnologia', 'bioquimica', 'genetica'],
  biotecnologia: ['biotecnologia', 'bioquimica', 'genetica'],
  bioquimica: ['bioquimica', 'biotecnologia'],
  matematicas: ['matematicas', 'estadistica'],
  fisica: ['fisica', 'astrofisica', 'cuantica'],
  quimica: ['quimica', 'ingenieria quimica'],
  ciberseguridad: ['ciberseguridad', 'seguridad informatica'],
  robotica: ['robotica', 'automatica', 'electronica'],
  mecanica: ['ingenieria mecanica', 'mecanica'],
  electrica: ['ingenieria electrica', 'electrica'],
  electronica: ['ingenieria electronica', 'electronica', 'automatica'],
  traduccion: ['traduccion', 'interpretacion'],
  idiomas: ['traduccion', 'interpretacion', 'estudios ingleses', 'filologia'],
  filologia: ['estudios ingleses', 'filologia', 'lengua', 'literatura'],
  diseno: ['diseno', 'diseno industrial', 'diseno grafico'],
  historia: ['historia', 'historia del arte', 'arqueologia'],
  filosofia: ['filosofia', 'etica'],
  arquitectura: ['arquitectura', 'arquitectura tecnica', 'edificacion', 'urbanismo'],
};

const STOPWORDS = new Set([
  'y', 'e', 'o', 'u', 'en', 'de', 'del', 'la', 'las', 'el', 'los', 'con', 'por', 'para', 'grado', 'grados',
]);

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

function scoreSingleToken(
  token: string,
  nombre: string,
  uni: string,
  siglas: string,
  ciudad: string,
  rama: string,
  keywords: string[],
): { score: number; motivo: string | null } {
  if (containsTerm(nombre, token)) {
    return { score: 90, motivo: 'Coincidencia directa' };
  }
  if (siglas === token || containsTerm(uni, token) || containsTerm(ciudad, token)) {
    return { score: 78, motivo: 'Universidad o ubicación' };
  }
  if (keywords.some((kw) => containsTerm(kw, token))) {
    return { score: 70, motivo: 'Familia de carrera' };
  }
  const sinonimos = SINONIMOS_FAMILIA[token] ?? [];
  for (const sin of sinonimos) {
    if (containsTerm(nombre, sin)) {
      return { score: 62, motivo: 'Grado relacionado' };
    }
    if (keywords.some((kw) => containsTerm(kw, sin))) {
      return { score: 48, motivo: 'Afinidad temática' };
    }
  }
  if (token.length >= 5 && containsTerm(rama, token)) {
    return { score: 40, motivo: 'Misma rama' };
  }
  return { score: 0, motivo: null };
}

export function matchGradoQuery(grado: Grado, rawQuery: string): MatchResult {
  const q = normalizeText(rawQuery);
  if (!q) return { score: 0, motivo: null };

  // Consulta especial para filtrar directamente todos los dobles grados
  if (q === 'doble' || q === 'dobles' || q === 'doble grado' || q === 'dobles grados') {
    return grado.es_doble_grado
      ? { score: 100, motivo: 'Doble grado' }
      : { score: 0, motivo: null };
  }

  const nombre = normalizeText(grado.nombre_grado);
  const uni = normalizeText(grado.universidad);
  const siglas = normalizeText(grado.siglas ?? '');
  const ciudad = normalizeText(`${grado.provincia} ${grado.campus} ${grado.comunidad_autonoma}`);
  const rama = normalizeText(grado.rama);
  const keywords = grado.familia_palabras_clave.map(normalizeText);

  // Coincidencia exacta de la frase completa en el nombre del grado
  if (containsTerm(nombre, q)) {
    return {
      score: grado.es_doble_grado ? 92 : 100,
      motivo: grado.es_doble_grado ? 'Doble grado relacionado' : 'Coincidencia directa',
    };
  }

  // Coincidencia exacta de la frase completa en universidad, siglas o ubicación
  if (siglas === q || containsTerm(uni, q) || containsTerm(ciudad, q)) {
    return { score: 85, motivo: 'Universidad o ubicación' };
  }

  // Separar tokens ignorando palabras vacías ("y", "en", "de", "grado", etc.)
  const tokens = q
    .split(/\s+/)
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));

  if (tokens.length === 0) return { score: 0, motivo: null };

  // Para búsquedas de varios términos (ej. "Matemáticas y Física", "Derecho y ADE"),
  // exigimos que TODOS los términos relevantes coincidan (AND lógico).
  let totalScore = 0;
  let primaryMotivo: string | null = null;

  for (const token of tokens) {
    const res = scoreSingleToken(token, nombre, uni, siglas, ciudad, rama, keywords);
    if (res.score === 0) {
      return { score: 0, motivo: null };
    }
    totalScore += res.score;
    if (!primaryMotivo) primaryMotivo = res.motivo;
  }

  const avgScore = Math.round(totalScore / tokens.length);
  return {
    score: avgScore,
    motivo:
      grado.es_doble_grado && primaryMotivo === 'Coincidencia directa'
        ? 'Doble grado relacionado'
        : primaryMotivo,
  };
}
