/** Decide si lo que anotó `medidor.js` está bien. Devuelve los fallos de un registro; vacío si no hay. */

const NADA = 0.02;
/** Cambio de opacidad que ya se nota si va en sentido contrario. */
const NOTA = 0.05;
const PIXEL = 1;
/** Viaje de cada pantalla, como en transiciones.css. Una animación cortada recorre menos, y no por eso salta. */
const viaje = (sentido) => (sentido === 'adelante' || sentido === 'atras' ? 48 : 24);
/** Lo máximo que puede avanzar una pieza en un cuadro normal, y por milisegundo si el cuadro se alargó. */
const SALTO = 0.6;
const SALTO_MS = 0.03;
/** Opacidad que la pantalla que sale puede conservar cuando la otra ya se ve igual o más. */
const SUPERPUESTAS = 0.3;
const VACIO_MS = 60;
const DURACION = [200, 280];

const permitido = (dt) => Math.max(SALTO, dt * SALTO_MS);

/** Una serie de valores solo puede acercarse a su final y sin saltos. */
function recorrido(nombre, puntos, margen, total) {
  const fallos = [];
  const fin = puntos.at(-1)?.n;
  for (let i = 1; i < puntos.length; i++) {
    const [a, b] = [puntos[i - 1], puntos[i]];
    if (Math.abs(b.n - fin) > Math.abs(a.n - fin) + margen) fallos.push(`${nombre} retrocede`);
    if (Math.abs(b.n - a.n) > permitido(b.t - a.t) * total + margen) fallos.push(`${nombre} salta`);
  }
  return fallos;
}

function capa(nombre, parte, puntos, minimo) {
  const fallos = [];
  let extremo = puntos[0].v;
  puntos.forEach((p, i) => {
    if (parte === 'old') {
      if (p.v > extremo + NOTA) fallos.push(`${nombre}: lo que ya se había ido reaparece`);
      extremo = Math.min(extremo, p.v);
    } else {
      if (p.v < extremo - NOTA) fallos.push(`${nombre}: lo que entra se apaga`);
      extremo = Math.max(extremo, p.v);
    }
    const previo = puntos[i - 1];
    if (previo && Math.abs(p.v - previo.v) > permitido(p.t - previo.t)) fallos.push(`${nombre}: salto de opacidad`);
  });
  // Lo que no se ve puede estar en cualquier sitio.
  const visibles = puntos.filter((p) => p.v > NADA);
  for (const eje of ['x', 'y']) {
    const valores = visibles.map((p) => p[eje]);
    const total = Math.max(...valores) - Math.min(...valores);
    if (total > PIXEL) fallos.push(...recorrido(`${nombre}: posición`, visibles.map((p) => ({ t: p.t, n: p[eje] })), PIXEL, Math.max(total, minimo)));
  }
  return fallos;
}

function pantalla(reg) {
  const fallos = [];
  const { cuadros, despues, cortada, sentido } = reg;
  if (!cuadros.length) return cortada ? [] : ['no se midió ningún cuadro'];
  for (const nombre of new Set(cuadros.flatMap((c) => Object.keys(c.capas)))) {
    for (const parte of ['old', 'new']) {
      const puntos = cuadros.filter((c) => c.capas[nombre]?.[parte]).map((c) => ({ t: c.t, ...c.capas[nombre][parte] }));
      if (!puntos.length) continue;
      const ultimo = puntos.at(-1);
      // Una barra que sale no tiene capa nueva: su grupo entero se va.
      fallos.push(...capa(nombre, parte, puntos, viaje(sentido)));
      if (cortada) continue;
      if (parte === 'old' && ultimo.v > NADA) fallos.push(`${nombre}: el último cuadro aún muestra lo que salía`);
      if (parte === 'new' && ultimo.v < 1 - NADA) fallos.push(`${nombre}: el último cuadro no está completo`);
      const real = despues[0]?.[nombre];
      if (parte === 'new' && real && (Math.abs(real.x - ultimo.x) > PIXEL || Math.abs(real.y - ultimo.y) > PIXEL || real.v < 1 - NADA)) {
        fallos.push(`${nombre}: salta al retirar la capa`);
      }
    }
  }
  for (const { capas } of cuadros) {
    if (capas.root?.old && capas.root.new && capas.root.old.v + capas.root.new.v < 0.95) fallos.push('el fondo se pierde');
    const { old: sale, new: entra } = capas.pagina ?? {};
    if (!sale || !entra) continue;
    if (sentido === 'quieto' && sale.v + entra.v < 0.95) fallos.push('pagina: parpadea al fundir');
    if (sentido !== 'quieto' && entra.v >= sale.v && sale.v > SUPERPUESTAS) fallos.push('pagina: textos superpuestos');
  }
  if (cortada) return fallos;
  // Los tiempos solo se pueden medir con cuadros seguidos.
  const pasos = cuadros.slice(1).map((c, i) => c.t - cuadros[i].t);
  if (Math.max(...pasos) > 20) return fallos;
  const duracion = cuadros.at(-1).t - cuadros[0].t;
  if (duracion < DURACION[0] - 20 || duracion > DURACION[1] + 40) fallos.push(`dura ${Math.round(duracion)} ms`);
  const vacios = cuadros.filter(({ capas: { pagina: p } }) => p?.old && p.new && Math.max(p.old.v, p.new.v) < 0.25);
  if (vacios.length > 1 && vacios.at(-1).t - vacios[0].t > VACIO_MS) fallos.push('pagina: se queda vacía');
  return fallos;
}

function hoja({ cuadros, alQuitar: q, despues }) {
  const fallos = [];
  // Abierta está en 0. Si se cierra a mitad de su entrada, cuenta el viaje entero que iba a hacer, no el trozo que se vio.
  const total = Math.max(...[...cuadros, q].map((c) => Math.abs(c.y)));
  for (const abierto of [true, false]) {
    const fase = [...cuadros.filter((c) => c.abierto === abierto), ...(abierto ? [] : [q])];
    for (const [clave, margen] of [['v', NOTA], ['velo', NOTA], ['solido', NOTA], ['y', PIXEL]]) {
      const puntos = fase.filter((c) => c[clave] !== undefined).map((c) => ({ t: c.t, n: c[clave] }));
      fallos.push(...recorrido(`hoja: ${clave}`, puntos, margen, clave === 'y' ? total : 1));
    }
  }
  const lista = cuadros.find((c) => c.quieto);
  if (lista && (lista.v < 1 - NADA || lista.velo < 1 - NADA || Math.abs(lista.y) > PIXEL || lista.solido < 1 - NADA)) fallos.push('hoja: se da por abierta antes de estarlo');
  if (q.v > NADA && q.arriba < q.alto - PIXEL) fallos.push('hoja: se quita cuando aún se ve');
  if (q.velo > NADA) fallos.push('velo: se quita cuando aún se ve');
  if (q.solido > NADA) fallos.push('vidrio de detrás: no ha vuelto al quitar la hoja');
  if (despues.some(Boolean)) fallos.push('hoja: reaparece');
  return fallos;
}

function desplegable({ cuadros, despues, fin, cortada }) {
  const alturas = cuadros.map((c) => c.h);
  const total = Math.max(...alturas, fin ?? 0) - Math.min(...alturas, fin ?? Infinity);
  const puntos = cuadros.map((c) => ({ t: c.t, n: c.h }));
  // Dos toques en el mismo cuadro: no llegó a moverse.
  if (!puntos.length) return [];
  // Si se cortó, cuenta el recorrido entero que iba a hacer, no el trozo que se vio.
  if (cortada) return recorrido('desplegable', puntos, PIXEL, Math.max(total, ...cuadros.map((c) => c.meta)));
  const fallos = recorrido('desplegable', [...puntos, { t: puntos.at(-1).t + 17, n: fin }], PIXEL, total);
  if (despues.some((h) => Math.abs(h - fin) > PIXEL)) fallos.push('desplegable: salta al terminar');
  return fallos;
}

function pieza({ selector, cuadros }) {
  const xs = cuadros.map((c) => c.x);
  return [
    ...recorrido(`${selector}: posición`, cuadros.map((c) => ({ t: c.t, n: c.x })), PIXEL, Math.max(...xs) - Math.min(...xs)),
    ...recorrido(`${selector}: opacidad`, cuadros.map((c) => ({ t: c.t, n: c.v })), NOTA, 1),
  ];
}

const JUECES = { pantalla, hoja, desplegable, pieza };
export const juzgar = (reg) => [...new Set(JUECES[reg.tipo](reg))];
