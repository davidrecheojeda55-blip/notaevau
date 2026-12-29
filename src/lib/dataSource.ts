import gradosLocal from '../../data/grados.json';
import type { Grado } from '../types/pau';

export interface DataSourceResult {
  grados: Grado[];
  source: 'demo-json';
  isDemoData: boolean;
}

/**
 * Carga pública directa desde el dataset estático local `data/grados.json`.
 * Sin autenticación ni dependencias externas de base de datos.
 */
export async function loadGrados(): Promise<DataSourceResult> {
  return {
    grados: gradosLocal as unknown as Grado[],
    source: 'demo-json',
    isDemoData: true,
  };
}
