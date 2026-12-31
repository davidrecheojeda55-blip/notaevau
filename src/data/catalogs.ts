import type { ReglaComunidad } from '../types/pau';

export const ASIGNATURAS_MODALIDAD: string[] = [
  'Matemáticas II',
  'Matemáticas CC. SS. II',
  'Latín II',
  'Griego II',
  'Dibujo Artístico II',
  'Ciencias Generales',
  'Análisis Musical II',
  'Artes Escénicas II',
];

export const LENGUAS_EXTRANJERAS: string[] = [
  'Inglés',
  'Francés',
  'Alemán',
  'Italiano',
  'Portugués',
];

export interface AsignaturaInfo {
  nombre: string;
  corto: string;
  area: 'Ciencias' | 'Sociales' | 'Humanidades' | 'Artes';
}

export const ASIGNATURAS_PONDERABLES: AsignaturaInfo[] = [
  { nombre: 'Matemáticas II', corto: 'Mat II', area: 'Ciencias' },
  { nombre: 'Matemáticas CC. SS. II', corto: 'Mat CC.SS.', area: 'Sociales' },
  { nombre: 'Física', corto: 'Física', area: 'Ciencias' },
  { nombre: 'Química', corto: 'Química', area: 'Ciencias' },
  { nombre: 'Biología', corto: 'Biología', area: 'Ciencias' },
  { nombre: 'Geología y Ciencias Ambientales', corto: 'Geología', area: 'Ciencias' },
  { nombre: 'Tecnología e Ingeniería II', corto: 'Tecnología', area: 'Ciencias' },
  { nombre: 'Dibujo Técnico II', corto: 'Dib. Técnico', area: 'Ciencias' },
  { nombre: 'Empresa y Diseño de Modelos de Negocio', corto: 'Empresa', area: 'Sociales' },
  { nombre: 'Geografía', corto: 'Geografía', area: 'Sociales' },
  { nombre: 'Historia del Arte', corto: 'H.ª del Arte', area: 'Humanidades' },
  { nombre: 'Latín II', corto: 'Latín II', area: 'Humanidades' },
  { nombre: 'Griego II', corto: 'Griego II', area: 'Humanidades' },
  { nombre: 'Historia de la Filosofía', corto: 'Filosofía', area: 'Humanidades' },
  { nombre: 'Literatura Dramática', corto: 'Lit. Dramática', area: 'Humanidades' },
  { nombre: 'Dibujo Artístico II', corto: 'Dib. Artístico', area: 'Artes' },
  { nombre: 'Diseño', corto: 'Diseño', area: 'Artes' },
  { nombre: 'Cultura Audiovisual', corto: 'C. Audiovisual', area: 'Artes' },
  { nombre: 'Ciencias Generales', corto: 'C. Generales', area: 'Ciencias' },
  { nombre: 'Segunda Lengua Extranjera', corto: '2.ª Lengua', area: 'Humanidades' },
];

export const NOMBRE_CORTO_ASIGNATURA: Record<string, string> = Object.fromEntries(
  ASIGNATURAS_PONDERABLES.map((a) => [a.nombre, a.corto]),
);

export const COMUNIDADES_AUTONOMAS: ReglaComunidad[] = [
  {
    nombre: 'Madrid',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En la Comunidad de Madrid, Matemáticas II y Matemáticas CC. SS. II no pueden ponderar simultáneamente en la misma nota de admisión.',
  },
  {
    nombre: 'Cataluña',
    tieneLenguaCooficial: true,
    lenguaCooficial: 'Catalán',
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Cataluña se examina además Lengua Catalana (aquí simplificado a 4 troncales para estimación) y se evita la doble ponderación de Matemáticas II y CC. SS. II.',
  },
  {
    nombre: 'Andalucía',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'Distrito Único Andaluz aplica compatibilidad excluyente entre Matemáticas II y Matemáticas CC. SS. II para evitar doble ponderación de la misma materia base.',
  },
  {
    nombre: 'Comunitat Valenciana',
    tieneLenguaCooficial: true,
    lenguaCooficial: 'Valenciano',
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En la Comunitat Valenciana se examina Valenciano (si procede) y no se admite ponderar simultáneamente Matemáticas II y Matemáticas CC. SS. II.',
  },
  {
    nombre: 'País Vasco',
    tieneLenguaCooficial: true,
    lenguaCooficial: 'Euskera',
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Euskadi (UPV/EHU) se contempla Euskera en la fase de acceso y se evita duplicar ponderaciones de ambas Matemáticas.',
  },
  {
    nombre: 'Galicia',
    tieneLenguaCooficial: true,
    lenguaCooficial: 'Gallego',
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Galicia (CIUG) se incluye Lengua Gallega en la fase obligatoria y se aplica restricción de incompatibilidad entre ambas Matemáticas.',
  },
  {
    nombre: 'Castilla y León',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'Distrito único de Castilla y León: Matemáticas II y Matemáticas CC. SS. II no suman a la vez en la fase de admisión.',
  },
  {
    nombre: 'Aragón',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Aragón se impide ponderar a la vez Matemáticas II y Matemáticas CC. SS. II para el mismo grado.',
  },
  {
    nombre: 'Región de Murcia',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En la Región de Murcia solo se toma la mejor de las dos Matemáticas si ambas ponderan en el grado.',
  },
  {
    nombre: 'Asturias',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En el Principado de Asturias, Matemáticas II y Matemáticas CC. SS. II son excluyentes al ponderar en la nota de admisión.',
  },
  {
    nombre: 'Cantabria',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Cantabria se toma únicamente la asignatura de Matemáticas que otorgue mayor puntuación ponderada.',
  },
  {
    nombre: 'Islas Baleares',
    tieneLenguaCooficial: true,
    lenguaCooficial: 'Catalán',
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Illes Balears se examina Lengua Catalana (si aplica) y se excluye la doble ponderación de Matemáticas.',
  },
  {
    nombre: 'Canarias',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Canarias no pueden sumar simultáneamente Matemáticas II y Matemáticas CC. SS. II.',
  },
  {
    nombre: 'Castilla-La Mancha',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Castilla-La Mancha se aplica la incompatibilidad entre Matemáticas II y Matemáticas CC. SS. II.',
  },
  {
    nombre: 'Extremadura',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Extremadura únicamente pondera la mejor nota entre Matemáticas II y Matemáticas CC. SS. II.',
  },
  {
    nombre: 'Navarra',
    tieneLenguaCooficial: true,
    lenguaCooficial: 'Euskera (opcional)',
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Navarra se aplica la regla de incompatibilidad de Matemáticas II y Matemáticas CC. SS. II en la admisión a la UPNA.',
  },
  {
    nombre: 'La Rioja',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En La Rioja no es compatible ponderar simultáneamente Matemáticas II y Matemáticas CC. SS. II.',
  },
  {
    nombre: 'Ceuta y Melilla',
    tieneLenguaCooficial: false,
    evitarMatematicasSimultaneas: true,
    descripcionRegla:
      'En Ceuta y Melilla (distrito de la Universidad de Granada) se aplica incompatibilidad entre ambas Matemáticas.',
  },
];

export const REGLAS_POR_COMUNIDAD: Record<string, ReglaComunidad> = Object.fromEntries(
  COMUNIDADES_AUTONOMAS.map((c) => [c.nombre, c]),
);

export const SUGERENCIAS_BUSQUEDA = [
  'Finanzas',
  'ADE',
  'Marketing',
  'Derecho',
  'Ingeniería',
  'Medicina',
  'Informática',
  'Economía',
  'Psicología',
  'Farmacia',
  'Criminología',
  'Doble grado',
];
