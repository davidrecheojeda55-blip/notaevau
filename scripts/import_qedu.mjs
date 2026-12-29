#!/usr/bin/env node
/**
 * Script ETL para convertir exportaciones oficiales (CSV o JSON) de:
 *  - QEDU (Ministerio de Ciencia, Innovación y Universidades)
 *  - datos.gob.es / portales autonómicos de notas de corte
 * al esquema estándar de `data/grados.json` utilizado por NotaPAU.
 *
 * Uso:
 *   node scripts/import_qedu.mjs --input ./raw/qedu_export.csv --output ./data/grados.json
 *   node scripts/import_qedu.mjs --input ./raw/qedu_export.json --output ./data/grados.json --ponderaciones ./raw/ponderaciones.json
 */

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 2) {
    const key = argv[i]?.replace(/^--/, '');
    const value = argv[i + 1];
    if (key && value) args[key] = value;
  }
  return args;
}

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseCsvLine(line, delimiter = ';') {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const normalized = String(val).replace(',', '.').trim();
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function inferKeywords(nombreGrado) {
  const base = slugify(nombreGrado).split('-').filter((w) => w.length > 2);
  const stopwords = new Set(['grado', 'doble', 'del', 'las', 'los', 'para', 'con', 'por']);
  const tokens = base.filter((w) => !stopwords.has(w));
  if (/finanz|banca|contab|seguro/i.test(nombreGrado)) {
    tokens.push('finanzas', 'banca', 'economía', 'empresa');
  }
  if (/\bade\b|administracion.*empres|direccion.*empres/i.test(nombreGrado)) {
    tokens.push('ade', 'empresa', 'administración', 'management');
  }
  if (/marketing|publicidad|comercio|mercado/i.test(nombreGrado)) {
    tokens.push('marketing', 'publicidad', 'comunicación', 'ventas');
  }
  return Array.from(new Set(tokens));
}

function loadRawRecords(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  if (filePath.endsWith('.json')) {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : parsed.data || parsed.records || [];
  }
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const delimiter = lines[0].includes(';') ? ';' : ',';
  const headers = parseCsvLine(lines[0], delimiter);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line, delimiter);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

function transformRecord(row, ponderacionesMap) {
  const nombreGrado =
    row.nombre_grado || row['Nombre del título'] || row.titulo || row.titulacion || '';
  const universidad =
    row.universidad || row['Universidad'] || row.nombre_universidad || '';
  if (!nombreGrado || !universidad) return null;

  const id = row.id || `${slugify(universidad)}-${slugify(nombreGrado)}`;
  const campus = row.campus || row['Campus / Centro'] || row.centro || 'Campus principal';
  const comunidad = row.comunidad_autonoma || row['CCAA'] || row.ccaa || 'Sin especificar';
  const provincia = row.provincia || row['Provincia'] || comunidad;
  const rawTipo = String(row.tipo_centro || row['Naturaleza'] || 'Pública');
  const tipoCentro = /privad/i.test(rawTipo) ? 'Privada' : 'Pública';
  const esDoble =
    typeof row.es_doble_grado === 'boolean'
      ? row.es_doble_grado
      : /doble\s+grado|simultan/i.test(nombreGrado);

  const notasCorte = [];
  if (Array.isArray(row.notas_corte)) {
    for (const nc of row.notas_corte) {
      const nota = parseNumber(nc.nota);
      const anio = Number(nc.anio);
      if (nota !== null && anio) notasCorte.push({ anio, nota });
    }
  } else {
    for (const [k, v] of Object.entries(row)) {
      const match = k.match(/corte[_\s-]*(\d{4})/i);
      if (match) {
        const nota = parseNumber(v);
        if (nota !== null) notasCorte.push({ anio: Number(match[1]), nota });
      }
    }
  }
  notasCorte.sort((a, b) => a.anio - b.anio);

  const ponderaciones =
    row.ponderaciones && typeof row.ponderaciones === 'object'
      ? row.ponderaciones
      : ponderacionesMap[id] || ponderacionesMap[slugify(universidad)] || {
          'Matemáticas II': 0.2,
          'Matemáticas CC. SS. II': 0.2,
          'Empresa y Diseño de Modelos de Negocio': 0.2,
        };

  return {
    id,
    universidad,
    campus,
    comunidad_autonoma: comunidad,
    provincia,
    tipo_centro: tipoCentro,
    nombre_grado: nombreGrado,
    rama: row.rama || row['Rama de conocimiento'] || 'Sin especificar',
    es_doble_grado: esDoble,
    familia_palabras_clave: Array.isArray(row.familia_palabras_clave)
      ? row.familia_palabras_clave
      : inferKeywords(nombreGrado),
    notas_corte: notasCorte.length ? notasCorte : [{ anio: 2026, nota: 5.0 }],
    plazas: Math.max(1, Math.round(parseNumber(row.plazas || row['Plazas ofertadas']) || 60)),
    ponderaciones,
  };
}

function main() {
  const args = parseArgs(process.argv);
  if (!args.input) {
    console.error('Falta --input. Ejemplo: node scripts/import_qedu.mjs --input ./raw/qedu.csv --output ./data/grados.json');
    process.exit(1);
  }
  const inputPath = path.resolve(args.input);
  const outputPath = path.resolve(args.output || './data/grados.json');
  const ponderacionesMap = args.ponderaciones
    ? JSON.parse(fs.readFileSync(path.resolve(args.ponderaciones), 'utf8'))
    : {};

  const rawRecords = loadRawRecords(inputPath);
  const seen = new Set();
  const output = [];
  for (const row of rawRecords) {
    const clean = transformRecord(row, ponderacionesMap);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    output.push(clean);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`✅ Importación completada: ${output.length} grados válidos escritos en ${outputPath}`);
}

main();
