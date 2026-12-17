/* ══ Núcleo de umh8709: lógica pura, sin DOM. Se prueba en Node (tests/nucleo_test.cjs).
   Todo lo que la app afirma con números sale de aquí, no de la IA. Los datos de los ejemplos son SIMULADOS y los modelos, simplificaciones
   docentes; la app lo dice en pantalla. ══ */

/* PRNG reproducible (mulberry32): misma semilla → mismos datos, mismos ensayos, mismos retos */
function prng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const redondea = (x, d = 2) => { const f = 10 ** d; return Math.round(x * f) / f; };

/* ── 1. Distribuciones: normal, t de Student y ji cuadrado (sin librerías; precisión ≈ 1e-12) ── */
const _LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1; let a = _LG[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += _LG[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function gammp(a, x) {                                   // gamma incompleta regularizada inferior P(a, x)
  if (x <= 0) return 0;
  const g = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 1000; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; } return sum * g; }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
  return 1 - g * h;
}
const erf = x => x < 0 ? -gammp(0.5, x * x) : gammp(0.5, x * x);
const normCdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
function normInv(p) {                                    // bisección sobre normCdf
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  let lo = -12, hi = 12; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (normCdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2;
}
function betacf(a, b, x) {
  const FP = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
  for (let m = 1; m <= 500; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2));
    d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  return h;
}
function betai(x, a, b) {                                // beta incompleta regularizada I_x(a, b)
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}
const tCdf = (t, df) => { const p = 0.5 * betai(df / (df + t * t), df / 2, 0.5); return t > 0 ? 1 - p : p; };
const pT2 = (t, df) => betai(df / (df + t * t), df / 2, 0.5);        // p-valor bilateral
function tInv(p, df) { let lo = -1e5, hi = 1e5; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (tCdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const tCrit = (df, nivel = 0.95) => tInv(1 - (1 - nivel) / 2, df);
const chi2Cdf = (x, df) => gammp(df / 2, x / 2);

/* ── 2. Estadística descriptiva (cuantiles como el tipo 7 de R, que es el valor por defecto de quantile()) ── */
const suma = a => a.reduce((x, y) => x + y, 0);
const media = a => a.length ? suma(a) / a.length : NaN;
const varianza = a => { const m = media(a); return a.length > 1 ? suma(a.map(x => (x - m) ** 2)) / (a.length - 1) : NaN; };
const dt = a => Math.sqrt(varianza(a));
function cuantil(a, p) { const b = a.slice().sort((x, y) => x - y), h = (b.length - 1) * p, i = Math.floor(h); return b[i] + (h - i) * ((i + 1 < b.length ? b[i + 1] : b[i]) - b[i]); }
const mediana = a => cuantil(a, 0.5);
const iqr = a => cuantil(a, 0.75) - cuantil(a, 0.25);
function resumen(a) {
  const m = media(a), s = dt(a), n = a.length;
  return {n, media: m, mediana: mediana(a), dt: s, q1: cuantil(a, 0.25), q3: cuantil(a, 0.75), iqr: iqr(a), min: Math.min(...a), max: Math.max(...a),
    sesgo: s > 0 ? suma(a.map(x => ((x - m) / s) ** 3)) * n / ((n - 1) * (n - 2)) : 0};
}
function normal(r) { let u = 0; while (u === 0) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }

/* ── 3. Calibración lineal, límites de detección y cuantificación, recuperación y dilución ── */
function regresion(x, y) {
  const n = x.length, mx = media(x), my = media(y); let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  const b = sxy / sxx, a = my - b * mx, sse = Math.max(0, syy - b * sxy), s = n > 2 ? Math.sqrt(sse / (n - 2)) : NaN;
  return {n, a, b, r2: syy ? 1 - sse / syy : 1, s, sb: s / Math.sqrt(sxx), sa: s * Math.sqrt(1 / n + mx * mx / sxx)};
}
const concDeSenal = (y, a, b) => (y - a) / b;
const lod = (s, b) => 3.3 * s / b;                       // ICH Q2: LOD = 3,3 σ / S
const loq = (s, b) => 10 * s / b;                        // ICH Q2: LOQ = 10 σ / S
const recuperacion = (enc, enc0, anadido) => (enc - enc0) / anadido * 100;
const nivelesCalib = (xmax, n = 6) => Array.from({length: n}, (_, i) => xmax * (i + 1) / n);
function simulaCalib(seed, {b = 100, a0 = 5, sd = 3, xmax = 10, n = 6, rep = 1} = {}) {
  const r = prng(seed), pts = [];
  nivelesCalib(xmax, n).forEach(x => { for (let k = 0; k < rep; k++) pts.push({x, y: a0 + b * x + sd * normal(r)}); });
  return {pts, reg: regresion(pts.map(p => p.x), pts.map(p => p.y))};
}

/* ── 4. Espectrofotometría UV-Vis: ley de Beer–Lambert, transmitancia, luz difusa y espectro (bandas gaussianas) ── */
const absorbancia = (eps, l, c) => eps * l * c;          // ε en L·mol⁻¹·cm⁻¹, l en cm, c en mol/L
const transmitancia = A => 100 * 10 ** (-A);            // %T
const absObservada = (A, difusa) => -Math.log10((10 ** (-A) + difusa) / (1 + difusa));   // la luz difusa (fracción) aplana la curva a A altas
const espectro = (lam, bandas) => bandas.reduce((s, b) => s + b.h * Math.exp(-0.5 * ((lam - b.l0) / b.w) ** 2), 0);

/* ── 5. Cromatografía: retención, selectividad, platos, resolución (y su ecuación maestra) y modelo de fuerza de la fase móvil ── */
const factorRetencion = (tR, t0) => (tR - t0) / t0;
const selectividad = (t1, t2, t0) => (t2 - t0) / (t1 - t0);
const platos = (tR, w) => 16 * (tR / w) ** 2;           // w: anchura en la base
const resolucion = (t1, t2, w1, w2) => 2 * (t2 - t1) / (w1 + w2);
const resolucionMaestra = (N, alfa, k) => Math.sqrt(N) / 4 * (alfa - 1) / alfa * k / (1 + k);
const kFase = (kw, S, phi) => kw * 10 ** (-S * phi);    // log k lineal con la fracción de disolvente orgánico φ (0–1)
function cromatograma({t0 = 1, kw1 = 12, S1 = 3, kw2 = 18, S2 = 3.3, phi = 0.5, N = 5000, c1 = 1, c2 = 1} = {}) {
  const peak = (kw, S, c) => { const k = kFase(kw, S, phi), tR = t0 * (1 + k), sg = tR / Math.sqrt(N), area = c * 100; return {k, tR, sigma: sg, w: 4 * sg, area, h: area / (sg * Math.sqrt(2 * Math.PI))}; };
  const p1 = peak(kw1, S1, c1), p2 = peak(kw2, S2, c2), alfa = p2.k / p1.k;
  return {picos: [p1, p2], alfa, Rs: resolucion(p1.tR, p2.tR, p1.w, p2.w), RsMaestra: resolucionMaestra(N, alfa, p2.k)};
}
const senalCromato = (t, picos) => picos.reduce((s, p) => s + p.h * Math.exp(-0.5 * ((t - p.tR) / p.sigma) ** 2), 0);

/* ── 6. Preparación de muestra: ionización (Henderson–Hasselbalch), reparto, extracción líquido–líquido, efecto matriz, adición patrón y patrón interno ── */
const fraccionNeutra = (pH, pKa, tipo) => tipo === 'acido' ? 1 / (1 + 10 ** (pH - pKa)) : 1 / (1 + 10 ** (pKa - pH));
const logD = (logP, pH, pKa, tipo) => logP + Math.log10(fraccionNeutra(pH, pKa, tipo));
const restoTrasExtraer = (D, r, n) => (1 / (1 + D * r)) ** n;     // r = V orgánico / V acuoso; fracción que queda en la fase acuosa
const efectoMatriz = (sMatriz, sDisolvente) => (sMatriz / sDisolvente - 1) * 100;   // % (negativo = supresión)
const adicionPatron = (a, b) => a / b;                              // y = a + b·x (x = concentración añadida): la muestra tiene a/b
const conPatronInterno = (aAnalito, aPI, cPI, rf) => aAnalito / aPI * cPI / rf;
function simulaAdicion(seed, {c0 = 4, b = 50, efecto = -30, sd = 1.5, niveles = [0, 2, 4, 6, 8]} = {}) {
  const r = prng(seed), bm = b * (1 + efecto / 100), pts = niveles.map(x => ({x, y: bm * (c0 + x) + sd * normal(r)})), reg = regresion(pts.map(p => p.x), pts.map(p => p.y));
  return {pts, reg, bm, cAdicion: reg.a / reg.b, cExterna: (bm * c0 - 0) / b};
}

/* ── 7. Reología (ley de la potencia / Herschel–Bulkley), sedimentación de Stokes y tamaño de partícula ── */
const tension = (g, K, n, t0 = 0) => t0 + K * g ** n;
const viscosidad = (g, K, n, t0 = 0) => tension(g, K, n, t0) / g;
const indiceN = (g1, t1, g2, t2) => Math.log(t2 / t1) / Math.log(g2 / g1);
const stokes = (dUm, dRho, etaPas) => (dUm * 1e-6) ** 2 * dRho * 9.81 / (18 * etaPas) * 1e6;   // µm/s
const spanTamano = (d10, d50, d90) => (d90 - d10) / d50;

/* ── 8. Trazas: unidades, contenido en el producto, incertidumbre y decisión de conformidad ── */
const contenidoProducto = (cSol, V, m) => cSol * V / (m * 1000);   // cSol en µg/L, V en mL, m en g → mg/kg (= µg/g = ppm)
const ppmDePorcentaje = p => p * 1e4;
const incertCombinada = us => Math.sqrt(us.reduce((s, u) => s + u * u, 0));
const incertExpandida = (uc, k = 2) => k * uc;
function conformidad(x, U, limite) { if (x + U <= limite) return 'conforme'; if (x - U > limite) return 'noconforme'; return 'dudosa'; }

/* ── 9. Control de calidad: puntuación z, precisión, sesgo y reglas de control de Shewhart/Westgard ── */
const zScore = (x, X, s) => (x - X) / s;
const claseZ = z => Math.abs(z) <= 2 ? 'sat' : Math.abs(z) < 3 ? 'dud' : 'insat';
const rsd = a => dt(a) / media(a) * 100;
const sesgo = (m, ref) => (m - ref) / ref * 100;
function reglasShewhart(v, mu, s) {
  const z = v.map(x => (x - mu) / s);
  return z.map((zi, i) => ({
    r13: Math.abs(zi) > 3,
    r22: i >= 1 && ((z[i] > 2 && z[i - 1] > 2) || (z[i] < -2 && z[i - 1] < -2)),
    r41: i >= 3 && z.slice(i - 3, i + 1).every(q => q > 1) || i >= 3 && z.slice(i - 3, i + 1).every(q => q < -1),
    r10: i >= 9 && (z.slice(i - 9, i + 1).every(q => q > 0) || z.slice(i - 9, i + 1).every(q => q < 0))
  }));
}
function simulaControl(seed, {n = 30, desde = 16, shift = 0, sdF = 1, mu = 100, s = 2} = {}) {
  const r = prng(seed); return Array.from({length: n}, (_, i) => mu + (i >= desde ? shift * s : 0) + s * sdF * normal(r));
}

/* ── 11. Puntuación de los retos ──
   V/F: +1 acierto, −1 error, 0 sin responder. Opción múltiple con n opciones: +1, −1/(n−1), 0 (como los exámenes de opción múltiple con penalización).
   Emparejar: +1 / 0. «num» (respuesta numérica con tolerancia): +1 / 0. «pos»: +1 / 0. */
const nOpc = item => Array.isArray(item.opc) ? item.opc.length : item.opc && item.opc.es ? item.opc.es.length : 0;
function numOk(item, resp) {
  const v = typeof resp === 'number' ? resp : parseFloat(String(resp).replace(',', '.'));
  if (!isFinite(v)) return false;
  const tol = item.tolAbs !== undefined ? item.tolAbs : Math.abs(item.ok) * (item.tolRel !== undefined ? item.tolRel : 0.05);
  return Math.abs(v - item.ok) <= tol + 1e-9;
}
function puntuaItem(item, resp) {
  if (resp === null || resp === undefined || resp === '') return 0;
  if (item.tipo === 'vf') return resp === item.ok ? 1 : -1;
  if (item.tipo === 'om') return resp === item.ok ? 1 : -1 / (nOpc(item) - 1);
  if (item.tipo === 'emp') { const tot = item.pares.length, bien = item.pares.filter((p, i) => resp[i] === i).length; return bien === tot ? 1 : 0; }
  if (item.tipo === 'comp' || item.tipo === 'pos') return resp === item.ok ? 1 : 0;
  if (item.tipo === 'num') return numOk(item, resp) ? 1 : 0;
  return 0;
}
const esCorrecta = (item, resp) => puntuaItem(item, resp) === 1;

/* ── 12. Modelo de dominio por tema: BKT simplificado con olvido ──
   p = probabilidad de dominio. Acierto/fallo actualizan con deslizamiento (S) y adivinanza (G) del tipo de ítem; luego aprendizaje (T).
   Olvido: con el paso de los días p decae hacia el valor inicial (semivida de 14 días). */
const BKT = {p0: 0.2, T: 0.15, S: 0.1, semivida: 14};
const adivina = item => item.tipo === 'vf' ? 0.5 : item.tipo === 'om' ? 1 / nOpc(item) : item.tipo === 'pos' ? 1 / 8 : item.tipo === 'num' ? 0.02 : 0.1;
function bkt(p, ok, G) {
  const S = BKT.S, post = ok ? p * (1 - S) / (p * (1 - S) + (1 - p) * G) : p * S / (p * S + (1 - p) * (1 - G));
  return clamp(post + (1 - post) * BKT.T, 0.01, 0.99);
}
function conOlvido(p, dias) { if (!(dias > 0)) return p; const f = 0.5 ** (dias / BKT.semivida); return BKT.p0 + (p - BKT.p0) * f; }
/* dominio actual de cada tema a partir del historial de respuestas [{tema, ok, G, ts}] (ordenado por ts) */
function dominios(hist, temas, ahora = Date.now()) {
  const d = {}; temas.forEach(t => d[t] = {p: BKT.p0, n: 0, ultimo: 0});
  for (const h of hist) { const x = d[h.tema]; if (!x) continue; if (x.ultimo) x.p = conOlvido(x.p, (h.ts - x.ultimo) / 864e5); x.p = bkt(x.p, h.ok, h.G); x.n++; x.ultimo = h.ts; }
  for (const k in d) if (d[k].ultimo) d[k].p = conOlvido(d[k].p, (ahora - d[k].ultimo) / 864e5);
  return d;
}
/* siguiente misión: la del tema con menos dominio entre las no completadas; si todas están hechas, la de dominio más bajo (repaso espaciado).
   Devuelve el motivo para enseñárselo al estudiante. */
function siguienteMision(misiones, dom, hechas) {
  const pend = misiones.filter(m => !hechas.includes(m.id)), base = pend.length ? pend : misiones;
  const conP = base.map(m => ({m, p: Math.min(...m.temas.map(t => dom[t] ? dom[t].p : BKT.p0))})).sort((a, b) => a.p - b.p || misiones.indexOf(a.m) - misiones.indexOf(b.m));
  if (!conP.length) return null;
  return {id: conP[0].m.id, p: conP[0].p, motivo: pend.length ? 'pendiente_menor_dominio' : 'repaso_menor_dominio'};
}
/* reparto Leitner para el entrenador: caja 1..5, intervalos en días */
const LEITNER = [0, 1, 2, 4, 8, 16];
function cajaNueva(caja, ok) { return ok ? Math.min(5, (caja || 1) + 1) : 1; }
function tocaRepasar(c, ahora = Date.now()) { return !c || (ahora - c.ts) / 864e5 >= LEITNER[c.caja]; }

/* ── 13. Tutor: filtro de chivatazos. Se eliminan las frases que contengan la respuesta (término o cifra) ── */
const _n = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function filtraChivatazo(texto, prohibidos = [], numeros = []) {
  const frases = String(texto || '').split(/(?<=[.!?¿¡\n])\s+/);
  let quitadas = 0;
  const ok = frases.filter(f => {
    const nf = _n(f);
    const malT = prohibidos.some(p => p && _n(p).length > 2 && nf.includes(_n(p)));
    const malN = numeros.some(x => { const v = Number(x); if (!isFinite(v) || v === 0) return false; return (f.match(/\d+(?:[.,]\d+)?/g) || []).some(m => Math.abs(parseFloat(m.replace(',', '.')) - v) / Math.abs(v) < 0.02); });
    const malO = /\b(opci[oó]n|option|op[cç][aã]o)\s*[a-e1-5]\b|\b(la|the|a)\s+respuesta\s+(correcta\s+)?es\b|\bthe\s+(correct\s+)?answer\s+is\b|\ba\s+resposta\s+(correta\s+)?[eé]\b/i.test(f);
    if (malT || malN || malO) { quitadas++; return false; } return true;
  });
  return {texto: ok.join(' ').trim(), quitadas};
}

/* ── 14. Ganancia de aprendizaje normalizada (Hake): g = (post − pre) / (máx − pre) ── */
function gananciaNorm(pre, post, max) { if (max - pre <= 0) return null; return redondea((post - pre) / (max - pre), 2); }

if (typeof module !== 'undefined') module.exports = {prng, clamp, redondea, lgamma, gammp, erf, normCdf, normInv, betai, tCdf, pT2, tInv, tCrit, chi2Cdf, suma, media, varianza, dt, cuantil, mediana, iqr, resumen, normal,
  regresion, concDeSenal, lod, loq, recuperacion, nivelesCalib, simulaCalib, absorbancia, transmitancia, absObservada, espectro, factorRetencion, selectividad, platos, resolucion, resolucionMaestra, kFase, cromatograma, senalCromato,
  fraccionNeutra, logD, restoTrasExtraer, efectoMatriz, adicionPatron, conPatronInterno, simulaAdicion, tension, viscosidad, indiceN, stokes, spanTamano, contenidoProducto, ppmDePorcentaje, incertCombinada, incertExpandida, conformidad,
  zScore, claseZ, rsd, sesgo, reglasShewhart, simulaControl,
  nOpc, numOk, puntuaItem, esCorrecta, BKT, adivina, bkt, conOlvido, dominios, siguienteMision, LEITNER, cajaNueva, tocaRepasar, filtraChivatazo, gananciaNorm};
