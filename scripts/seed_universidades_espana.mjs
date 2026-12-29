#!/usr/bin/env node
/**
 * Genera un dataset completo de demostración en `data/grados.json` cubriendo
 * todas las universidades públicas de España (49 incluyendo UNED) y las
 * principales universidades privadas (~26), en las 17 CCAA + Ceuta/Melilla.
 *
 * Los valores de notas de corte (2024–2026) y ponderaciones son orientativos
 * hasta cargar el CSV/JSON oficial de QEDU / datos.gob.es.
 *
 * Uso: node scripts/seed_universidades_espana.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outputPath = path.join(rootDir, 'data', 'grados.json');

// Cargar registros curados manualmente si ya existen (para mantener sus valores exactos)
const existingRaw = fs.existsSync(outputPath)
  ? JSON.parse(fs.readFileSync(outputPath, 'utf8'))
  : [];
const curatedByKey = new Map();
for (const g of existingRaw) {
  curatedByKey.set(`${g.siglas}|${g.nombre_grado}`.toLowerCase(), g);
}

// Ponderaciones base por plantilla de grado
const POND = {
  finanzas: {
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Geografía': 0.1,
    'Historia de la Filosofía': 0.1,
    'Segunda Lengua Extranjera': 0.1,
  },
  economia: {
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Geografía': 0.2,
    'Historia de la Filosofía': 0.1,
  },
  ade: {
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Geografía': 0.1,
    'Segunda Lengua Extranjera': 0.1,
  },
  marketing: {
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Cultura Audiovisual': 0.1,
    'Geografía': 0.1,
  },
  publicidad: {
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Cultura Audiovisual': 0.2,
    'Historia del Arte': 0.2,
    'Matemáticas CC. SS. II': 0.1,
    'Diseño': 0.1,
  },
  derecho: {
    'Latín II': 0.2,
    'Historia de la Filosofía': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Geografía': 0.1,
  },
  derechoAde: {
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Latín II': 0.2,
    'Historia de la Filosofía': 0.1,
    'Geografía': 0.1,
  },
  adeInf: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Matemáticas CC. SS. II': 0.1,
  },
  informatica: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Dibujo Técnico II': 0.2,
    'Química': 0.1,
  },
  industrial: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Dibujo Técnico II': 0.2,
    'Química': 0.2,
  },
  teleco: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Dibujo Técnico II': 0.2,
  },
  civil: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Dibujo Técnico II': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Geología y Ciencias Ambientales': 0.1,
  },
  aero: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Dibujo Técnico II': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Química': 0.1,
  },
  arquitectura: {
    'Dibujo Técnico II': 0.2,
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Historia del Arte': 0.2,
    'Diseño': 0.1,
  },
  medicina: {
    'Biología': 0.2,
    'Química': 0.2,
    'Física': 0.2,
    'Matemáticas II': 0.2,
  },
  enfermeria: {
    'Biología': 0.2,
    'Química': 0.2,
    'Física': 0.2,
    'Matemáticas II': 0.1,
    'Matemáticas CC. SS. II': 0.1,
  },
  psicologia: {
    'Biología': 0.2,
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Historia de la Filosofía': 0.1,
  },
  educacion: {
    'Matemáticas CC. SS. II': 0.2,
    'Historia de la Filosofía': 0.2,
    'Geografía': 0.2,
    'Biología': 0.1,
  },
  periodismo: {
    'Historia del Arte': 0.2,
    'Historia de la Filosofía': 0.2,
    'Cultura Audiovisual': 0.2,
    'Geografía': 0.1,
    'Segunda Lengua Extranjera': 0.1,
  },
  datos: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.1,
  },
};

// Catálogo de plantillas de grados
const PLANTILLAS = {
  finanzas_cont: {
    slug: 'finanzas-contabilidad',
    nombre: 'Grado en Finanzas y Contabilidad',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 7.4,
    plazas: 110,
    kw: ['finanzas', 'contabilidad', 'banca', 'auditoría', 'fiscalidad', 'economía', 'empresa'],
    pond: POND.finanzas,
  },
  ade_finanzas: {
    slug: 'ade-finanzas',
    nombre: 'Doble Grado en ADE y Finanzas',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: true,
    base: 9.8,
    plazas: 45,
    kw: ['ade', 'finanzas', 'banca', 'contabilidad', 'empresa', 'administración de empresas', 'economía'],
    pond: POND.finanzas,
  },
  economia: {
    slug: 'economia',
    nombre: 'Grado en Economía',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 7.8,
    plazas: 130,
    kw: ['economía', 'macroeconomía', 'finanzas', 'mercados', 'econometría', 'empresa'],
    pond: POND.economia,
  },
  ade: {
    slug: 'ade',
    nombre: 'Grado en Administración y Dirección de Empresas (ADE)',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 8.1,
    plazas: 180,
    kw: ['ade', 'administración de empresas', 'dirección de empresas', 'empresa', 'management', 'negocios'],
    pond: POND.ade,
  },
  marketing: {
    slug: 'marketing-mercados',
    nombre: 'Grado en Marketing e Investigación de Mercados',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 9.1,
    plazas: 100,
    kw: ['marketing', 'investigación de mercados', 'publicidad', 'comercial', 'ventas', 'digital', 'marca'],
    pond: POND.marketing,
  },
  publicidad: {
    slug: 'publicidad-rrpp',
    nombre: 'Grado en Publicidad y Relaciones Públicas',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 9.6,
    plazas: 95,
    kw: ['publicidad', 'rrpp', 'relaciones públicas', 'marketing', 'comunicación', 'creatividad'],
    pond: POND.publicidad,
  },
  derecho: {
    slug: 'derecho',
    nombre: 'Grado en Derecho',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 7.8,
    plazas: 200,
    kw: ['derecho', 'leyes', 'abogacía', 'jurídico', 'justicia', 'fiscal'],
    pond: POND.derecho,
  },
  derecho_ade: {
    slug: 'derecho-ade',
    nombre: 'Doble Grado en Derecho y ADE',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: true,
    base: 10.6,
    plazas: 50,
    kw: ['derecho', 'ade', 'leyes', 'abogacía', 'empresa', 'administración de empresas', 'corporativo'],
    pond: POND.derechoAde,
  },
  ade_informatica: {
    slug: 'ade-informatica',
    nombre: 'Doble Grado en ADE e Ingeniería Informática',
    rama: 'Ingeniería y Arquitectura',
    doble: true,
    base: 10.8,
    plazas: 35,
    kw: ['ade', 'informática', 'ingeniería', 'programación', 'software', 'empresa', 'tecnología'],
    pond: POND.adeInf,
  },
  informatica: {
    slug: 'ingenieria-informatica',
    nombre: 'Grado en Ingeniería Informática',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 9.2,
    plazas: 160,
    kw: ['ingeniería', 'informática', 'programación', 'software', 'computación', 'tecnología', 'ia'],
    pond: POND.informatica,
  },
  industrial: {
    slug: 'ingenieria-industrial',
    nombre: 'Grado en Ingeniería en Tecnologías Industriales',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 8.8,
    plazas: 140,
    kw: ['ingeniería', 'industrial', 'mecánica', 'energía', 'electrónica', 'robótica'],
    pond: POND.industrial,
  },
  teleco: {
    slug: 'ingenieria-telecomunicaciones',
    nombre: 'Grado en Ingeniería en Tecnologías de Telecomunicación',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 8.0,
    plazas: 110,
    kw: ['ingeniería', 'telecomunicaciones', 'teleco', 'redes', 'electrónica', 'tecnología'],
    pond: POND.teleco,
  },
  civil: {
    slug: 'ingenieria-civil',
    nombre: 'Grado en Ingeniería Civil',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 6.2,
    plazas: 75,
    kw: ['ingeniería', 'civil', 'caminos', 'estructuras', 'construcción', 'obras públicas'],
    pond: POND.civil,
  },
  aero: {
    slug: 'ingenieria-aeroespacial',
    nombre: 'Grado en Ingeniería Aeroespacial',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 11.4,
    plazas: 100,
    kw: ['ingeniería', 'aeroespacial', 'aeronáutica', 'aviones', 'espacio', 'física'],
    pond: POND.aero,
  },
  datos: {
    slug: 'ciencia-datos',
    nombre: 'Grado en Ciencia e Ingeniería de Datos',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 10.6,
    plazas: 65,
    kw: ['datos', 'ia', 'inteligencia artificial', 'big data', 'analytics', 'informática', 'estadística'],
    pond: POND.datos,
  },
  arquitectura: {
    slug: 'arquitectura',
    nombre: 'Grado en Fundamentos de la Arquitectura',
    rama: 'Ingeniería y Arquitectura',
    doble: false,
    base: 9.0,
    plazas: 120,
    kw: ['arquitectura', 'edificación', 'urbanismo', 'diseño', 'construcción', 'dibujo'],
    pond: POND.arquitectura,
  },
  medicina: {
    slug: 'medicina',
    nombre: 'Grado en Medicina',
    rama: 'Ciencias de la Salud',
    doble: false,
    base: 12.6,
    plazas: 140,
    kw: ['medicina', 'médico', 'salud', 'hospital', 'cirugía', 'sanidad', 'biología'],
    pond: POND.medicina,
  },
  enfermeria: {
    slug: 'enfermeria',
    nombre: 'Grado en Enfermería',
    rama: 'Ciencias de la Salud',
    doble: false,
    base: 11.2,
    plazas: 130,
    kw: ['enfermería', 'salud', 'sanidad', 'cuidados', 'hospital', 'biología'],
    pond: POND.enfermeria,
  },
  psicologia: {
    slug: 'psicologia',
    nombre: 'Grado en Psicología',
    rama: 'Ciencias de la Salud',
    doble: false,
    base: 10.1,
    plazas: 150,
    kw: ['psicología', 'salud mental', 'terapia', 'conducta', 'neurociencia', 'salud'],
    pond: POND.psicologia,
  },
  educacion: {
    slug: 'educacion-primaria',
    nombre: 'Grado en Maestro en Educación Primaria',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 7.9,
    plazas: 160,
    kw: ['educación', 'magisterio', 'maestro', 'profesor', 'primaria', 'docencia'],
    pond: POND.educacion,
  },
  periodismo: {
    slug: 'periodismo',
    nombre: 'Grado en Periodismo',
    rama: 'Ciencias Sociales y Jurídicas',
    doble: false,
    base: 8.6,
    plazas: 120,
    kw: ['periodismo', 'comunicación', 'medios', 'prensa', 'radio', 'televisión'],
    pond: POND.periodismo,
  },
};

// Todas las universidades públicas (49) + principales privadas (26) de España
const UNIVERSIDADES = [
  // ============ MADRID (6 públicas presenciales + UNED + 11 privadas) ============
  {
    universidad: 'Universidad de Alcalá',
    siglas: 'UAH',
    campus: 'Alcalá de Henares',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    offset: 0.45,
    grados: ['finanzas_cont', 'ade', 'economia', 'derecho', 'derecho_ade', 'informatica', 'teleco', 'arquitectura', 'medicina', 'enfermeria'],
  },
  {
    universidad: 'Universidad Complutense de Madrid',
    siglas: 'UCM',
    campus: 'Moncloa',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    offset: 1.5,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'derecho_ade', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'periodismo', 'publicidad'],
  },
  {
    universidad: 'Universidad Autónoma de Madrid',
    siglas: 'UAM',
    campus: 'Cantoblanco',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    offset: 1.65,
    grados: ['economia', 'ade', 'derecho', 'derecho_ade', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'educacion'],
  },
  {
    universidad: 'Universidad Carlos III de Madrid',
    siglas: 'UC3M',
    campus: 'Getafe',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    offset: 1.8,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'derecho_ade', 'informatica', 'industrial', 'teleco', 'aero', 'datos', 'periodismo'],
  },
  {
    universidad: 'Universidad Politécnica de Madrid',
    siglas: 'UPM',
    campus: 'Ciudad Universitaria',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    offset: 1.75,
    grados: ['informatica', 'industrial', 'teleco', 'civil', 'aero', 'datos', 'arquitectura'],
  },
  {
    universidad: 'Universidad Rey Juan Carlos',
    siglas: 'URJC',
    campus: 'Móstoles / Vicálvaro',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    offset: 0.65,
    grados: ['finanzas_cont', 'ade', 'economia', 'marketing', 'publicidad', 'derecho', 'derecho_ade', 'ade_informatica', 'informatica', 'medicina', 'enfermeria', 'periodismo'],
  },
  {
    universidad: 'UNED (Universidad Nacional de Educación a Distancia)',
    siglas: 'UNED',
    campus: 'Online / Centros asociados',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Pública',
    sinCorte: true,
    offset: -5,
    grados: ['ade', 'economia', 'derecho', 'informatica', 'psicologia', 'educacion'],
  },
  {
    universidad: 'Universidad Pontificia Comillas (ICADE/ICAI)',
    siglas: 'COMILLAS',
    campus: 'Alberto Aguilera',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: 1.1,
    grados: ['ade_finanzas', 'ade', 'derecho_ade', 'industrial', 'teleco', 'datos'],
  },
  {
    universidad: 'IE University',
    siglas: 'IE',
    campus: 'Madrid - Torre IE',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: 1.2,
    grados: ['ade', 'economia', 'derecho_ade', 'datos', 'arquitectura'],
  },
  {
    universidad: 'CUNEF Universidad',
    siglas: 'CUNEF',
    campus: 'Ciudad Universitaria',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: 0.9,
    grados: ['finanzas_cont', 'ade_finanzas', 'ade', 'derecho_ade', 'datos'],
  },
  {
    universidad: 'ESIC University',
    siglas: 'ESIC',
    campus: 'Pozuelo de Alarcón',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: -0.4,
    grados: ['marketing', 'ade', 'publicidad', 'ade_finanzas'],
  },
  {
    universidad: 'Universidad CEU San Pablo',
    siglas: 'CEU USP',
    campus: 'Moncloa',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: 0.25,
    grados: ['ade', 'derecho_ade', 'marketing', 'medicina', 'enfermeria', 'arquitectura', 'periodismo'],
  },
  {
    universidad: 'Universidad Francisco de Vitoria',
    siglas: 'UFV',
    campus: 'Pozuelo de Alarcón',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: -0.2,
    grados: ['ade', 'derecho', 'marketing', 'medicina', 'enfermeria', 'psicologia', 'informatica'],
  },
  {
    universidad: 'Universidad Europea de Madrid',
    siglas: 'UEM',
    campus: 'Villaviciosa de Odón',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: -0.35,
    grados: ['ade', 'marketing', 'informatica', 'aero', 'medicina', 'enfermeria', 'arquitectura'],
  },
  {
    universidad: 'Universidad Antonio de Nebrija',
    siglas: 'NEBRIJA',
    campus: 'Princesa',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: -0.6,
    grados: ['ade', 'marketing', 'publicidad', 'derecho', 'informatica', 'industrial'],
  },
  {
    universidad: 'Universidad Camilo José Cela',
    siglas: 'UCJC',
    campus: 'Villafranca del Castillo',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: -0.8,
    grados: ['ade', 'derecho', 'enfermeria', 'psicologia', 'educacion', 'periodismo'],
  },
  {
    universidad: 'Universidad Alfonso X el Sabio',
    siglas: 'UAX',
    campus: 'Villanueva de la Cañada',
    ccaa: 'Madrid',
    provincia: 'Madrid',
    tipo: 'Privada',
    offset: -0.5,
    grados: ['ade', 'informatica', 'industrial', 'medicina', 'enfermeria'],
  },

  // ============ CATALUÑA (7 públicas + 4 privadas) ============
  {
    universidad: 'Universitat de Barcelona',
    siglas: 'UB',
    campus: 'Diagonal / Clínic',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Pública',
    offset: 1.0,
    grados: ['economia', 'ade', 'derecho', 'derecho_ade', 'medicina', 'enfermeria', 'psicologia', 'educacion'],
  },
  {
    universidad: 'Universitat Autònoma de Barcelona',
    siglas: 'UAB',
    campus: 'Bellaterra',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Pública',
    offset: 0.75,
    grados: ['economia', 'ade', 'derecho', 'derecho_ade', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'periodismo', 'publicidad'],
  },
  {
    universidad: 'Universitat Politècnica de Catalunya',
    siglas: 'UPC',
    campus: 'Diagonal Nord',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Pública',
    offset: 1.2,
    grados: ['informatica', 'ade_informatica', 'industrial', 'teleco', 'civil', 'aero', 'datos', 'arquitectura'],
  },
  {
    universidad: 'Universitat Pompeu Fabra',
    siglas: 'UPF',
    campus: 'Ciutadella',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Pública',
    offset: 1.85,
    grados: ['economia', 'ade', 'derecho', 'derecho_ade', 'publicidad', 'periodismo', 'informatica', 'medicina'],
  },
  {
    universidad: 'Universitat de Girona',
    siglas: 'UdG',
    campus: 'Montilivi',
    ccaa: 'Cataluña',
    provincia: 'Girona',
    tipo: 'Pública',
    offset: -0.5,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'industrial', 'medicina', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universitat de Lleida',
    siglas: 'UdL',
    campus: 'Cappont',
    ccaa: 'Cataluña',
    provincia: 'Lleida',
    tipo: 'Pública',
    offset: -0.75,
    grados: ['ade', 'derecho', 'informatica', 'industrial', 'medicina', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universitat Rovira i Virgili',
    siglas: 'URV',
    campus: 'Tarragona / Reus',
    ccaa: 'Cataluña',
    provincia: 'Tarragona',
    tipo: 'Pública',
    offset: -0.45,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'arquitectura'],
  },
  {
    universidad: 'Universitat Ramon Llull (ESADE / La Salle)',
    siglas: 'URL',
    campus: 'Sant Cugat / Barcelona',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Privada',
    offset: 0.75,
    grados: ['ade', 'derecho_ade', 'marketing', 'informatica', 'arquitectura', 'publicidad'],
  },
  {
    universidad: 'Universitat Internacional de Catalunya',
    siglas: 'UIC',
    campus: 'Barcelona / Sant Cugat',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Privada',
    offset: -0.25,
    grados: ['ade', 'derecho', 'medicina', 'enfermeria', 'arquitectura', 'periodismo'],
  },
  {
    universidad: 'Universitat Abat Oliba CEU',
    siglas: 'UAO',
    campus: 'Bellesguard',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Privada',
    offset: -0.7,
    grados: ['ade', 'marketing', 'derecho', 'psicologia', 'periodismo', 'publicidad'],
  },
  {
    universidad: 'Universitat de Vic - UCC',
    siglas: 'UVic-UCC',
    campus: 'Vic / Manresa',
    ccaa: 'Cataluña',
    provincia: 'Barcelona',
    tipo: 'Privada',
    offset: -0.65,
    grados: ['ade', 'marketing', 'medicina', 'enfermeria', 'psicologia', 'educacion'],
  },

  // ============ ANDALUCÍA (9 públicas + 1 privada) ============
  {
    universidad: 'Universidad de Sevilla',
    siglas: 'US',
    campus: 'Ramón y Cajal / Cartuja',
    ccaa: 'Andalucía',
    provincia: 'Sevilla',
    tipo: 'Pública',
    offset: 0.7,
    grados: ['finanzas_cont', 'economia', 'ade', 'marketing', 'publicidad', 'derecho', 'derecho_ade', 'informatica', 'teleco', 'aero', 'arquitectura', 'medicina', 'enfermeria'],
  },
  {
    universidad: 'Universidad de Granada',
    siglas: 'UGR',
    campus: 'Cartuja / Fuentenueva',
    ccaa: 'Andalucía',
    provincia: 'Granada',
    tipo: 'Pública',
    offset: 0.55,
    grados: ['finanzas_cont', 'economia', 'ade', 'marketing', 'derecho', 'derecho_ade', 'informatica', 'civil', 'arquitectura', 'medicina', 'enfermeria', 'psicologia'],
  },
  {
    universidad: 'Universidad de Málaga',
    siglas: 'UMA',
    campus: 'Teatinos / El Ejido',
    ccaa: 'Andalucía',
    provincia: 'Málaga',
    tipo: 'Pública',
    offset: 0.25,
    grados: ['finanzas_cont', 'economia', 'ade', 'marketing', 'publicidad', 'derecho', 'informatica', 'industrial', 'teleco', 'medicina', 'enfermeria', 'psicologia'],
  },
  {
    universidad: 'Universidad Pablo de Olavide',
    siglas: 'UPO',
    campus: 'Montequinto',
    ccaa: 'Andalucía',
    provincia: 'Sevilla',
    tipo: 'Pública',
    offset: 0.15,
    grados: ['finanzas_cont', 'ade', 'economia', 'derecho', 'derecho_ade', 'informatica'],
  },
  {
    universidad: 'Universidad de Córdoba',
    siglas: 'UCO',
    campus: 'Rabanales',
    ccaa: 'Andalucía',
    provincia: 'Córdoba',
    tipo: 'Pública',
    offset: -0.25,
    grados: ['ade', 'derecho', 'derecho_ade', 'informatica', 'industrial', 'medicina', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universidad de Cádiz',
    siglas: 'UCA',
    campus: 'Cádiz / Puerto Real',
    ccaa: 'Andalucía',
    provincia: 'Cádiz',
    tipo: 'Pública',
    offset: -0.4,
    grados: ['finanzas_cont', 'ade', 'marketing', 'publicidad', 'derecho', 'informatica', 'aero', 'medicina', 'enfermeria'],
  },
  {
    universidad: 'Universidad de Jaén',
    siglas: 'UJA',
    campus: 'Las Lagunillas',
    ccaa: 'Andalucía',
    provincia: 'Jaén',
    tipo: 'Pública',
    offset: -0.9,
    grados: ['finanzas_cont', 'ade', 'derecho', 'informatica', 'industrial', 'medicina', 'enfermeria', 'psicologia'],
  },
  {
    universidad: 'Universidad de Almería',
    siglas: 'UAL',
    campus: 'La Cañada',
    ccaa: 'Andalucía',
    provincia: 'Almería',
    tipo: 'Pública',
    offset: -0.65,
    grados: ['finanzas_cont', 'economia', 'ade', 'marketing', 'derecho', 'informatica', 'medicina', 'enfermeria', 'psicologia'],
  },
  {
    universidad: 'Universidad de Huelva',
    siglas: 'UHU',
    campus: 'El Carmen',
    ccaa: 'Andalucía',
    provincia: 'Huelva',
    tipo: 'Pública',
    offset: -1.1,
    grados: ['finanzas_cont', 'ade', 'derecho', 'informatica', 'industrial', 'enfermeria', 'psicologia', 'educacion'],
  },
  {
    universidad: 'Universidad Loyola Andalucía',
    siglas: 'LOYOLA',
    campus: 'Dos Hermanas / Córdoba',
    ccaa: 'Andalucía',
    provincia: 'Sevilla',
    tipo: 'Privada',
    offset: -0.35,
    grados: ['ade', 'economia', 'derecho_ade', 'datos', 'psicologia'],
  },

  // ============ COMUNITAT VALENCIANA (5 públicas + 3 privadas) ============
  {
    universidad: 'Universitat de València',
    siglas: 'UV',
    campus: 'Tarongers / Blasco Ibáñez',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Valencia',
    tipo: 'Pública',
    offset: 0.9,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'derecho_ade', 'medicina', 'enfermeria', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universitat Politècnica de València',
    siglas: 'UPV',
    campus: 'Vera',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Valencia',
    tipo: 'Pública',
    offset: 1.15,
    grados: ['ade', 'ade_informatica', 'informatica', 'industrial', 'teleco', 'civil', 'aero', 'datos', 'arquitectura'],
  },
  {
    universidad: 'Universidad de Alicante',
    siglas: 'UA',
    campus: 'San Vicente del Raspeig',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Alicante',
    tipo: 'Pública',
    offset: 0.15,
    grados: ['economia', 'ade', 'marketing', 'publicidad', 'derecho', 'derecho_ade', 'informatica', 'arquitectura', 'medicina', 'enfermeria'],
  },
  {
    universidad: 'Universitat Jaume I',
    siglas: 'UJI',
    campus: 'Riu Sec',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Castellón',
    tipo: 'Pública',
    offset: -0.3,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'informatica', 'industrial', 'medicina', 'enfermeria', 'psicologia', 'publicidad'],
  },
  {
    universidad: 'Universidad Miguel Hernández de Elche',
    siglas: 'UMH',
    campus: 'Elche / Sant Joan',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Alicante',
    tipo: 'Pública',
    offset: 0.05,
    grados: ['ade', 'derecho', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universidad CEU Cardenal Herrera',
    siglas: 'UCH CEU',
    campus: 'Alfara del Patriarca',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Valencia',
    tipo: 'Privada',
    offset: -0.45,
    grados: ['ade', 'marketing', 'derecho', 'medicina', 'enfermeria', 'arquitectura', 'periodismo'],
  },
  {
    universidad: 'Universidad Católica de Valencia',
    siglas: 'UCV',
    campus: 'Valencia',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Valencia',
    tipo: 'Privada',
    offset: -0.5,
    grados: ['ade', 'derecho', 'medicina', 'enfermeria', 'psicologia', 'educacion'],
  },
  {
    universidad: 'Universidad Europea de Valencia',
    siglas: 'UEV',
    campus: 'Valencia',
    ccaa: 'Comunitat Valenciana',
    provincia: 'Valencia',
    tipo: 'Privada',
    offset: -0.65,
    grados: ['ade', 'marketing', 'informatica', 'enfermeria', 'psicologia'],
  },

  // ============ CASTILLA Y LEÓN (4 públicas + 3 privadas) ============
  {
    universidad: 'Universidad de Salamanca',
    siglas: 'USAL',
    campus: 'Miguel de Unamuno',
    ccaa: 'Castilla y León',
    provincia: 'Salamanca',
    tipo: 'Pública',
    offset: 0.05,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'derecho_ade', 'informatica', 'medicina', 'enfermeria', 'psicologia'],
  },
  {
    universidad: 'Universidad de Valladolid',
    siglas: 'UVa',
    campus: 'Valladolid / Segovia',
    ccaa: 'Castilla y León',
    provincia: 'Valladolid',
    tipo: 'Pública',
    offset: -0.15,
    grados: ['finanzas_cont', 'economia', 'ade', 'publicidad', 'derecho', 'derecho_ade', 'informatica', 'industrial', 'teleco', 'arquitectura', 'medicina', 'enfermeria'],
  },
  {
    universidad: 'Universidad de Burgos',
    siglas: 'UBU',
    campus: 'Hospital del Rey',
    ccaa: 'Castilla y León',
    provincia: 'Burgos',
    tipo: 'Pública',
    offset: -1.3,
    grados: ['finanzas_cont', 'ade', 'derecho', 'informatica', 'industrial', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universidad de León',
    siglas: 'ULE',
    campus: 'Vegazana',
    ccaa: 'Castilla y León',
    provincia: 'León',
    tipo: 'Pública',
    offset: -0.95,
    grados: ['finanzas_cont', 'economia', 'ade', 'marketing', 'derecho', 'informatica', 'aero', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universidad Pontificia de Salamanca',
    siglas: 'UPSA',
    campus: 'Salamanca',
    ccaa: 'Castilla y León',
    provincia: 'Salamanca',
    tipo: 'Privada',
    offset: -0.8,
    grados: ['ade', 'marketing', 'publicidad', 'informatica', 'psicologia', 'periodismo', 'enfermeria'],
  },
  {
    universidad: 'Universidad Europea Miguel de Cervantes',
    siglas: 'UEMC',
    campus: 'Valladolid',
    ccaa: 'Castilla y León',
    provincia: 'Valladolid',
    tipo: 'Privada',
    offset: -1.0,
    grados: ['ade', 'periodismo', 'publicidad', 'informatica', 'psicologia'],
  },

  // ============ GALICIA (3 públicas) ============
  {
    universidad: 'Universidade de Santiago de Compostela',
    siglas: 'USC',
    campus: 'Santiago / Lugo',
    ccaa: 'Galicia',
    provincia: 'A Coruña',
    tipo: 'Pública',
    offset: 0.35,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universidade da Coruña',
    siglas: 'UDC',
    campus: 'Elviña / Ferrol',
    ccaa: 'Galicia',
    provincia: 'A Coruña',
    tipo: 'Pública',
    offset: 0.05,
    grados: ['ade_finanzas', 'economia', 'ade', 'derecho', 'informatica', 'industrial', 'arquitectura', 'enfermeria'],
  },
  {
    universidad: 'Universidade de Vigo',
    siglas: 'UVigo',
    campus: 'Lagoas-Marcosende / Ourense',
    ccaa: 'Galicia',
    provincia: 'Pontevedra',
    tipo: 'Pública',
    offset: -0.2,
    grados: ['economia', 'ade', 'publicidad', 'derecho', 'informatica', 'industrial', 'teleco', 'aero', 'enfermeria'],
  },

  // ============ PAÍS VASCO (1 pública + 2 privadas) ============
  {
    universidad: 'Universidad del País Vasco',
    siglas: 'UPV/EHU',
    campus: 'Leioa / Sarriko / Donostia',
    ccaa: 'País Vasco',
    provincia: 'Bizkaia',
    tipo: 'Pública',
    offset: 0.4,
    grados: ['economia', 'ade', 'marketing', 'publicidad', 'derecho', 'informatica', 'industrial', 'teleco', 'arquitectura', 'medicina', 'enfermeria', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universidad de Deusto',
    siglas: 'DEUSTO',
    campus: 'Bilbao / San Sebastián',
    ccaa: 'País Vasco',
    provincia: 'Bizkaia',
    tipo: 'Privada',
    offset: 0.2,
    grados: ['ade', 'finanzas_cont', 'derecho_ade', 'informatica', 'industrial', 'medicina', 'psicologia'],
  },
  {
    universidad: 'Mondragon Unibertsitatea',
    siglas: 'MGEP',
    campus: 'Arrasate / Bilbao',
    ccaa: 'País Vasco',
    provincia: 'Gipuzkoa',
    tipo: 'Privada',
    offset: -0.3,
    grados: ['ade', 'informatica', 'industrial', 'datos'],
  },

  // ============ ARAGÓN (1 pública + 1 privada) ============
  {
    universidad: 'Universidad de Zaragoza',
    siglas: 'UNIZAR',
    campus: 'San Francisco / Paraíso',
    ccaa: 'Aragón',
    provincia: 'Zaragoza',
    tipo: 'Pública',
    offset: -0.1,
    grados: ['finanzas_cont', 'economia', 'ade', 'marketing', 'derecho', 'derecho_ade', 'informatica', 'industrial', 'arquitectura', 'medicina', 'enfermeria', 'periodismo'],
  },
  {
    universidad: 'Universidad San Jorge',
    siglas: 'USJ',
    campus: 'Villanueva de Gállego',
    ccaa: 'Aragón',
    provincia: 'Zaragoza',
    tipo: 'Privada',
    offset: -0.85,
    grados: ['ade', 'marketing', 'informatica', 'arquitectura', 'enfermeria', 'periodismo'],
  },

  // ============ REGIÓN DE MURCIA (2 públicas + 1 privada) ============
  {
    universidad: 'Universidad de Murcia',
    siglas: 'UMU',
    campus: 'Espinardo / La Merced',
    ccaa: 'Región de Murcia',
    provincia: 'Murcia',
    tipo: 'Pública',
    offset: 0.2,
    grados: ['economia', 'ade', 'marketing', 'publicidad', 'derecho', 'derecho_ade', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universidad Politécnica de Cartagena',
    siglas: 'UPCT',
    campus: 'Muralla del Mar',
    ccaa: 'Región de Murcia',
    provincia: 'Murcia',
    tipo: 'Pública',
    offset: -0.75,
    grados: ['ade', 'informatica', 'industrial', 'teleco', 'civil', 'arquitectura'],
  },
  {
    universidad: 'Universidad Católica San Antonio de Murcia',
    siglas: 'UCAM',
    campus: 'Guadalupe',
    ccaa: 'Región de Murcia',
    provincia: 'Murcia',
    tipo: 'Privada',
    offset: -0.7,
    grados: ['ade', 'marketing', 'derecho', 'medicina', 'enfermeria', 'psicologia', 'informatica'],
  },

  // ============ CANARIAS (2 públicas) ============
  {
    universidad: 'Universidad de La Laguna',
    siglas: 'ULL',
    campus: 'Guajara',
    ccaa: 'Canarias',
    provincia: 'Santa Cruz de Tenerife',
    tipo: 'Pública',
    offset: -0.35,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universidad de Las Palmas de Gran Canaria',
    siglas: 'ULPGC',
    campus: 'Tafira / San Cristóbal',
    ccaa: 'Canarias',
    provincia: 'Las Palmas',
    tipo: 'Pública',
    offset: -0.3,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'industrial', 'teleco', 'arquitectura', 'medicina', 'enfermeria'],
  },

  // ============ ASTURIAS, CANTABRIA, BALEARES, CLM, EXTREMADURA, NAVARRA, LA RIOJA ============
  {
    universidad: 'Universidad de Oviedo',
    siglas: 'UNIOVI',
    campus: 'Oviedo / Gijón',
    ccaa: 'Asturias',
    provincia: 'Asturias',
    tipo: 'Pública',
    offset: -0.15,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'informatica', 'industrial', 'teleco', 'medicina', 'enfermeria', 'psicologia'],
  },
  {
    universidad: 'Universidad de Cantabria',
    siglas: 'UC',
    campus: 'Santander',
    ccaa: 'Cantabria',
    provincia: 'Cantabria',
    tipo: 'Pública',
    offset: -0.5,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'industrial', 'civil', 'medicina', 'enfermeria'],
  },
  {
    universidad: 'Universidad Europea del Atlántico',
    siglas: 'UNEATLANTICO',
    campus: 'Santander',
    ccaa: 'Cantabria',
    provincia: 'Cantabria',
    tipo: 'Privada',
    offset: -1.1,
    grados: ['ade', 'publicidad', 'informatica', 'psicologia', 'periodismo'],
  },
  {
    universidad: 'Universitat de les Illes Balears',
    siglas: 'UIB',
    campus: 'Palma',
    ccaa: 'Islas Baleares',
    provincia: 'Illes Balears',
    tipo: 'Pública',
    offset: -0.25,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'medicina', 'enfermeria', 'psicologia', 'educacion'],
  },
  {
    universidad: 'Universidad de Castilla-La Mancha',
    siglas: 'UCLM',
    campus: 'Ciudad Real / Albacete / Toledo',
    ccaa: 'Castilla-La Mancha',
    provincia: 'Ciudad Real',
    tipo: 'Pública',
    offset: -0.6,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'industrial', 'civil', 'medicina', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universidad de Extremadura',
    siglas: 'UNEX',
    campus: 'Badajoz / Cáceres',
    ccaa: 'Extremadura',
    provincia: 'Badajoz',
    tipo: 'Pública',
    offset: -1.0,
    grados: ['finanzas_cont', 'economia', 'ade', 'derecho', 'informatica', 'industrial', 'medicina', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universidad Pública de Navarra',
    siglas: 'UPNA',
    campus: 'Arrosadia',
    ccaa: 'Navarra',
    provincia: 'Navarra',
    tipo: 'Pública',
    offset: -0.2,
    grados: ['economia', 'ade', 'derecho', 'informatica', 'industrial', 'teleco', 'medicina', 'enfermeria', 'educacion'],
  },
  {
    universidad: 'Universidad de Navarra',
    siglas: 'UNAV',
    campus: 'Pamplona',
    ccaa: 'Navarra',
    provincia: 'Navarra',
    tipo: 'Privada',
    offset: 0.65,
    grados: ['economia', 'ade', 'marketing', 'derecho_ade', 'medicina', 'enfermeria', 'arquitectura', 'periodismo'],
  },
  {
    universidad: 'Universidad de La Rioja',
    siglas: 'UR',
    campus: 'Logroño',
    ccaa: 'La Rioja',
    provincia: 'La Rioja',
    tipo: 'Pública',
    offset: -1.1,
    grados: ['ade', 'derecho', 'informatica', 'industrial', 'enfermeria', 'educacion'],
  },
];

// Hash determinista para variaciones realistas y reproducibles
function seededRandom(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function clampCorte(val) {
  return Math.round(Math.min(13.68, Math.max(5.0, val)) * 100) / 100;
}

function buildSlug(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const result = [];
const seenIds = new Set();

// 1. Mantener primero los grados curados manualmente que no colisionen
for (const u of UNIVERSIDADES) {
  for (const key of u.grados) {
    const p = PLANTILLAS[key];
    if (!p) continue;
    const curatedKey = `${u.siglas}|${p.nombre}`.toLowerCase();
    const curated = curatedByKey.get(curatedKey);
    if (curated && !seenIds.has(curated.id)) {
      seenIds.add(curated.id);
      result.push(curated);
      curatedByKey.delete(curatedKey);
      continue;
    }

    const id = `${buildSlug(u.siglas)}-${p.slug}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const r1 = seededRandom(id + '-c');
    const r2 = seededRandom(id + '-t');
    const r3 = seededRandom(id + '-p');

    let n2026, n2025, n2024;
    if (u.sinCorte) {
      n2024 = 5.0;
      n2025 = 5.0;
      n2026 = 5.0;
    } else {
      const jitter = (r1 - 0.45) * 1.1;
      n2026 = clampCorte(p.base + u.offset + jitter);
      // Variación realista interanual (-0.20 a +0.25)
      const d1 = (r2 - 0.42) * 0.35;
      const d2 = (r3 - 0.44) * 0.32;
      n2025 = clampCorte(n2026 - d1);
      n2024 = clampCorte(n2025 - d2);
    }

    const plazas = Math.max(
      30,
      Math.round((p.plazas * (0.7 + r3 * 0.7)) / 5) * 5,
    );

    result.push({
      id,
      universidad: u.universidad,
      siglas: u.siglas,
      campus: u.campus,
      comunidad_autonoma: u.ccaa,
      provincia: u.provincia,
      tipo_centro: u.tipo,
      nombre_grado: p.nombre,
      rama: p.rama,
      es_doble_grado: p.doble,
      familia_palabras_clave: p.kw,
      notas_corte: [
        { anio: 2024, nota: n2024 },
        { anio: 2025, nota: n2025 },
        { anio: 2026, nota: n2026 },
      ],
      plazas,
      ponderaciones: p.pond,
    });
  }
}

// 2. Añadir cualquier registro curado único extra (ej. grados específicos como Finanzas y Seguros, Biomédica, etc.)
for (const curated of curatedByKey.values()) {
  if (!seenIds.has(curated.id)) {
    seenIds.add(curated.id);
    result.push(curated);
  }
}

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf8');

const uniSet = new Set(result.map((g) => g.universidad));
const ccaaSet = new Set(result.map((g) => g.comunidad_autonoma));
const pubCount = new Set(result.filter((g) => g.tipo_centro === 'Pública').map((g) => g.universidad)).size;
const privCount = new Set(result.filter((g) => g.tipo_centro === 'Privada').map((g) => g.universidad)).size;

console.log(`✅ Generado ${outputPath}`);
console.log(`   Grados totales: ${result.length}`);
console.log(`   Universidades: ${uniSet.size} (${pubCount} públicas + ${privCount} privadas)`);
console.log(`   Comunidades Autónomas: ${ccaaSet.size}`);
console.log(`   ¿Incluye Alcalá (UAH)? ${result.some((g) => g.siglas === 'UAH') ? 'SÍ (' + result.filter((g) => g.siglas === 'UAH').length + ' grados)' : 'NO'}`);
