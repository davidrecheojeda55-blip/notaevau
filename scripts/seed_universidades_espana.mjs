#!/usr/bin/env node
/**
 * Genera el catálogo nacional amplio de demostración en `data/grados.json`
 * cubriendo las 76 universidades de España (48 públicas incluyendo UNED y UAH
 * + 28 privadas) en las 17 CCAA, con más de 1.500 grados simples y dobles grados
 * en todas las ramas del conocimiento.
 *
 * Para sustituir estos valores orientativos por exportaciones oficiales exactas
 * de QEDU (Ministerio de Universidades) o datos.gob.es, usa `scripts/import_qedu.mjs`.
 *
 * Uso: node scripts/seed_universidades_espana.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outputPath = path.join(rootDir, 'data', 'grados.json');

// Ponderaciones base por área académica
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
  turismo: {
    'Empresa y Diseño de Modelos de Negocio': 0.2,
    'Geografía': 0.2,
    'Segunda Lengua Extranjera': 0.2,
    'Matemáticas CC. SS. II': 0.1,
    'Historia del Arte': 0.1,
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
  sociales: {
    'Historia de la Filosofía': 0.2,
    'Geografía': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.1,
    'Latín II': 0.1,
  },
  rrii: {
    'Segunda Lengua Extranjera': 0.2,
    'Historia de la Filosofía': 0.2,
    'Geografía': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.2,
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
  biomedica: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Biología': 0.2,
    'Química': 0.2,
    'Tecnología e Ingeniería II': 0.1,
  },
  arquitectura: {
    'Dibujo Técnico II': 0.2,
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Historia del Arte': 0.2,
    'Diseño': 0.1,
  },
  diseno: {
    'Dibujo Artístico II': 0.2,
    'Diseño': 0.2,
    'Dibujo Técnico II': 0.2,
    'Historia del Arte': 0.2,
    'Cultura Audiovisual': 0.1,
  },
  salud: {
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
  cafyd: {
    'Biología': 0.2,
    'Matemáticas II': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Física': 0.1,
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
  ciencias: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Química': 0.2,
    'Biología': 0.2,
    'Geología y Ciencias Ambientales': 0.1,
  },
  bio: {
    'Biología': 0.2,
    'Química': 0.2,
    'Matemáticas II': 0.2,
    'Física': 0.1,
    'Geología y Ciencias Ambientales': 0.1,
  },
  humanidades: {
    'Historia del Arte': 0.2,
    'Historia de la Filosofía': 0.2,
    'Latín II': 0.2,
    'Griego II': 0.2,
    'Geografía': 0.1,
  },
  lenguas: {
    'Segunda Lengua Extranjera': 0.2,
    'Latín II': 0.2,
    'Griego II': 0.2,
    'Historia del Arte': 0.1,
    'Literatura Dramática': 0.1,
  },
  datos: {
    'Matemáticas II': 0.2,
    'Física': 0.2,
    'Tecnología e Ingeniería II': 0.2,
    'Empresa y Diseño de Modelos de Negocio': 0.1,
  },
  criminologia: {
    'Biología': 0.2,
    'Matemáticas CC. SS. II': 0.2,
    'Historia de la Filosofía': 0.2,
    'Latín II': 0.2,
    'Geografía': 0.1,
  },
};

// Catálogo exhaustivo de grados simples y dobles grados ofertados en España
const PLANTILLAS = {
  // ---- Finanzas, Economía, Empresa, Marketing ----
  finanzas_cont: { slug: 'finanzas-contabilidad', nombre: 'Grado en Finanzas y Contabilidad', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.4, plazas: 110, kw: ['finanzas', 'contabilidad', 'banca', 'auditoría', 'fiscalidad', 'economía', 'empresa'], pond: POND.finanzas },
  finanzas_banca: { slug: 'finanzas-banca-seguros', nombre: 'Grado en Finanzas, Banca y Seguros', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 8.6, plazas: 100, kw: ['finanzas', 'banca', 'seguros', 'actuarial', 'bolsa', 'inversión', 'economía'], pond: POND.finanzas },
  economia: { slug: 'economia', nombre: 'Grado en Economía', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.8, plazas: 130, kw: ['economía', 'macroeconomía', 'finanzas', 'mercados', 'econometría', 'empresa'], pond: POND.economia },
  economia_finanzas: { slug: 'economia-finanzas', nombre: 'Grado en Economía y Finanzas', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 10.6, plazas: 80, kw: ['economía', 'finanzas', 'banca', 'bolsa', 'inversión', 'mercados', 'ade'], pond: POND.finanzas },
  ade: { slug: 'ade', nombre: 'Grado en Administración y Dirección de Empresas (ADE)', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 8.1, plazas: 180, kw: ['ade', 'administración de empresas', 'dirección de empresas', 'empresa', 'management', 'negocios'], pond: POND.ade },
  negocios_int: { slug: 'negocios-internacionales', nombre: 'Grado en Negocios Internacionales', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 9.8, plazas: 90, kw: ['negocios internacionales', 'comercio internacional', 'ade', 'empresa', 'economía', 'internacional'], pond: POND.ade },
  marketing: { slug: 'marketing-mercados', nombre: 'Grado en Marketing e Investigación de Mercados', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 9.1, plazas: 100, kw: ['marketing', 'investigación de mercados', 'publicidad', 'comercial', 'ventas', 'digital', 'marca'], pond: POND.marketing },
  comercio_marketing: { slug: 'comercio-marketing', nombre: 'Grado en Comercio y Marketing Digital', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 8.9, plazas: 95, kw: ['marketing', 'comercio', 'ventas', 'digital', 'ecommerce', 'publicidad'], pond: POND.marketing },
  publicidad: { slug: 'publicidad-rrpp', nombre: 'Grado en Publicidad y Relaciones Públicas', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 9.6, plazas: 95, kw: ['publicidad', 'rrpp', 'relaciones públicas', 'marketing', 'comunicación', 'creatividad'], pond: POND.publicidad },
  turismo: { slug: 'turismo', nombre: 'Grado en Turismo', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 6.2, plazas: 110, kw: ['turismo', 'hotelería', 'dirección hotelera', 'viajes', 'ocio', 'empresa'], pond: POND.turismo },
  rrll_rrhh: { slug: 'relaciones-laborales-rrhh', nombre: 'Grado en Relaciones Laborales y Recursos Humanos', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 6.5, plazas: 120, kw: ['recursos humanos', 'rrhh', 'relaciones laborales', 'laboral', 'empresa', 'derecho'], pond: POND.sociales },

  // ---- Derecho, Política, Comunicación, Educación ----
  derecho: { slug: 'derecho', nombre: 'Grado en Derecho', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.8, plazas: 200, kw: ['derecho', 'leyes', 'abogacía', 'jurídico', 'justicia', 'fiscal'], pond: POND.derecho },
  rrii: { slug: 'relaciones-internacionales', nombre: 'Grado en Relaciones Internacionales', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 11.1, plazas: 85, kw: ['relaciones internacionales', 'rrii', 'diplomacia', 'política', 'internacional', 'derecho'], pond: POND.rrii },
  politicas: { slug: 'ciencias-politicas', nombre: 'Grado en Ciencias Políticas y de la Administración', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 8.4, plazas: 110, kw: ['ciencias políticas', 'política', 'administración pública', 'gobierno', 'sociología'], pond: POND.sociales },
  criminologia: { slug: 'criminologia', nombre: 'Grado en Criminología', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 9.7, plazas: 90, kw: ['criminología', 'penal', 'policía', 'seguridad', 'forense', 'derecho'], pond: POND.criminologia },
  sociologia: { slug: 'sociologia', nombre: 'Grado en Sociología', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 6.5, plazas: 80, kw: ['sociología', 'sociedad', 'investigación social', 'política'], pond: POND.sociales },
  trabajo_social: { slug: 'trabajo-social', nombre: 'Grado en Trabajo Social', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.2, plazas: 110, kw: ['trabajo social', 'servicios sociales', 'intervención social', 'sociedad'], pond: POND.sociales },
  periodismo: { slug: 'periodismo', nombre: 'Grado en Periodismo', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 8.6, plazas: 120, kw: ['periodismo', 'comunicación', 'medios', 'prensa', 'radio', 'televisión'], pond: POND.periodismo },
  com_audiovisual: { slug: 'comunicacion-audiovisual', nombre: 'Grado en Comunicación Audiovisual', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 9.4, plazas: 100, kw: ['comunicación audiovisual', 'audiovisual', 'cine', 'video', 'realización', 'medios'], pond: POND.publicidad },
  educacion_primaria: { slug: 'educacion-primaria', nombre: 'Grado en Maestro en Educación Primaria', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.9, plazas: 160, kw: ['educación', 'magisterio', 'maestro', 'profesor', 'primaria', 'docencia'], pond: POND.educacion },
  educacion_infantil: { slug: 'educacion-infantil', nombre: 'Grado en Maestro en Educación Infantil', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.6, plazas: 150, kw: ['educación infantil', 'infantil', 'magisterio', 'maestro', 'educación', 'docencia'], pond: POND.educacion },
  pedagogia: { slug: 'pedagogia', nombre: 'Grado en Pedagogía', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.1, plazas: 90, kw: ['pedagogía', 'educación', 'docencia', 'orientación', 'formación'], pond: POND.educacion },
  educacion_social: { slug: 'educacion-social', nombre: 'Grado en Educación Social', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 7.4, plazas: 95, kw: ['educación social', 'intervención', 'educación', 'social'], pond: POND.educacion },
  cafyd: { slug: 'cafyd', nombre: 'Grado en Ciencias de la Actividad Física y del Deporte (CAFYD)', rama: 'Ciencias Sociales y Jurídicas', doble: false, base: 10.6, plazas: 100, kw: ['cafyd', 'inef', 'deporte', 'actividad física', 'educación física', 'entrenamiento', 'salud'], pond: POND.cafyd },

  // ---- Ciencias de la Salud ----
  medicina: { slug: 'medicina', nombre: 'Grado en Medicina', rama: 'Ciencias de la Salud', doble: false, base: 12.6, plazas: 140, kw: ['medicina', 'médico', 'salud', 'hospital', 'cirugía', 'sanidad', 'biología'], pond: POND.salud },
  enfermeria: { slug: 'enfermeria', nombre: 'Grado en Enfermería', rama: 'Ciencias de la Salud', doble: false, base: 11.2, plazas: 130, kw: ['enfermería', 'salud', 'sanidad', 'cuidados', 'hospital', 'biología'], pond: POND.enfermeria },
  odontologia: { slug: 'odontologia', nombre: 'Grado en Odontología', rama: 'Ciencias de la Salud', doble: false, base: 12.1, plazas: 70, kw: ['odontología', 'dentista', 'dental', 'salud', 'boca', 'clínica'], pond: POND.salud },
  farmacia: { slug: 'farmacia', nombre: 'Grado en Farmacia', rama: 'Ciencias de la Salud', doble: false, base: 10.4, plazas: 130, kw: ['farmacia', 'farmacéutico', 'medicamentos', 'química', 'salud', 'biología'], pond: POND.salud },
  fisioterapia: { slug: 'fisioterapia', nombre: 'Grado en Fisioterapia', rama: 'Ciencias de la Salud', doble: false, base: 10.9, plazas: 85, kw: ['fisioterapia', 'fisio', 'rehabilitación', 'salud', 'deporte'], pond: POND.salud },
  veterinaria: { slug: 'veterinaria', nombre: 'Grado en Veterinaria', rama: 'Ciencias de la Salud', doble: false, base: 11.1, plazas: 90, kw: ['veterinaria', 'animales', 'salud animal', 'biología', 'clínica'], pond: POND.salud },
  psicologia: { slug: 'psicologia', nombre: 'Grado en Psicología', rama: 'Ciencias de la Salud', doble: false, base: 10.1, plazas: 150, kw: ['psicología', 'salud mental', 'terapia', 'conducta', 'neurociencia', 'salud'], pond: POND.psicologia },
  nutricion: { slug: 'nutricion-dietetica', nombre: 'Grado en Nutrición Humana y Dietética', rama: 'Ciencias de la Salud', doble: false, base: 9.8, plazas: 75, kw: ['nutrición', 'dietética', 'alimentación', 'salud', 'dietista'], pond: POND.bio },
  biomedicina: { slug: 'ciencias-biomedicas', nombre: 'Grado en Ciencias Biomédicas', rama: 'Ciencias de la Salud', doble: false, base: 12.2, plazas: 60, kw: ['biomedicina', 'biotecnología', 'genética', 'salud', 'investigación', 'medicina'], pond: POND.salud },
  optica: { slug: 'optica-optometria', nombre: 'Grado en Óptica y Optometría', rama: 'Ciencias de la Salud', doble: false, base: 8.2, plazas: 70, kw: ['óptica', 'optometría', 'salud visual', 'física', 'salud'], pond: POND.ciencias },
  logopedia: { slug: 'logopedia', nombre: 'Grado en Logopedia', rama: 'Ciencias de la Salud', doble: false, base: 8.5, plazas: 65, kw: ['logopedia', 'habla', 'lenguaje', 'salud', 'terapia'], pond: POND.enfermeria },
  podologia: { slug: 'podologia', nombre: 'Grado en Podología', rama: 'Ciencias de la Salud', doble: false, base: 8.4, plazas: 55, kw: ['podología', 'pies', 'salud', 'clínica'], pond: POND.enfermeria },

  // ---- Ciencias ----
  matematicas: { slug: 'matematicas', nombre: 'Grado en Matemáticas', rama: 'Ciencias', doble: false, base: 11.1, plazas: 100, kw: ['matemáticas', 'estadística', 'álgebra', 'datos', 'ciencias'], pond: POND.ciencias },
  fisica: { slug: 'fisica', nombre: 'Grado en Física', rama: 'Ciencias', doble: false, base: 11.5, plazas: 100, kw: ['física', 'astrofísica', 'cuántica', 'matemáticas', 'ciencias'], pond: POND.ciencias },
  quimica: { slug: 'quimica', nombre: 'Grado en Química', rama: 'Ciencias', doble: false, base: 9.2, plazas: 110, kw: ['química', 'laboratorio', 'materiales', 'ciencias', 'farmacia'], pond: POND.ciencias },
  biologia: { slug: 'biologia', nombre: 'Grado en Biología', rama: 'Ciencias', doble: false, base: 9.6, plazas: 130, kw: ['biología', 'genética', 'ecología', 'laboratorio', 'ciencias'], pond: POND.bio },
  biotecnologia: { slug: 'biotecnologia', nombre: 'Grado en Biotecnología', rama: 'Ciencias', doble: false, base: 11.8, plazas: 70, kw: ['biotecnología', 'biología', 'genética', 'química', 'investigación'], pond: POND.bio },
  bioquimica: { slug: 'bioquimica', nombre: 'Grado en Bioquímica', rama: 'Ciencias', doble: false, base: 11.6, plazas: 65, kw: ['bioquímica', 'biología', 'química', 'genética', 'salud'], pond: POND.bio },
  cc_ambientales: { slug: 'ciencias-ambientales', nombre: 'Grado en Ciencias Ambientales', rama: 'Ciencias', doble: false, base: 6.4, plazas: 80, kw: ['ciencias ambientales', 'medio ambiente', 'ecología', 'sostenibilidad', 'biología'], pond: POND.bio },
  estadistica: { slug: 'estadistica', nombre: 'Grado en Estadística Aplicada', rama: 'Ciencias', doble: false, base: 8.8, plazas: 65, kw: ['estadística', 'datos', 'analytics', 'matemáticas', 'economia'], pond: POND.datos },

  // ---- Ingeniería y Arquitectura ----
  informatica: { slug: 'ingenieria-informatica', nombre: 'Grado en Ingeniería Informática', rama: 'Ingeniería y Arquitectura', doble: false, base: 9.2, plazas: 160, kw: ['ingeniería', 'informática', 'programación', 'software', 'computación', 'tecnología', 'ia'], pond: POND.informatica },
  software: { slug: 'ingenieria-software', nombre: 'Grado en Ingeniería del Software', rama: 'Ingeniería y Arquitectura', doble: false, base: 10.4, plazas: 90, kw: ['ingeniería', 'software', 'informática', 'programación', 'desarrollo', 'tecnología'], pond: POND.informatica },
  ciberseguridad: { slug: 'ciberseguridad', nombre: 'Grado en Ingeniería de la Ciberseguridad', rama: 'Ingeniería y Arquitectura', doble: false, base: 10.6, plazas: 65, kw: ['ciberseguridad', 'seguridad informática', 'informática', 'redes', 'ingeniería'], pond: POND.informatica },
  ia: { slug: 'inteligencia-artificial', nombre: 'Grado en Inteligencia Artificial', rama: 'Ingeniería y Arquitectura', doble: false, base: 11.5, plazas: 60, kw: ['inteligencia artificial', 'ia', 'datos', 'machine learning', 'informática', 'ingeniería'], pond: POND.datos },
  datos: { slug: 'ciencia-datos', nombre: 'Grado en Ciencia e Ingeniería de Datos', rama: 'Ingeniería y Arquitectura', doble: false, base: 10.6, plazas: 65, kw: ['datos', 'ia', 'inteligencia artificial', 'big data', 'analytics', 'informática', 'estadística'], pond: POND.datos },
  industrial: { slug: 'ingenieria-industrial', nombre: 'Grado en Ingeniería en Tecnologías Industriales', rama: 'Ingeniería y Arquitectura', doble: false, base: 8.8, plazas: 140, kw: ['ingeniería', 'industrial', 'mecánica', 'energía', 'electrónica', 'robótica'], pond: POND.industrial },
  mecanica: { slug: 'ingenieria-mecanica', nombre: 'Grado en Ingeniería Mecánica', rama: 'Ingeniería y Arquitectura', doble: false, base: 8.4, plazas: 110, kw: ['ingeniería', 'mecánica', 'industrial', 'automoción', 'diseño'], pond: POND.industrial },
  electrica: { slug: 'ingenieria-electrica', nombre: 'Grado en Ingeniería Eléctrica', rama: 'Ingeniería y Arquitectura', doble: false, base: 6.9, plazas: 80, kw: ['ingeniería', 'eléctrica', 'energía', 'industrial', 'renovables'], pond: POND.industrial },
  electronica: { slug: 'ingenieria-electronica', nombre: 'Grado en Ingeniería Electrónica Industrial y Automática', rama: 'Ingeniería y Arquitectura', doble: false, base: 7.9, plazas: 90, kw: ['ingeniería', 'electrónica', 'automática', 'robótica', 'industrial'], pond: POND.industrial },
  robotica: { slug: 'ingenieria-robotica', nombre: 'Grado en Ingeniería Robótica', rama: 'Ingeniería y Arquitectura', doble: false, base: 10.2, plazas: 55, kw: ['robótica', 'ingeniería', 'automática', 'ia', 'electrónica'], pond: POND.industrial },
  quimica_ing: { slug: 'ingenieria-quimica', nombre: 'Grado en Ingeniería Química', rama: 'Ingeniería y Arquitectura', doble: false, base: 7.6, plazas: 85, kw: ['ingeniería química', 'química', 'industrial', 'procesos'], pond: POND.industrial },
  teleco: { slug: 'ingenieria-telecomunicaciones', nombre: 'Grado en Ingeniería en Tecnologías de Telecomunicación', rama: 'Ingeniería y Arquitectura', doble: false, base: 8.0, plazas: 110, kw: ['ingeniería', 'telecomunicaciones', 'teleco', 'redes', 'electrónica', 'tecnología'], pond: POND.teleco },
  civil: { slug: 'ingenieria-civil', nombre: 'Grado en Ingeniería Civil', rama: 'Ingeniería y Arquitectura', doble: false, base: 6.2, plazas: 75, kw: ['ingeniería', 'civil', 'caminos', 'estructuras', 'construcción', 'obras públicas'], pond: POND.civil },
  aero: { slug: 'ingenieria-aeroespacial', nombre: 'Grado en Ingeniería Aeroespacial', rama: 'Ingeniería y Arquitectura', doble: false, base: 11.4, plazas: 100, kw: ['ingeniería', 'aeroespacial', 'aeronáutica', 'aviones', 'espacio', 'física'], pond: POND.aero },
  biomedica_ing: { slug: 'ingenieria-biomedica', nombre: 'Grado en Ingeniería Biomédica', rama: 'Ingeniería y Arquitectura', doble: false, base: 11.9, plazas: 70, kw: ['ingeniería biomédica', 'biomédica', 'salud', 'tecnología médica', 'biología'], pond: POND.biomedica },
  org_industrial: { slug: 'ingenieria-organizacion-industrial', nombre: 'Grado en Ingeniería de Organización Industrial', rama: 'Ingeniería y Arquitectura', doble: false, base: 9.0, plazas: 80, kw: ['organización industrial', 'ingeniería', 'industrial', 'empresa', 'ade', 'logística'], pond: POND.industrial },
  diseno_ind: { slug: 'ingenieria-diseno-industrial', nombre: 'Grado en Ingeniería en Diseño Industrial', rama: 'Ingeniería y Arquitectura', doble: false, base: 9.5, plazas: 75, kw: ['diseño industrial', 'diseño', 'producto', 'ingeniería', 'creatividad'], pond: POND.diseno },
  agronoma: { slug: 'ingenieria-agroalimentaria', nombre: 'Grado en Ingeniería Agroalimentaria', rama: 'Ingeniería y Arquitectura', doble: false, base: 5.5, plazas: 70, kw: ['ingeniería agrónoma', 'agroalimentaria', 'agricultura', 'alimentos', 'campo'], pond: POND.bio },
  arquitectura: { slug: 'arquitectura', nombre: 'Grado en Fundamentos de la Arquitectura', rama: 'Ingeniería y Arquitectura', doble: false, base: 9.0, plazas: 120, kw: ['arquitectura', 'edificación', 'urbanismo', 'diseño', 'construcción', 'dibujo'], pond: POND.arquitectura },
  arq_tecnica: { slug: 'arquitectura-tecnica', nombre: 'Grado en Arquitectura Técnica', rama: 'Ingeniería y Arquitectura', doble: false, base: 6.4, plazas: 85, kw: ['arquitectura técnica', 'aparejador', 'edificación', 'construcción', 'obras'], pond: POND.arquitectura },

  // ---- Artes y Humanidades ----
  historia: { slug: 'historia', nombre: 'Grado en Historia', rama: 'Artes y Humanidades', doble: false, base: 6.5, plazas: 110, kw: ['historia', 'humanidades', 'arqueología', 'cultura', 'docencia'], pond: POND.humanidades },
  historia_arte: { slug: 'historia-del-arte', nombre: 'Grado en Historia del Arte', rama: 'Artes y Humanidades', doble: false, base: 6.3, plazas: 90, kw: ['historia del arte', 'arte', 'museos', 'patrimonio', 'cultura', 'humanidades'], pond: POND.humanidades },
  filosofia: { slug: 'filosofia', nombre: 'Grado en Filosofía', rama: 'Artes y Humanidades', doble: false, base: 7.4, plazas: 80, kw: ['filosofía', 'ética', 'pensamiento', 'humanidades'], pond: POND.humanidades },
  traduccion: { slug: 'traduccion-interpretacion', nombre: 'Grado en Traducción e Interpretación', rama: 'Artes y Humanidades', doble: false, base: 10.2, plazas: 90, kw: ['traducción', 'interpretación', 'idiomas', 'lenguas', 'inglés', 'francés'], pond: POND.lenguas },
  est_ingleses: { slug: 'estudios-ingleses', nombre: 'Grado en Estudios Ingleses', rama: 'Artes y Humanidades', doble: false, base: 7.1, plazas: 100, kw: ['estudios ingleses', 'filología inglesa', 'inglés', 'idiomas', 'literatura'], pond: POND.lenguas },
  bellas_artes: { slug: 'bellas-artes', nombre: 'Grado en Bellas Artes', rama: 'Artes y Humanidades', doble: false, base: 8.1, plazas: 95, kw: ['bellas artes', 'arte', 'pintura', 'escultura', 'dibujo', 'creatividad'], pond: POND.diseno },
  diseno: { slug: 'diseno', nombre: 'Grado en Diseño', rama: 'Artes y Humanidades', doble: false, base: 9.8, plazas: 70, kw: ['diseño', 'diseño gráfico', 'moda', 'creatividad', 'arte'], pond: POND.diseno },

  // ---- AMPLIO CATÁLOGO DE DOBLES GRADOS ----
  derecho_ade: { slug: 'derecho-ade', nombre: 'Doble Grado en Derecho y ADE', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.6, plazas: 50, kw: ['derecho', 'ade', 'leyes', 'abogacía', 'empresa', 'administración de empresas', 'corporativo', 'doble grado'], pond: POND.derechoAde },
  ade_finanzas: { slug: 'ade-finanzas', nombre: 'Doble Grado en ADE y Finanzas', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 9.8, plazas: 45, kw: ['ade', 'finanzas', 'banca', 'contabilidad', 'empresa', 'administración de empresas', 'economía', 'doble grado'], pond: POND.finanzas },
  ade_economia: { slug: 'ade-economia', nombre: 'Doble Grado en ADE y Economía', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 9.6, plazas: 45, kw: ['ade', 'economía', 'empresa', 'finanzas', 'administración de empresas', 'doble grado'], pond: POND.economia },
  ade_marketing: { slug: 'ade-marketing', nombre: 'Doble Grado en ADE y Marketing', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.2, plazas: 45, kw: ['ade', 'marketing', 'publicidad', 'empresa', 'comercial', 'ventas', 'doble grado'], pond: POND.marketing },
  ade_turismo: { slug: 'ade-turismo', nombre: 'Doble Grado en ADE y Turismo', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 8.6, plazas: 40, kw: ['ade', 'turismo', 'hotelería', 'empresa', 'gestión', 'doble grado'], pond: POND.turismo },
  ade_rrii: { slug: 'ade-rrii', nombre: 'Doble Grado en ADE y Relaciones Internacionales', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.4, plazas: 40, kw: ['ade', 'relaciones internacionales', 'rrii', 'negocios', 'diplomacia', 'empresa', 'doble grado'], pond: POND.rrii },
  ade_datos: { slug: 'ade-analisis-datos', nombre: 'Doble Grado en ADE y Ciencia de Datos', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.2, plazas: 40, kw: ['ade', 'datos', 'analytics', 'business', 'estadística', 'ia', 'doble grado'], pond: POND.datos },
  ade_informatica: { slug: 'ade-informatica', nombre: 'Doble Grado en ADE e Ingeniería Informática', rama: 'Ingeniería y Arquitectura', doble: true, base: 10.8, plazas: 35, kw: ['ade', 'informática', 'ingeniería', 'programación', 'software', 'empresa', 'tecnología', 'doble grado'], pond: POND.adeInf },
  industrial_ade: { slug: 'industrial-ade', nombre: 'Doble Grado en Ingeniería Industrial y ADE', rama: 'Ingeniería y Arquitectura', doble: true, base: 11.0, plazas: 35, kw: ['ingeniería industrial', 'industrial', 'ade', 'empresa', 'organización', 'doble grado'], pond: POND.adeInf },
  derecho_economia: { slug: 'derecho-economia', nombre: 'Doble Grado en Derecho y Economía', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.2, plazas: 45, kw: ['derecho', 'economía', 'leyes', 'finanzas', 'fiscalidad', 'doble grado'], pond: POND.derechoAde },
  derecho_finanzas: { slug: 'derecho-finanzas', nombre: 'Doble Grado en Derecho y Finanzas y Contabilidad', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.1, plazas: 40, kw: ['derecho', 'finanzas', 'contabilidad', 'fiscal', 'leyes', 'empresa', 'doble grado'], pond: POND.derechoAde },
  derecho_rrii: { slug: 'derecho-rrii', nombre: 'Doble Grado en Derecho y Relaciones Internacionales', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 12.1, plazas: 40, kw: ['derecho', 'relaciones internacionales', 'rrii', 'diplomacia', 'leyes', 'doble grado'], pond: POND.rrii },
  derecho_politicas: { slug: 'derecho-politicas', nombre: 'Doble Grado en Derecho y Ciencias Políticas', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.4, plazas: 45, kw: ['derecho', 'ciencias políticas', 'política', 'leyes', 'abogacía', 'doble grado'], pond: POND.derecho },
  derecho_criminologia: { slug: 'derecho-criminologia', nombre: 'Doble Grado en Derecho y Criminología', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.1, plazas: 45, kw: ['derecho', 'criminología', 'penal', 'policía', 'seguridad', 'leyes', 'doble grado'], pond: POND.criminologia },
  derecho_rrll: { slug: 'derecho-rrll', nombre: 'Doble Grado en Derecho y Relaciones Laborales y RRHH', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 9.2, plazas: 40, kw: ['derecho', 'relaciones laborales', 'recursos humanos', 'rrhh', 'laboral', 'doble grado'], pond: POND.derecho },
  derecho_periodismo: { slug: 'derecho-periodismo', nombre: 'Doble Grado en Derecho y Periodismo', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.3, plazas: 35, kw: ['derecho', 'periodismo', 'comunicación', 'medios', 'leyes', 'doble grado'], pond: POND.derecho },
  derecho_psicologia: { slug: 'derecho-psicologia', nombre: 'Doble Grado en Derecho y Psicología', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.0, plazas: 35, kw: ['derecho', 'psicología', 'forense', 'criminología', 'leyes', 'doble grado'], pond: POND.psicologia },
  derecho_filosofia: { slug: 'derecho-filosofia', nombre: 'Doble Grado en Derecho y Filosofía', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.2, plazas: 30, kw: ['derecho', 'filosofía', 'ética', 'leyes', 'humanidades', 'doble grado'], pond: POND.derecho },
  economia_finanzas_dg: { slug: 'doble-economia-finanzas', nombre: 'Doble Grado en Economía y Finanzas', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.9, plazas: 40, kw: ['economía', 'finanzas', 'banca', 'bolsa', 'inversión', 'doble grado'], pond: POND.finanzas },
  economia_matematicas: { slug: 'economia-matematicas', nombre: 'Doble Grado en Economía y Matemáticas', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 12.2, plazas: 35, kw: ['economía', 'matemáticas', 'estadística', 'cuantitativo', 'finanzas', 'doble grado'], pond: POND.ciencias },
  economia_rrii: { slug: 'economia-rrii', nombre: 'Doble Grado en Economía y Relaciones Internacionales', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.6, plazas: 35, kw: ['economía', 'relaciones internacionales', 'rrii', 'diplomacia', 'doble grado'], pond: POND.rrii },
  finanzas_rrll: { slug: 'finanzas-rrll', nombre: 'Doble Grado en Finanzas y Contabilidad y Relaciones Laborales', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 7.9, plazas: 35, kw: ['finanzas', 'contabilidad', 'recursos humanos', 'rrhh', 'laboral', 'doble grado'], pond: POND.finanzas },
  mkt_publicidad: { slug: 'marketing-publicidad', nombre: 'Doble Grado en Marketing y Publicidad y RRPP', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.5, plazas: 40, kw: ['marketing', 'publicidad', 'rrpp', 'comunicación', 'marca', 'doble grado'], pond: POND.marketing },
  mkt_turismo: { slug: 'marketing-turismo', nombre: 'Doble Grado en Marketing y Turismo', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 8.8, plazas: 35, kw: ['marketing', 'turismo', 'comercial', 'hotelería', 'doble grado'], pond: POND.marketing },
  periodismo_com_aud: { slug: 'periodismo-audiovisual', nombre: 'Doble Grado en Periodismo y Comunicación Audiovisual', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.0, plazas: 45, kw: ['periodismo', 'comunicación audiovisual', 'audiovisual', 'medios', 'cine', 'doble grado'], pond: POND.publicidad },
  periodismo_publi: { slug: 'periodismo-publicidad', nombre: 'Doble Grado en Periodismo y Publicidad y RRPP', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 10.6, plazas: 40, kw: ['periodismo', 'publicidad', 'rrpp', 'marketing', 'comunicación', 'doble grado'], pond: POND.publicidad },
  matematicas_fisica: { slug: 'matematicas-fisica', nombre: 'Doble Grado en Matemáticas y Física', rama: 'Ciencias', doble: true, base: 13.1, plazas: 35, kw: ['matemáticas', 'física', 'ciencias', 'investigación', 'cuántica', 'doble grado'], pond: POND.ciencias },
  matematicas_informatica: { slug: 'matematicas-informatica', nombre: 'Doble Grado en Matemáticas e Ingeniería Informática', rama: 'Ciencias', doble: true, base: 12.7, plazas: 40, kw: ['matemáticas', 'informática', 'ingeniería', 'ia', 'datos', 'algoritmos', 'doble grado'], pond: POND.informatica },
  fisica_informatica: { slug: 'fisica-informatica', nombre: 'Doble Grado en Física e Ingeniería Informática', rama: 'Ciencias', doble: true, base: 12.3, plazas: 30, kw: ['física', 'informática', 'ingeniería', 'computación', 'doble grado'], pond: POND.informatica },
  inf_teleco: { slug: 'informatica-teleco', nombre: 'Doble Grado en Ingeniería Informática y Telecomunicación', rama: 'Ingeniería y Arquitectura', doble: true, base: 11.2, plazas: 30, kw: ['informática', 'telecomunicaciones', 'teleco', 'ingeniería', 'redes', 'doble grado'], pond: POND.informatica },
  datos_informatica: { slug: 'datos-informatica', nombre: 'Doble Grado en Ciencia de Datos e Ingeniería Informática', rama: 'Ingeniería y Arquitectura', doble: true, base: 12.0, plazas: 35, kw: ['datos', 'informática', 'ia', 'inteligencia artificial', 'ingeniería', 'doble grado'], pond: POND.informatica },
  farmacia_nutricion: { slug: 'farmacia-nutricion', nombre: 'Doble Grado en Farmacia y Nutrición Humana y Dietética', rama: 'Ciencias de la Salud', doble: true, base: 11.4, plazas: 35, kw: ['farmacia', 'nutrición', 'dietética', 'salud', 'doble grado'], pond: POND.salud },
  biologia_biotecnologia: { slug: 'biologia-biotecnologia', nombre: 'Doble Grado en Biología y Biotecnología', rama: 'Ciencias', doble: true, base: 11.9, plazas: 30, kw: ['biología', 'biotecnología', 'genética', 'investigación', 'doble grado'], pond: POND.bio },
  primaria_infantil: { slug: 'primaria-infantil', nombre: 'Doble Grado en Educación Primaria y Educación Infantil', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 9.2, plazas: 55, kw: ['educación primaria', 'educación infantil', 'magisterio', 'maestro', 'docencia', 'doble grado'], pond: POND.educacion },
  primaria_cafyd: { slug: 'primaria-cafyd', nombre: 'Doble Grado en Educación Primaria y CAFYD', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.0, plazas: 40, kw: ['educación primaria', 'cafyd', 'inef', 'deporte', 'educación física', 'magisterio', 'doble grado'], pond: POND.cafyd },
  fisio_cafyd: { slug: 'fisioterapia-cafyd', nombre: 'Doble Grado en Fisioterapia y CAFYD', rama: 'Ciencias de la Salud', doble: true, base: 11.8, plazas: 35, kw: ['fisioterapia', 'cafyd', 'inef', 'deporte', 'salud', 'rehabilitación', 'doble grado'], pond: POND.cafyd },
  psicologia_criminologia: { slug: 'psicologia-criminologia', nombre: 'Doble Grado en Psicología y Criminología', rama: 'Ciencias Sociales y Jurídicas', doble: true, base: 11.3, plazas: 40, kw: ['psicología', 'criminología', 'forense', 'salud mental', 'seguridad', 'doble grado'], pond: POND.criminologia },
  historia_arte_dg: { slug: 'historia-historia-arte', nombre: 'Doble Grado en Historia e Historia del Arte', rama: 'Artes y Humanidades', doble: true, base: 7.4, plazas: 35, kw: ['historia', 'historia del arte', 'humanidades', 'patrimonio', 'museos', 'doble grado'], pond: POND.humanidades },
  traduccion_rrii: { slug: 'traduccion-rrii', nombre: 'Doble Grado en Traducción e Interpretación y RRII', rama: 'Artes y Humanidades', doble: true, base: 11.7, plazas: 30, kw: ['traducción', 'interpretación', 'relaciones internacionales', 'rrii', 'idiomas', 'doble grado'], pond: POND.rrii },
  arq_diseno: { slug: 'arquitectura-diseno', nombre: 'Doble Grado en Arquitectura y Diseño', rama: 'Ingeniería y Arquitectura', doble: true, base: 10.6, plazas: 30, kw: ['arquitectura', 'diseño', 'interiorismo', 'edificación', 'doble grado'], pond: POND.arquitectura },
};

// Paquetes por perfil universitario para asegurar cobertura nacional de grados y dobles grados
const PACKS = {
  generalista_grande: [
    'finanzas_cont', 'finanzas_banca', 'economia', 'ade', 'marketing', 'publicidad', 'turismo', 'rrll_rrhh',
    'derecho', 'rrii', 'politicas', 'criminologia', 'sociologia', 'trabajo_social', 'periodismo', 'com_audiovisual',
    'educacion_primaria', 'educacion_infantil', 'pedagogia', 'educacion_social', 'cafyd',
    'medicina', 'enfermeria', 'odontologia', 'farmacia', 'fisioterapia', 'psicologia', 'nutricion', 'biomedicina', 'optica', 'logopedia', 'podologia',
    'matematicas', 'fisica', 'quimica', 'biologia', 'biotecnologia', 'bioquimica', 'cc_ambientales', 'estadistica',
    'informatica', 'software', 'datos', 'industrial', 'quimica_ing', 'teleco', 'arquitectura',
    'historia', 'historia_arte', 'filosofia', 'traduccion', 'est_ingleses', 'bellas_artes',
    // Dobles grados
    'derecho_ade', 'ade_finanzas', 'ade_economia', 'ade_marketing', 'ade_turismo', 'ade_rrii', 'ade_informatica',
    'derecho_economia', 'derecho_finanzas', 'derecho_rrii', 'derecho_politicas', 'derecho_criminologia', 'derecho_rrll', 'derecho_periodismo', 'derecho_psicologia',
    'economia_matematicas', 'mkt_publicidad', 'periodismo_com_aud', 'periodismo_publi',
    'matematicas_fisica', 'matematicas_informatica', 'farmacia_nutricion', 'biologia_biotecnologia',
    'primaria_infantil', 'primaria_cafyd', 'fisio_cafyd', 'psicologia_criminologia', 'historia_arte_dg', 'traduccion_rrii',
  ],
  generalista_media: [
    'finanzas_cont', 'economia', 'ade', 'marketing', 'turismo', 'rrll_rrhh',
    'derecho', 'politicas', 'criminologia', 'trabajo_social', 'periodismo',
    'educacion_primaria', 'educacion_infantil', 'educacion_social', 'cafyd',
    'medicina', 'enfermeria', 'fisioterapia', 'psicologia', 'nutricion',
    'matematicas', 'quimica', 'biologia', 'biotecnologia', 'cc_ambientales',
    'informatica', 'industrial', 'mecanica', 'electrica', 'electronica', 'teleco', 'civil', 'agronoma',
    'historia', 'historia_arte', 'est_ingleses',
    // Dobles grados
    'derecho_ade', 'ade_finanzas', 'ade_economia', 'ade_marketing', 'ade_turismo',
    'derecho_economia', 'derecho_criminologia', 'derecho_politicas', 'derecho_rrll',
    'finanzas_rrll', 'matematicas_informatica', 'primaria_infantil', 'primaria_cafyd', 'historia_arte_dg',
  ],
  politecnica: [
    'informatica', 'software', 'ciberseguridad', 'ia', 'datos',
    'industrial', 'mecanica', 'electrica', 'electronica', 'robotica', 'quimica_ing',
    'teleco', 'civil', 'aero', 'biomedica_ing', 'org_industrial', 'diseno_ind', 'agronoma',
    'arquitectura', 'arq_tecnica', 'ade', 'matematicas', 'fisica', 'diseno',
    // Dobles grados
    'ade_informatica', 'industrial_ade', 'ade_datos', 'matematicas_informatica',
    'fisica_informatica', 'inf_teleco', 'datos_informatica', 'matematicas_fisica', 'arq_diseno',
  ],
  privada_negocios: [
    'finanzas_cont', 'finanzas_banca', 'economia', 'economia_finanzas', 'ade', 'negocios_int',
    'marketing', 'comercio_marketing', 'publicidad', 'turismo', 'derecho', 'rrii', 'com_audiovisual', 'datos', 'ia',
    // Dobles grados
    'derecho_ade', 'ade_finanzas', 'ade_economia', 'ade_marketing', 'ade_rrii', 'ade_datos', 'ade_turismo',
    'derecho_economia', 'derecho_rrii', 'derecho_finanzas', 'economia_finanzas_dg', 'economia_rrii',
    'mkt_publicidad', 'mkt_turismo', 'traduccion_rrii',
  ],
  privada_mixta: [
    'ade', 'finanzas_cont', 'marketing', 'publicidad', 'derecho', 'rrii', 'criminologia',
    'periodismo', 'com_audiovisual', 'educacion_primaria', 'educacion_infantil', 'cafyd',
    'medicina', 'enfermeria', 'odontologia', 'farmacia', 'fisioterapia', 'psicologia', 'nutricion',
    'informatica', 'industrial', 'biomedica_ing', 'arquitectura', 'diseno',
    // Dobles grados
    'derecho_ade', 'ade_finanzas', 'ade_marketing', 'derecho_rrii', 'derecho_criminologia', 'derecho_psicologia',
    'periodismo_com_aud', 'primaria_infantil', 'fisio_cafyd', 'psicologia_criminologia', 'farmacia_nutricion', 'industrial_ade',
  ],
  online: [
    'ade', 'economia', 'derecho', 'politicas', 'sociologia', 'trabajo_social', 'criminologia', 'turismo',
    'psicologia', 'educacion_social', 'pedagogia', 'informatica', 'matematicas', 'fisica', 'quimica',
    'historia', 'historia_arte', 'filosofia', 'est_ingleses',
    'derecho_ade', 'derecho_politicas', 'ade_economia', 'derecho_criminologia',
  ],
};

// Todas las universidades públicas (48) + principales privadas (28) de España = 76
const UNIVERSIDADES = [
  // MADRID (17)
  { universidad: 'Universidad de Alcalá', siglas: 'UAH', campus: 'Alcalá de Henares / Guadalajara', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', offset: 0.45, pack: 'generalista_media', extra: ['farmacia', 'arquitectura', 'arq_tecnica', 'biologia', 'traduccion', 'ade_finanzas', 'ade_informatica', 'derecho_ade', 'farmacia_nutricion', 'primaria_infantil', 'economia_finanzas', 'biomedicina', 'ciberseguridad'] },
  { universidad: 'Universidad Complutense de Madrid', siglas: 'UCM', campus: 'Moncloa / Somosaguas', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', offset: 1.45, pack: 'generalista_grande', extra: ['veterinaria', 'derecho_filosofia', 'comercio_marketing'] },
  { universidad: 'Universidad Autónoma de Madrid', siglas: 'UAM', campus: 'Cantoblanco', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', offset: 1.6, pack: 'generalista_grande', extra: ['economia_finanzas', 'economia_rrii', 'biomedica_ing'] },
  { universidad: 'Universidad Carlos III de Madrid', siglas: 'UC3M', campus: 'Getafe / Leganés', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', offset: 1.75, pack: 'generalista_grande', extra: ['aero', 'biomedica_ing', 'robotica', 'industrial_ade', 'inf_teleco', 'datos_informatica'] },
  { universidad: 'Universidad Politécnica de Madrid', siglas: 'UPM', campus: 'Ciudad Universitaria', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', offset: 1.7, pack: 'politecnica' },
  { universidad: 'Universidad Rey Juan Carlos', siglas: 'URJC', campus: 'Móstoles / Vicálvaro / Fuenlabrada', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', offset: 0.65, pack: 'generalista_grande', extra: ['aero', 'ciberseguridad', 'ia', 'robotica', 'comercio_marketing', 'mkt_turismo'] },
  { universidad: 'UNED (Universidad Nacional de Educación a Distancia)', siglas: 'UNED', campus: 'Online / Centros asociados', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Pública', sinCorte: true, offset: -5, pack: 'online' },
  { universidad: 'Universidad Pontificia Comillas (ICADE/ICAI)', siglas: 'COMILLAS', campus: 'Alberto Aguilera', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: 1.1, pack: 'privada_negocios', extra: ['industrial', 'teleco', 'psicologia', 'enfermeria', 'fisioterapia', 'industrial_ade', 'derecho_psicologia'] },
  { universidad: 'IE University', siglas: 'IE', campus: 'Madrid - Torre IE', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: 1.2, pack: 'privada_negocios', extra: ['arquitectura', 'diseno', 'politicas', 'psicologia'] },
  { universidad: 'CUNEF Universidad', siglas: 'CUNEF', campus: 'Ciudad Universitaria', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: 0.9, pack: 'privada_negocios', extra: ['matematicas', 'informatica', 'economia_matematicas', 'ade_informatica'] },
  { universidad: 'ESIC University', siglas: 'ESIC', campus: 'Pozuelo de Alarcón', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: -0.4, pack: 'privada_negocios' },
  { universidad: 'Universidad CEU San Pablo', siglas: 'CEU USP', campus: 'Moncloa / Montepríncipe', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: 0.25, pack: 'privada_mixta', extra: ['economia', 'ade_rrii', 'economia_finanzas', 'biotecnologia'] },
  { universidad: 'Universidad Francisco de Vitoria', siglas: 'UFV', campus: 'Pozuelo de Alarcón', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: -0.2, pack: 'privada_mixta', extra: ['biotecnologia', 'biomedicina', 'ciberseguridad', 'ia'] },
  { universidad: 'Universidad Europea de Madrid', siglas: 'UEM', campus: 'Villaviciosa de Odón', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: -0.35, pack: 'privada_mixta', extra: ['aero', 'ciberseguridad', 'datos', 'veterinaria'] },
  { universidad: 'Universidad Antonio de Nebrija', siglas: 'NEBRIJA', campus: 'Princesa / La Berzosa', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: -0.6, pack: 'privada_mixta', extra: ['ade_rrii', 'turismo', 'traduccion'] },
  { universidad: 'Universidad Camilo José Cela', siglas: 'UCJC', campus: 'Villafranca del Castillo', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: -0.8, pack: 'privada_mixta', extra: ['turismo', 'ciberseguridad'] },
  { universidad: 'Universidad Alfonso X el Sabio', siglas: 'UAX', campus: 'Villanueva de la Cañada', ccaa: 'Madrid', provincia: 'Madrid', tipo: 'Privada', offset: -0.5, pack: 'privada_mixta', extra: ['veterinaria', 'aero', 'ciberseguridad'] },

  // CATALUÑA (11)
  { universidad: 'Universitat de Barcelona', siglas: 'UB', campus: 'Diagonal / Clínic', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Pública', offset: 1.0, pack: 'generalista_grande', extra: ['negocios_int', 'derecho_filosofia'] },
  { universidad: 'Universitat Autònoma de Barcelona', siglas: 'UAB', campus: 'Bellaterra', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Pública', offset: 0.75, pack: 'generalista_grande', extra: ['veterinaria', 'aero', 'ia'] },
  { universidad: 'Universitat Politècnica de Catalunya', siglas: 'UPC', campus: 'Diagonal Nord', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Pública', offset: 1.2, pack: 'politecnica' },
  { universidad: 'Universitat Pompeu Fabra', siglas: 'UPF', campus: 'Ciutadella / Poblenou', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Pública', offset: 1.8, pack: 'generalista_grande', extra: ['negocios_int', 'economia_finanzas', 'economia_rrii', 'traduccion_rrii'] },
  { universidad: 'Universitat de Girona', siglas: 'UdG', campus: 'Montilivi', ccaa: 'Cataluña', provincia: 'Girona', tipo: 'Pública', offset: -0.5, pack: 'generalista_media' },
  { universidad: 'Universitat de Lleida', siglas: 'UdL', campus: 'Cappont', ccaa: 'Cataluña', provincia: 'Lleida', tipo: 'Pública', offset: -0.75, pack: 'generalista_media', extra: ['veterinaria'] },
  { universidad: 'Universitat Rovira i Virgili', siglas: 'URV', campus: 'Tarragona / Reus', ccaa: 'Cataluña', provincia: 'Tarragona', tipo: 'Pública', offset: -0.45, pack: 'generalista_media', extra: ['arquitectura', 'quimica_ing', 'bioquimica'] },
  { universidad: 'Universitat Ramon Llull (ESADE / La Salle)', siglas: 'URL', campus: 'Sant Cugat / Barcelona', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Privada', offset: 0.75, pack: 'privada_negocios', extra: ['arquitectura', 'informatica', 'biomedica_ing', 'teleco', 'ade_informatica'] },
  { universidad: 'Universitat Internacional de Catalunya', siglas: 'UIC', campus: 'Barcelona / Sant Cugat', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Privada', offset: -0.25, pack: 'privada_mixta' },
  { universidad: 'Universitat Abat Oliba CEU', siglas: 'UAO', campus: 'Bellesguard', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Privada', offset: -0.7, pack: 'privada_negocios', extra: ['psicologia', 'periodismo', 'educacion_primaria'] },
  { universidad: 'Universitat de Vic - UCC', siglas: 'UVic-UCC', campus: 'Vic / Manresa', ccaa: 'Cataluña', provincia: 'Barcelona', tipo: 'Privada', offset: -0.65, pack: 'privada_mixta' },

  // ANDALUCÍA (10)
  { universidad: 'Universidad de Sevilla', siglas: 'US', campus: 'Ramón y Cajal / Cartuja', ccaa: 'Andalucía', provincia: 'Sevilla', tipo: 'Pública', offset: 0.7, pack: 'generalista_grande', extra: ['aero', 'mecanica', 'electrica', 'electronica', 'arq_tecnica'] },
  { universidad: 'Universidad de Granada', siglas: 'UGR', campus: 'Cartuja / Fuentenueva', ccaa: 'Andalucía', provincia: 'Granada', tipo: 'Pública', offset: 0.55, pack: 'generalista_grande', extra: ['ia', 'arq_tecnica', 'derecho_filosofia', 'traduccion_rrii'] },
  { universidad: 'Universidad de Málaga', siglas: 'UMA', campus: 'Teatinos / El Ejido', ccaa: 'Andalucía', provincia: 'Málaga', tipo: 'Pública', offset: 0.25, pack: 'generalista_grande', extra: ['software', 'ciberseguridad', 'ia', 'arq_tecnica'] },
  { universidad: 'Universidad Pablo de Olavide', siglas: 'UPO', campus: 'Montequinto', ccaa: 'Andalucía', provincia: 'Sevilla', tipo: 'Pública', offset: 0.15, pack: 'generalista_media', extra: ['rrii', 'ade_rrii', 'derecho_rrii', 'biotecnologia', 'traduccion', 'traduccion_rrii'] },
  { universidad: 'Universidad de Córdoba', siglas: 'UCO', campus: 'Rabanales', ccaa: 'Andalucía', provincia: 'Córdoba', tipo: 'Pública', offset: -0.25, pack: 'generalista_media', extra: ['veterinaria', 'traduccion'] },
  { universidad: 'Universidad de Cádiz', siglas: 'UCA', campus: 'Cádiz / Puerto Real', ccaa: 'Andalucía', provincia: 'Cádiz', tipo: 'Pública', offset: -0.4, pack: 'generalista_media', extra: ['aero', 'marketing', 'publicidad', 'mkt_publicidad'] },
  { universidad: 'Universidad de Jaén', siglas: 'UJA', campus: 'Las Lagunillas', ccaa: 'Andalucía', provincia: 'Jaén', tipo: 'Pública', offset: -0.9, pack: 'generalista_media' },
  { universidad: 'Universidad de Almería', siglas: 'UAL', campus: 'La Cañada', ccaa: 'Andalucía', provincia: 'Almería', tipo: 'Pública', offset: -0.65, pack: 'generalista_media' },
  { universidad: 'Universidad de Huelva', siglas: 'UHU', campus: 'El Carmen', ccaa: 'Andalucía', provincia: 'Huelva', tipo: 'Pública', offset: -1.1, pack: 'generalista_media' },
  { universidad: 'Universidad Loyola Andalucía', siglas: 'LOYOLA', campus: 'Dos Hermanas / Córdoba', ccaa: 'Andalucía', provincia: 'Sevilla', tipo: 'Privada', offset: -0.35, pack: 'privada_negocios', extra: ['psicologia', 'criminologia', 'com_audiovisual', 'derecho_psicologia'] },

  // COMUNITAT VALENCIANA (8)
  { universidad: 'Universitat de València', siglas: 'UV', campus: 'Tarongers / Blasco Ibáñez', ccaa: 'Comunitat Valenciana', provincia: 'Valencia', tipo: 'Pública', offset: 0.9, pack: 'generalista_grande', extra: ['negocios_int', 'ade_datos'] },
  { universidad: 'Universitat Politècnica de València', siglas: 'UPV', campus: 'Vera', ccaa: 'Comunitat Valenciana', provincia: 'Valencia', tipo: 'Pública', offset: 1.15, pack: 'politecnica', extra: ['biotecnologia', 'bellas_artes', 'ade_turismo'] },
  { universidad: 'Universidad de Alicante', siglas: 'UA', campus: 'San Vicente del Raspeig', ccaa: 'Comunitat Valenciana', provincia: 'Alicante', tipo: 'Pública', offset: 0.15, pack: 'generalista_grande', extra: ['ia', 'robotica', 'arq_tecnica'] },
  { universidad: 'Universitat Jaume I', siglas: 'UJI', campus: 'Riu Sec', ccaa: 'Comunitat Valenciana', provincia: 'Castellón', tipo: 'Pública', offset: -0.3, pack: 'generalista_media', extra: ['publicidad', 'com_audiovisual', 'diseno_ind', 'traduccion', 'periodismo_com_aud'] },
  { universidad: 'Universidad Miguel Hernández de Elche', siglas: 'UMH', campus: 'Elche / Sant Joan', ccaa: 'Comunitat Valenciana', provincia: 'Alicante', tipo: 'Pública', offset: 0.05, pack: 'generalista_media', extra: ['farmacia', 'biotecnologia', 'bioquimica', 'periodismo_com_aud', 'ade_informatica'] },
  { universidad: 'Universidad CEU Cardenal Herrera', siglas: 'UCH CEU', campus: 'Alfara del Patriarca', ccaa: 'Comunitat Valenciana', provincia: 'Valencia', tipo: 'Privada', offset: -0.45, pack: 'privada_mixta', extra: ['veterinaria'] },
  { universidad: 'Universidad Católica de Valencia', siglas: 'UCV', campus: 'Valencia', ccaa: 'Comunitat Valenciana', provincia: 'Valencia', tipo: 'Privada', offset: -0.5, pack: 'privada_mixta', extra: ['veterinaria', 'biotecnologia'] },
  { universidad: 'Universidad Europea de Valencia', siglas: 'UEV', campus: 'Valencia', ccaa: 'Comunitat Valenciana', provincia: 'Valencia', tipo: 'Privada', offset: -0.65, pack: 'privada_mixta' },

  // CASTILLA Y LEÓN (6)
  { universidad: 'Universidad de Salamanca', siglas: 'USAL', campus: 'Miguel de Unamuno', ccaa: 'Castilla y León', provincia: 'Salamanca', tipo: 'Pública', offset: 0.05, pack: 'generalista_grande', extra: ['traduccion', 'traduccion_rrii'] },
  { universidad: 'Universidad de Valladolid', siglas: 'UVa', campus: 'Valladolid / Segovia', ccaa: 'Castilla y León', provincia: 'Valladolid', tipo: 'Pública', offset: -0.15, pack: 'generalista_grande', extra: ['arq_tecnica', 'mkt_publicidad'] },
  { universidad: 'Universidad de Burgos', siglas: 'UBU', campus: 'Hospital del Rey', ccaa: 'Castilla y León', provincia: 'Burgos', tipo: 'Pública', offset: -1.3, pack: 'generalista_media', extra: ['arq_tecnica', 'com_audiovisual'] },
  { universidad: 'Universidad de León', siglas: 'ULE', campus: 'Vegazana', ccaa: 'Castilla y León', provincia: 'León', tipo: 'Pública', offset: -0.95, pack: 'generalista_media', extra: ['veterinaria', 'aero', 'ciberseguridad'] },
  { universidad: 'Universidad Pontificia de Salamanca', siglas: 'UPSA', campus: 'Salamanca', ccaa: 'Castilla y León', provincia: 'Salamanca', tipo: 'Privada', offset: -0.8, pack: 'privada_mixta' },
  { universidad: 'Universidad Europea Miguel de Cervantes', siglas: 'UEMC', campus: 'Valladolid', ccaa: 'Castilla y León', provincia: 'Valladolid', tipo: 'Privada', offset: -1.0, pack: 'privada_mixta' },

  // GALICIA (3)
  { universidad: 'Universidade de Santiago de Compostela', siglas: 'USC', campus: 'Santiago / Lugo', ccaa: 'Galicia', provincia: 'A Coruña', tipo: 'Pública', offset: 0.35, pack: 'generalista_grande', extra: ['veterinaria', 'ia', 'robotica'] },
  { universidad: 'Universidade da Coruña', siglas: 'UDC', campus: 'Elviña / Ferrol', ccaa: 'Galicia', provincia: 'A Coruña', tipo: 'Pública', offset: 0.05, pack: 'generalista_media', extra: ['arquitectura', 'arq_tecnica', 'ia', 'datos', 'diseno_ind'] },
  { universidad: 'Universidade de Vigo', siglas: 'UVigo', campus: 'Lagoas-Marcosende / Ourense', ccaa: 'Galicia', provincia: 'Pontevedra', tipo: 'Pública', offset: -0.2, pack: 'generalista_media', extra: ['aero', 'biomedica_ing', 'publicidad', 'com_audiovisual', 'traduccion'] },

  // PAÍS VASCO (3)
  { universidad: 'Universidad del País Vasco', siglas: 'UPV/EHU', campus: 'Leioa / Sarriko / Donostia', ccaa: 'País Vasco', provincia: 'Bizkaia', tipo: 'Pública', offset: 0.4, pack: 'generalista_grande', extra: ['ia', 'mecanica', 'electronica', 'arq_tecnica'] },
  { universidad: 'Universidad de Deusto', siglas: 'DEUSTO', campus: 'Bilbao / San Sebastián', ccaa: 'País Vasco', provincia: 'Bizkaia', tipo: 'Privada', offset: 0.2, pack: 'privada_negocios', extra: ['medicina', 'psicologia', 'informatica', 'industrial', 'datos', 'ade_informatica', 'industrial_ade', 'derecho_psicologia'] },
  { universidad: 'Mondragon Unibertsitatea', siglas: 'MGEP', campus: 'Arrasate / Bilbao', ccaa: 'País Vasco', provincia: 'Gipuzkoa', tipo: 'Privada', offset: -0.3, pack: 'politecnica' },

  // ARAGÓN (2)
  { universidad: 'Universidad de Zaragoza', siglas: 'UNIZAR', campus: 'San Francisco / Paraíso', ccaa: 'Aragón', provincia: 'Zaragoza', tipo: 'Pública', offset: -0.1, pack: 'generalista_grande', extra: ['veterinaria'] },
  { universidad: 'Universidad San Jorge', siglas: 'USJ', campus: 'Villanueva de Gállego', ccaa: 'Aragón', provincia: 'Zaragoza', tipo: 'Privada', offset: -0.85, pack: 'privada_mixta' },

  // REGIÓN DE MURCIA (3)
  { universidad: 'Universidad de Murcia', siglas: 'UMU', campus: 'Espinardo / La Merced', ccaa: 'Región de Murcia', provincia: 'Murcia', tipo: 'Pública', offset: 0.2, pack: 'generalista_grande', extra: ['veterinaria', 'ia'] },
  { universidad: 'Universidad Politécnica de Cartagena', siglas: 'UPCT', campus: 'Muralla del Mar', ccaa: 'Región de Murcia', provincia: 'Murcia', tipo: 'Pública', offset: -0.75, pack: 'politecnica' },
  { universidad: 'Universidad Católica San Antonio de Murcia', siglas: 'UCAM', campus: 'Guadalupe', ccaa: 'Región de Murcia', provincia: 'Murcia', tipo: 'Privada', offset: -0.7, pack: 'privada_mixta' },

  // CANARIAS (2)
  { universidad: 'Universidad de La Laguna', siglas: 'ULL', campus: 'Guajara', ccaa: 'Canarias', provincia: 'Santa Cruz de Tenerife', tipo: 'Pública', offset: -0.35, pack: 'generalista_grande' },
  { universidad: 'Universidad de Las Palmas de Gran Canaria', siglas: 'ULPGC', campus: 'Tafira / San Cristóbal', ccaa: 'Canarias', provincia: 'Las Palmas', tipo: 'Pública', offset: -0.3, pack: 'generalista_media', extra: ['veterinaria', 'arquitectura', 'datos', 'traduccion', 'ade_turismo'] },

  // RESTO DE CCAA (9)
  { universidad: 'Universidad de Oviedo', siglas: 'UNIOVI', campus: 'Oviedo / Gijón', ccaa: 'Asturias', provincia: 'Asturias', tipo: 'Pública', offset: -0.15, pack: 'generalista_grande' },
  { universidad: 'Universidad de Cantabria', siglas: 'UC', campus: 'Santander', ccaa: 'Cantabria', provincia: 'Cantabria', tipo: 'Pública', offset: -0.5, pack: 'generalista_media', extra: ['arq_tecnica'] },
  { universidad: 'Universidad Europea del Atlántico', siglas: 'UNEATLANTICO', campus: 'Santander', ccaa: 'Cantabria', provincia: 'Cantabria', tipo: 'Privada', offset: -1.1, pack: 'privada_mixta' },
  { universidad: 'Universitat de les Illes Balears', siglas: 'UIB', campus: 'Palma', ccaa: 'Islas Baleares', provincia: 'Illes Balears', tipo: 'Pública', offset: -0.25, pack: 'generalista_media', extra: ['turismo', 'ade_turismo', 'mkt_turismo', 'arq_tecnica'] },
  { universidad: 'Universidad de Castilla-La Mancha', siglas: 'UCLM', campus: 'Ciudad Real / Albacete / Toledo', ccaa: 'Castilla-La Mancha', provincia: 'Ciudad Real', tipo: 'Pública', offset: -0.6, pack: 'generalista_media', extra: ['arquitectura', 'farmacia', 'biotecnologia', 'com_audiovisual'] },
  { universidad: 'Universidad de Extremadura', siglas: 'UNEX', campus: 'Badajoz / Cáceres', ccaa: 'Extremadura', provincia: 'Badajoz', tipo: 'Pública', offset: -1.0, pack: 'generalista_media', extra: ['veterinaria', 'arq_tecnica', 'biotecnologia'] },
  { universidad: 'Universidad Pública de Navarra', siglas: 'UPNA', campus: 'Arrosadia', ccaa: 'Navarra', provincia: 'Navarra', tipo: 'Pública', offset: -0.2, pack: 'generalista_media', extra: ['datos', 'biotecnologia', 'ade_informatica', 'industrial_ade', 'ade_economia'] },
  { universidad: 'Universidad de Navarra', siglas: 'UNAV', campus: 'Pamplona', ccaa: 'Navarra', provincia: 'Navarra', tipo: 'Privada', offset: 0.65, pack: 'privada_mixta', extra: ['economia', 'economia_finanzas', 'ade_rrii', 'biomedica_ing', 'datos', 'bioquimica', 'biologia', 'traduccion'] },
  { universidad: 'Universidad de La Rioja', siglas: 'UR', campus: 'Logroño', ccaa: 'La Rioja', provincia: 'La Rioja', tipo: 'Pública', offset: -1.1, pack: 'generalista_media' },
];

function seededRandom(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function clampCorte(val) {
  return Math.round(Math.min(13.72, Math.max(5.0, val)) * 100) / 100;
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

for (const u of UNIVERSIDADES) {
  const keys = Array.from(new Set([...(PACKS[u.pack] || []), ...(u.extra || [])]));
  for (const key of keys) {
    const p = PLANTILLAS[key];
    if (!p) continue;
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
      const d1 = (r2 - 0.42) * 0.35;
      const d2 = (r3 - 0.44) * 0.32;
      n2025 = clampCorte(n2026 - d1);
      n2024 = clampCorte(n2025 - d2);
    }

    const plazas = Math.max(
      25,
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

fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf8');

const uniSet = new Set(result.map((g) => g.universidad));
const ccaaSet = new Set(result.map((g) => g.comunidad_autonoma));
const doblesCount = result.filter((g) => g.es_doble_grado).length;
const pubCount = new Set(result.filter((g) => g.tipo_centro === 'Pública').map((g) => g.universidad)).size;
const privCount = new Set(result.filter((g) => g.tipo_centro === 'Privada').map((g) => g.universidad)).size;

console.log(`✅ Generado ${outputPath}`);
console.log(`   Total registros: ${result.length} (${result.length - doblesCount} grados simples + ${doblesCount} dobles grados)`);
console.log(`   Universidades: ${uniSet.size} (${pubCount} públicas + ${privCount} privadas)`);
console.log(`   CCAA: ${ccaaSet.size}`);
console.log(`   UAH (Alcalá): ${result.filter((g) => g.siglas === 'UAH').length} grados (${result.filter((g) => g.siglas === 'UAH' && g.es_doble_grado).length} dobles)`);
