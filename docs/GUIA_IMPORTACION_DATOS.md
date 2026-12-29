# Guía de importación de datos oficiales (QEDU / datos.gob.es / Supabase)

NotaPAU incluye un **dataset de demostración realista** en `data/grados.json` (marcado discretamente en la interfaz) para que la calculadora, el buscador semántico y las comparativas funcionen de inmediato sin backend.

Cuando quieras cargar datos oficiales actualizados de toda España, sigue estos pasos:

## 1. Fuentes oficiales abiertas recomendadas

1. **QEDU — Ministerio de Ciencia, Innovación y Universidades**
   - Web oficial: `https://www.universidades.gob.es/qedu/`
   - Contiene: universidades, campus, titulaciones oficiales, notas de corte históricas, plazas ofertadas y tipo de centro (pública/privada).
   - Formato: descarga directa en Excel/CSV.

2. **Portal de Datos Abiertos del Gobierno de España (`datos.gob.es`)**
   - Busca conjuntos como *"notas de corte"*, *"preinscripción universitaria"* o *"estadística de universidades"*.
   - Muchas comunidades publican además tablas oficiales de **ponderaciones específicas** (`0,1` / `0,2`):
     - Comunidad de Madrid: `universidades.madrid.org`
     - Andalucía: Distrito Único Andaluz (`juntadeandalucia.es/economiaconocimientoempresasyuniversidad/sguit/`)
     - Cataluña: Canal Universitats (`universitats.gencat.cat`)
     - Comunitat Valenciana: `ceice.gva.es`
     - Galicia: CIUG (`ciug.gal`)
     - País Vasco: UPV/EHU (`ehu.eus`)

## 2. Esquema esperado por registro (`data/grados.json`)

```json
{
  "id": "uc3m-finanzas-contabilidad",
  "universidad": "Universidad Carlos III de Madrid",
  "siglas": "UC3M",
  "campus": "Getafe",
  "comunidad_autonoma": "Madrid",
  "provincia": "Madrid",
  "tipo_centro": "Pública",
  "nombre_grado": "Grado en Finanzas y Contabilidad",
  "rama": "Ciencias Sociales y Jurídicas",
  "es_doble_grado": false,
  "familia_palabras_clave": ["finanzas", "contabilidad", "banca", "economía"],
  "notas_corte": [
    { "anio": 2024, "nota": 11.42 },
    { "anio": 2025, "nota": 11.58 },
    { "anio": 2026, "nota": 11.65 }
  ],
  "plazas": 120,
  "ponderaciones": {
    "Matemáticas II": 0.2,
    "Matemáticas CC. SS. II": 0.2,
    "Empresa y Diseño de Modelos de Negocio": 0.2,
    "Geografía": 0.1
  }
}
```

## 3. Ejecutar el script de importación

1. Exporta el CSV o JSON desde QEDU / `datos.gob.es` a una carpeta local (por ejemplo `./raw/qedu.csv`) con columnas como `universidad`, `nombre_grado`, `comunidad_autonoma`, `provincia`, `plazas`, `corte_2024`, `corte_2025`, `corte_2026`.
2. Ejecuta:

```bash
node scripts/import_qedu.mjs --input ./raw/qedu.csv --output ./data/grados.json
```

3. Opcionalmente, pasa un mapa de ponderaciones por `id` de grado o `slug` de universidad:

```bash
node scripts/import_qedu.mjs \
  --input ./raw/qedu.csv \
  --ponderaciones ./raw/ponderaciones.json \
  --output ./data/grados.json
```

## 4. Conectar con Supabase (opcional)

1. Crea un proyecto en Supabase y ejecuta el script `supabase/schema.sql` en el **SQL Editor**.
2. Importa `data/grados.json` a la tabla `public.grados` (mediante el importador de Supabase Studio o un script con `@supabase/supabase-js` usando `upsert`).
3. Define estas variables en `.env`:

```env
VITE_DATA_SOURCE=supabase
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anon_publica
```

4. El adaptador `src/lib/dataSource.ts` detectará automáticamente `VITE_DATA_SOURCE=supabase` y consultará la REST API de Supabase en lugar del JSON local, haciendo *fallback* automático al dataset local si falla la red.
