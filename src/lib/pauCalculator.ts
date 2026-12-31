import { REGLAS_POR_COMUNIDAD } from '../data/catalogs';
import type {
  EstadoAcceso,
  Grado,
  NotasUsuario,
  PonderacionAplicada,
  ResultadoGrado,
  ResumenPau,
} from '../types/pau';

const MAT_II = 'Matemáticas II';
const MAT_CCSS = 'Matemáticas CC. SS. II';

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function calcularResumenPau(notas: NotasUsuario): ResumenPau {
  const hasBach = notas.bachillerato1 !== null && notas.bachillerato2 !== null;
  const mediaBachillerato = hasBach
    ? round3(((notas.bachillerato1 as number) + (notas.bachillerato2 as number)) / 2)
    : null;

  const obligatorias = [
    notas.lengua,
    notas.historia,
    notas.lenguaExtranjera,
    notas.modalidad,
  ];
  const hasOblig = obligatorias.every((n) => n !== null);
  const notaFaseObligatoria = hasOblig
    ? round3(
        obligatorias.reduce<number>((acc, val) => acc + (val as number), 0) / 4,
      )
    : null;

  const superaFaseObligatoria =
    notaFaseObligatoria !== null && notaFaseObligatoria >= 4.0;

  const cau =
    mediaBachillerato !== null && notaFaseObligatoria !== null
      ? round3(0.6 * mediaBachillerato + 0.4 * notaFaseObligatoria)
      : null;

  const superaCau = cau !== null && cau >= 5.0;

  // Cálculo general sobre 14 desde el inicio usando las 2 mejores materias aprobadas (≥ 5)
  // con coeficiente de referencia 0,2 y respetando la exclusión autonómica de Matemáticas.
  const regla = REGLAS_POR_COMUNIDAD[notas.comunidadExamen];
  const evitarMatSimultaneas = regla?.evitarMatematicasSimultaneas ?? true;
  const mejorBase = new Map<string, Candidata>();

  const considerBase = (
    asignatura: string,
    nota: number | null,
    origen: 'optativa' | 'modalidad',
  ) => {
    if (!asignatura || nota === null || nota < 5) return;
    const aporte = round3(nota * 0.2);
    const prev = mejorBase.get(asignatura);
    if (!prev || aporte > prev.aporte) {
      mejorBase.set(asignatura, {
        asignatura,
        nota,
        coeficiente: 0.2,
        aporte,
        origen,
      });
    }
  };

  for (const opt of notas.optativas) {
    considerBase(opt.asignatura, opt.nota, 'optativa');
  }
  if (notas.incluirModalidadEnAdmision) {
    considerBase(notas.modalidadNombre, notas.modalidad, 'modalidad');
  }

  let baseList = Array.from(mejorBase.values()).sort((a, b) => b.aporte - a.aporte);
  if (evitarMatSimultaneas) {
    const matII = baseList.find((c) => c.asignatura === MAT_II);
    const matCCSS = baseList.find((c) => c.asignatura === MAT_CCSS);
    if (matII && matCCSS) {
      const descartada = matII.aporte >= matCCSS.aporte ? matCCSS : matII;
      baseList = baseList.filter((c) => c.asignatura !== descartada.asignatura);
    }
  }

  const top2Base = baseList.slice(0, 2);
  const sumaAdmisionBase = round3(top2Base.reduce((acc, c) => acc + c.aporte, 0));
  const notaAdmision14 =
    cau !== null ? round3(Math.min(14, cau + sumaAdmisionBase)) : null;

  return {
    mediaBachillerato,
    notaFaseObligatoria,
    cau,
    notaAdmision14,
    sumaAdmisionBase,
    ponderacionesBase: top2Base.map((c) => ({
      asignatura: c.asignatura,
      nota: c.nota,
      coeficiente: c.coeficiente,
      aporte: c.aporte,
      origen: c.origen,
    })),
    superaFaseObligatoria,
    superaCau,
    completo: hasBach && hasOblig,
  };
}

interface Candidata {
  asignatura: string;
  nota: number;
  coeficiente: number;
  aporte: number;
  origen: 'optativa' | 'modalidad';
}

export function calcularPonderacionesGrado(
  grado: Grado,
  notas: NotasUsuario,
): {
  aplicadas: PonderacionAplicada[];
  suma: number;
  reglaAplicada: string | null;
} {
  const regla = REGLAS_POR_COMUNIDAD[notas.comunidadExamen];
  const evitarMatSimultaneas = regla?.evitarMatematicasSimultaneas ?? true;

  // Reunir candidatas aprobadas (>= 5) que ponderen en este grado y universidad.
  // Si el usuario repite la misma asignatura, nos quedamos con la mayor nota.
  const mejorPorAsignatura = new Map<string, Candidata>();

  const consider = (
    asignatura: string,
    nota: number | null,
    origen: 'optativa' | 'modalidad',
  ) => {
    if (!asignatura || nota === null || nota < 5) return;
    const coef = grado.ponderaciones[asignatura];
    if (!coef || coef <= 0) return;
    const aporte = round3(nota * coef);
    const prev = mejorPorAsignatura.get(asignatura);
    if (!prev || aporte > prev.aporte) {
      mejorPorAsignatura.set(asignatura, {
        asignatura,
        nota,
        coeficiente: coef,
        aporte,
        origen,
      });
    }
  };

  for (const opt of notas.optativas) {
    consider(opt.asignatura, opt.nota, 'optativa');
  }

  if (notas.incluirModalidadEnAdmision) {
    consider(notas.modalidadNombre, notas.modalidad, 'modalidad');
  }

  let candidatas = Array.from(mejorPorAsignatura.values()).sort(
    (a, b) => b.aporte - a.aporte || b.coeficiente - a.coeficiente,
  );

  let reglaAplicada: string | null = null;

  // Regla autonómica: evitar que Matemáticas II y Matemáticas CC. SS. II ponderen a la vez
  if (evitarMatSimultaneas) {
    const matII = candidatas.find((c) => c.asignatura === MAT_II);
    const matCCSS = candidatas.find((c) => c.asignatura === MAT_CCSS);
    if (matII && matCCSS) {
      const descartada = matII.aporte >= matCCSS.aporte ? matCCSS : matII;
      const conservada = matII.aporte >= matCCSS.aporte ? matII : matCCSS;
      candidatas = candidatas.filter((c) => c.asignatura !== descartada.asignatura);
      reglaAplicada = `Regla ${notas.comunidadExamen}: solo pondera ${conservada.asignatura} (incompatible con ${descartada.asignatura}).`;
    }
  }

  const top2 = candidatas.slice(0, 2);
  const suma = round3(top2.reduce((acc, c) => acc + c.aporte, 0));

  return {
    aplicadas: top2.map((c) => ({
      asignatura: c.asignatura,
      nota: c.nota,
      coeficiente: c.coeficiente,
      aporte: c.aporte,
      origen: c.origen,
    })),
    suma,
    reglaAplicada,
  };
}

export function clasificarEstado(
  diferencia: number | null,
  resumen: ResumenPau,
): EstadoAcceso {
  if (!resumen.completo || !resumen.superaFaseObligatoria || !resumen.superaCau) {
    return 'no_superado';
  }
  if (diferencia === null) return 'no_superado';
  if (diferencia >= 0.3) return 'margen';
  if (diferencia >= -0.2) return 'limite';
  return 'insuficiente';
}

export function evaluarGrado(
  grado: Grado,
  notas: NotasUsuario,
  resumen: ResumenPau,
  relevanciaBusqueda = 0,
  motivoCoincidencia: string | null = null,
): ResultadoGrado {
  const ordenadas = [...grado.notas_corte].sort((a, b) => a.anio - b.anio);
  const ultima = ordenadas[ordenadas.length - 1] ?? { anio: 2026, nota: 5 };
  const anterior = ordenadas.length >= 2 ? ordenadas[ordenadas.length - 2] : null;
  const variacion = anterior ? round3(ultima.nota - anterior.nota) : null;

  const { aplicadas, suma, reglaAplicada } = calcularPonderacionesGrado(grado, notas);

  const notaAdmision =
    resumen.cau !== null ? round3(Math.min(14, resumen.cau + suma)) : null;

  const diferencia =
    notaAdmision !== null ? round3(notaAdmision - ultima.nota) : null;

  const estado = clasificarEstado(diferencia, resumen);

  return {
    grado,
    ultimaNotaCorte: ultima.nota,
    ultimoAnio: ultima.anio,
    notaCorteAnterior: anterior?.nota ?? null,
    anioAnterior: anterior?.anio ?? null,
    variacion,
    notaAdmision,
    cau: resumen.cau,
    ponderacionesAplicadas: aplicadas,
    diferencia,
    estado,
    reglaAplicada,
    relevanciaBusqueda,
    motivoCoincidencia,
  };
}

export interface CaminoInverso {
  titulo: string;
  detalle: string;
  viabilidad: 'factible' | 'exigente' | 'no_alcanzable';
}

export interface SimulacionInversa {
  brecha: number;
  caminos: CaminoInverso[];
}

export function calcularSimulacionInversa(
  resultado: ResultadoGrado,
  notas: NotasUsuario,
  resumen: ResumenPau,
): SimulacionInversa {
  const corte = resultado.ultimaNotaCorte;
  const actual = resultado.notaAdmision ?? 0;
  const brecha = round3(Math.max(0, corte - actual));
  const caminos: CaminoInverso[] = [];

  if (brecha <= 0 && resumen.superaCau && resumen.superaFaseObligatoria) {
    return { brecha: 0, caminos };
  }

  // Camino 1: Subir en la Fase Obligatoria (cada +1,00 de media suma +0,400 al CAU)
  const subidaOblig = brecha / 0.4;
  const mediaObligActual = resumen.notaFaseObligatoria ?? 0;
  const mediaObligNecesaria = mediaObligActual + subidaOblig;
  caminos.push({
    titulo: 'Fase Obligatoria',
    detalle:
      mediaObligNecesaria <= 10
        ? `Necesitas subir +${subidaOblig.toFixed(2).replace('.', ',')} puntos de media en los 4 exámenes obligatorios (pasar de ${mediaObligActual.toFixed(2).replace('.', ',')} a ${mediaObligNecesaria.toFixed(2).replace('.', ',')}).`
        : `Aunque sacaras 10,00 en los 4 obligatorios, solo ganarías +${((10 - mediaObligActual) * 0.4).toFixed(2).replace('.', ',')} puntos; combina esta mejora con optativas.`,
    viabilidad:
      mediaObligNecesaria <= 9.2
        ? 'factible'
        : mediaObligNecesaria <= 10
          ? 'exigente'
          : 'no_alcanzable',
  });

  // Camino 2: Subir en optativas (0,2 o 0,1)
  const aplicadas = resultado.ponderacionesAplicadas;
  const mejorCoef = aplicadas[0]?.coeficiente ?? 0.2;
  const subirUnaOptativa = brecha / mejorCoef;

  if (aplicadas.length >= 2) {
    const [p1, p2] = aplicadas;
    const margenMaxP1 = (10 - p1.nota) * p1.coeficiente;
    const margenMaxP2 = (10 - p2.nota) * p2.coeficiente;
    const margenTotalOpt = margenMaxP1 + margenMaxP2;

    if (margenMaxP1 >= brecha) {
      caminos.push({
        titulo: `Mejorar ${p1.asignatura} (×${String(p1.coeficiente).replace('.', ',')})`,
        detalle: `Con subir +${(brecha / p1.coeficiente).toFixed(2).replace('.', ',')} puntos (hasta ${(p1.nota + brecha / p1.coeficiente).toFixed(2).replace('.', ',')}) alcanzarías la nota de corte.`,
        viabilidad: p1.nota + brecha / p1.coeficiente <= 9.5 ? 'factible' : 'exigente',
      });
    } else if (margenTotalOpt >= brecha) {
      const faltaTrasP1 = brecha - margenMaxP1;
      caminos.push({
        titulo: 'Combinar tus 2 optativas',
        detalle: `Llevando ${p1.asignatura} a 10,00 y subiendo ${p2.asignatura} a ${(p2.nota + faltaTrasP1 / p2.coeficiente).toFixed(2).replace('.', ',')} cubrirías los ${brecha.toFixed(2).replace('.', ',')} puntos restantes.`,
        viabilidad: 'exigente',
      });
    } else {
      caminos.push({
        titulo: 'Optativas actuales al máximo',
        detalle: `Llevando tus dos optativas actuales a 10,00 ganarías +${margenTotalOpt.toFixed(2).replace('.', ',')} puntos (te faltarían ${(brecha - margenTotalOpt).toFixed(2).replace('.', ',')} puntos extra en obligatorias o Bachillerato).`,
        viabilidad: 'no_alcanzable',
      });
    }
  } else {
    const pond02 = Object.entries(resultado.grado.ponderaciones)
      .filter(([, c]) => c === 0.2)
      .map(([a]) => a);
    const sug = pond02.slice(0, 2).join(' o ');
    const notaNecesariaNueva = Math.max(5, brecha / 0.2);
    caminos.push({
      titulo: 'Añadir una optativa de 0,2',
      detalle: pond02.length
        ? `Presentarte a ${sug} (×0,2) te permitiría cubrir la brecha sacando al menos un ${Math.min(10, notaNecesariaNueva).toFixed(2).replace('.', ',')}.`
        : `Añade otra asignatura ponderable de 0,2 para sumar +${(subirUnaOptativa * 0.2).toFixed(2).replace('.', ',')} puntos.`,
      viabilidad: notaNecesariaNueva <= 10 ? 'factible' : 'no_alcanzable',
    });
  }

  // Camino 3: Media de Bachillerato (relevante sobre todo en Modo Estimación)
  if (notas.modo === 'estimacion' && resumen.mediaBachillerato !== null) {
    const subidaBach = brecha / 0.6;
    const bachNecesario = resumen.mediaBachillerato + subidaBach;
    caminos.push({
      titulo: 'Media de Bachillerato (60%)',
      detalle:
        bachNecesario <= 10
          ? `Necesitarías subir tu media de Bachillerato +${subidaBach.toFixed(2).replace('.', ',')} puntos (hasta ${bachNecesario.toFixed(2).replace('.', ',')}).`
          : `Solo con Bachillerato no basta (te daría hasta +${((10 - resumen.mediaBachillerato) * 0.6).toFixed(2).replace('.', ',')} puntos). Combínalo con Fase Obligatoria y optativas.`,
      viabilidad:
        bachNecesario <= 9.2
          ? 'factible'
          : bachNecesario <= 10
            ? 'exigente'
            : 'no_alcanzable',
    });
  }

  return { brecha, caminos };
}
