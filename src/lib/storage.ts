import type { NotasUsuario } from '../types/pau';

const STORAGE_KEY_NOTAS = 'notapau_notas_v1';
const STORAGE_KEY_TEMA = 'notapau_tema_v1';

export const NOTAS_POR_DEFECTO: NotasUsuario = {
  modo: 'estimacion',
  comunidadExamen: 'Madrid',
  bachillerato1: 8.2,
  bachillerato2: 8.4,
  lengua: 7.5,
  historiaOpcion: 'Historia de España',
  historia: 8.0,
  lenguaExtranjera: 8.5,
  lenguaExtranjeraNombre: 'Inglés',
  modalidadNombre: 'Matemáticas CC. SS. II',
  modalidad: 7.8,
  incluirModalidadEnAdmision: true,
  optativas: [
    {
      id: 'opt-1',
      asignatura: 'Empresa y Diseño de Modelos de Negocio',
      nota: 8.5,
    },
    {
      id: 'opt-2',
      asignatura: 'Geografía',
      nota: 7.6,
    },
  ],
};

export function loadNotasFromStorage(): NotasUsuario {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NOTAS);
    if (!raw) return NOTAS_POR_DEFECTO;
    const parsed = JSON.parse(raw) as Partial<NotasUsuario>;
    return {
      ...NOTAS_POR_DEFECTO,
      ...parsed,
      optativas: Array.isArray(parsed.optativas)
        ? parsed.optativas.slice(0, 4)
        : NOTAS_POR_DEFECTO.optativas,
    };
  } catch {
    return NOTAS_POR_DEFECTO;
  }
}

export function saveNotasToStorage(notas: NotasUsuario): void {
  try {
    localStorage.setItem(STORAGE_KEY_NOTAS, JSON.stringify(notas));
  } catch {
    // Ignorar errores de cuota de almacenamiento
  }
}

export function loadTemaFromStorage(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_TEMA);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignorar
  }
  return 'light';
}

export function saveTemaToStorage(tema: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_KEY_TEMA, tema);
  } catch {
    // Ignorar
  }
}
