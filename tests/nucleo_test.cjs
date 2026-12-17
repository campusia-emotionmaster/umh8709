/* Pruebas de la lógica pura de umh8709:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas publicadas (ICH Q2: LOD = 3,3σ/S y LOQ = 10σ/S; Beer–Lambert; ecuación maestra de la resolución; Henderson–Hasselbalch; ley de la potencia; Stokes; reglas de Shewhart/Westgard). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;

/* distribuciones y estadística descriptiva */
ok(cerca(N.normCdf(1.96), 0.9750021048517795, 1e-10) && cerca(N.normCdf(0), 0.5, 1e-12), 'normal: Φ(1,96) y Φ(0)');
ok(cerca(N.normInv(0.975), 1.959963984540054, 1e-9), 'normal: qnorm(0,975)');
const x7 = [3, 5, 7, 9, 11];
ok(cerca(N.media(x7), 7, 1e-12) && cerca(N.dt(x7), Math.sqrt(10), 1e-12) && N.mediana(x7) === 7, 'media, DE y mediana');

/* 3 · calibración, LOD/LOQ, recuperación */
const g0 = N.regresion([1, 2, 3, 4, 5], [3.1, 4.9, 7.2, 8.8, 11.1]);
ok(cerca(g0.b, 1.99, 1e-9) && cerca(g0.a, 1.05, 1e-9) && g0.r2 > 0.99, 'regresión lineal: pendiente 1,99 y ordenada 1,05 (a mano)');
const gp = N.regresion([0, 1, 2, 3], [1, 3, 5, 7]);
ok(cerca(gp.b, 2, 1e-12) && cerca(gp.a, 1, 1e-12) && cerca(gp.r2, 1, 1e-12) && cerca(gp.s, 0, 1e-12), 'recta perfecta: R² = 1 y σ = 0');
ok(cerca(N.concDeSenal(250, 10, 80), 3, 1e-12), 'concentración inversa: (250 − 10) / 80 = 3');
ok(cerca(N.lod(6, 50), 0.396, 1e-12) && cerca(N.loq(6, 50), 1.2, 1e-12) && cerca(N.loq(6, 50) / N.lod(6, 50), 10 / 3.3, 1e-12), 'LOD = 3,3σ/S y LOQ = 10σ/S');
ok(cerca(N.recuperacion(549, 500, 50), 98, 1e-9), 'recuperación = (hallado − base) / añadido');
const C1 = N.simulaCalib(5, {b: 100, a0: 5, sd: 3, xmax: 10, n: 6}), C2 = N.simulaCalib(5, {b: 100, a0: 5, sd: 3, xmax: 10, n: 6});
ok(JSON.stringify(C1) === JSON.stringify(C2) && C1.pts.length === 6 && cerca(C1.reg.b, 100, 5), 'calibración simulada: reproducible y recupera la pendiente');
let sl = 0; for (let s = 1; s <= 200; s++) sl += N.simulaCalib(s, {b: 100, a0: 5, sd: 3, xmax: 10, n: 6}).reg.b; ok(cerca(sl / 200, 100, 0.5), 'la pendiente ajustada es insesgada (media de 200 series)');

/* 4 · UV-Vis */
ok(cerca(N.absorbancia(25000, 1, 20e-6), 0.5, 1e-12) && cerca(N.transmitancia(1), 10, 1e-9) && cerca(N.transmitancia(2), 1, 1e-9) && cerca(N.transmitancia(0), 100, 1e-9), 'Beer–Lambert y %T = 100·10^−A');
ok(cerca(N.absObservada(0.5, 0), 0.5, 1e-12) && N.absObservada(3, 0.01) < 2.1 && N.absObservada(3, 0.01) > 1.9 && cerca(N.absObservada(0.5, 0.01) / 0.5, 1, 0.02), 'la luz difusa aplana la absorbancia alta y apenas afecta a la baja');
ok(cerca(N.espectro(310, [{l0: 310, w: 20, h: 1}]), 1, 1e-12) && N.espectro(400, [{l0: 310, w: 20, h: 1}]) < 1e-3, 'banda gaussiana: máximo en λmax');

/* 5 · cromatografía */
ok(cerca(N.factorRetencion(6, 2), 2, 1e-12) && cerca(N.selectividad(4.5, 5.1, 1.5), 1.2, 1e-12), 'k = (tR − t0)/t0 y α = (t₂ − t0)/(t₁ − t0)');
ok(cerca(N.platos(10, 0.4), 10000, 1e-6) && cerca(N.resolucion(8, 8.5, 0.4, 0.5), 1.1111111111, 1e-9), 'platos N = 16(tR/w)² y Rs = 2Δt/(w₁ + w₂)');
ok(cerca(N.resolucionMaestra(10000, 1.1, 3), 25 * (0.1 / 1.1) * 0.75, 1e-12) && cerca(N.resolucionMaestra(40000, 1.1, 3) / N.resolucionMaestra(10000, 1.1, 3), 2, 1e-12), 'ecuación maestra: Rs ∝ √N');
ok(cerca(N.kFase(30, 3, 0.5), 30 * 10 ** -1.5, 1e-12) && N.kFase(30, 3, 0.3) > N.kFase(30, 3, 0.6), 'k baja al subir el disolvente orgánico');
const CR = N.cromatograma({t0: 1, kw1: 30, S1: 3.0, kw2: 40, S2: 3.1, phi: 0.5, N: 5000});
ok(CR.picos[1].tR > CR.picos[0].tR && CR.alfa > 1 && cerca(CR.Rs, CR.RsMaestra, 0.35) && cerca(N.platos(CR.picos[0].tR, CR.picos[0].w), 5000, 1e-6), 'cromatograma: orden de elución y platos coherentes con N');
const CRa = N.cromatograma({t0: 1, kw1: 30, S1: 3.0, kw2: 40, S2: 3.1, phi: 0.5, N: 20000}); ok(CRa.Rs > CR.Rs, 'más platos, más resolución');
const pk = CR.picos[0]; ok(cerca(N.senalCromato(pk.tR, [pk]), pk.h, 1e-9), 'señal del pico en su tR = altura');

/* 6 · preparación de muestra */
ok(cerca(N.fraccionNeutra(4.76, 4.76, 'acido'), 0.5, 1e-12) && cerca(N.fraccionNeutra(2.76, 4.76, 'acido'), 1 / 1.01, 1e-12) && cerca(N.fraccionNeutra(6.76, 4.76, 'acido'), 1 / 101, 1e-12), 'ácido: fracción neutra (Henderson–Hasselbalch)');
ok(cerca(N.fraccionNeutra(9.2, 9.2, 'base'), 0.5, 1e-12) && cerca(N.fraccionNeutra(11.2, 9.2, 'base'), 1 / 1.01, 1e-12), 'base: fracción neutra con el pKa de su ácido conjugado');
ok(cerca(N.logD(2.5, 4.76, 4.76, 'acido'), 2.5 + Math.log10(0.5), 1e-12), 'log D = log P + log(fracción neutra)');
ok(cerca(N.restoTrasExtraer(9, 1, 1), 0.1, 1e-12) && cerca(N.restoTrasExtraer(1, 1, 3), 0.125, 1e-12) && N.restoTrasExtraer(1, 1, 3) < N.restoTrasExtraer(1, 1, 1), 'extracción: queda (1/(1 + D r))ⁿ; varias extracciones recuperan más');
ok(cerca(N.efectoMatriz(900, 1000), -10, 1e-9) && cerca(N.efectoMatriz(1100, 1000), 10, 1e-9), 'efecto matriz (%)');
ok(cerca(N.adicionPatron(180, 60), 3, 1e-12) && cerca(N.conPatronInterno(20000, 50000, 5, 1), 2, 1e-12) && cerca(N.conPatronInterno(20000, 50000, 5, 1.25), 1.6, 1e-12), 'adición patrón y patrón interno');
const SA = N.simulaAdicion(3, {c0: 4, b: 50, efecto: -30, sd: 0.01}); ok(cerca(SA.cAdicion, 4, 0.05) && cerca(SA.cExterna, 2.8, 1e-9), 'con efecto −30 %: la adición patrón da c₀ y la calibración externa 0,7·c₀');

/* 7 · reología */
ok(cerca(N.tension(100, 40, 0.5), 400, 1e-9) && cerca(N.viscosidad(100, 40, 0.5), 4, 1e-9) && cerca(N.viscosidad(100, 40, 1), 40, 1e-9) && cerca(N.viscosidad(2, 40, 0.5, 20), (20 + 40 * Math.sqrt(2)) / 2, 1e-9), 'ley de la potencia y Herschel–Bulkley');
ok(N.viscosidad(100, 40, 0.4) < N.viscosidad(1, 40, 0.4) && cerca(N.viscosidad(100, 40, 0.4) / N.viscosidad(1, 40, 0.4), 100 ** -0.6, 1e-12), 'pseudoplástico: η(100)/η(1) = 100^(n−1)');
ok(cerca(N.indiceN(1, 10, 100, 100), 0.5, 1e-12) && cerca(N.indiceN(5, 60, 50, 60 * 10 ** 0.5), 0.5, 1e-12), 'índice de flujo desde dos puntos');
ok(cerca(N.stokes(10, 80, 0.05), 1e-10 * 80 * 9.81 / (18 * 0.05) * 1e6, 1e-9) && N.stokes(20, 80, 0.05) / N.stokes(10, 80, 0.05) > 3.99 && N.stokes(20, 80, 0.05) / N.stokes(10, 80, 0.05) < 4.01, 'Stokes: v crece con d²');
ok(cerca(N.spanTamano(5, 10, 16), 1.1, 1e-12), 'span = (D90 − D10)/D50');

/* 8 · trazas y conformidad */
ok(cerca(N.contenidoProducto(100, 25, 2), 1.25, 1e-12) && cerca(N.contenidoProducto(100, 50, 0.5), 10, 1e-12) && cerca(N.contenidoProducto(50, 100, 1) * 2, N.contenidoProducto(100, 100, 1), 1e-12), 'contenido = c·V / (m·1000)');
ok(N.ppmDePorcentaje(0.5) === 5000 && cerca(N.incertCombinada([0.3, 0.4]), 0.5, 1e-12) && cerca(N.incertExpandida(0.5), 1, 1e-12), 'ppm, incertidumbre combinada y expandida');
ok(N.conformidad(5, 1, 10) === 'conforme' && N.conformidad(9, 1, 10) === 'conforme' && N.conformidad(9.5, 1, 10) === 'dudosa' && N.conformidad(10, 1, 10) === 'dudosa' && N.conformidad(11.5, 1, 10) === 'noconforme' && N.conformidad(11, 1, 10) === 'dudosa', 'regla de decisión: conforme / dudosa / no conforme');

/* 9 · control de calidad */
ok(cerca(N.zScore(68, 80, 8), -1.5, 1e-12) && N.claseZ(2) === 'sat' && N.claseZ(-2.4) === 'dud' && N.claseZ(3) === 'insat' && N.claseZ(-3.6) === 'insat', 'z y clasificación (|z| ≤ 2, < 3, ≥ 3)');
ok(cerca(N.rsd([98, 100, 102]), 2, 1e-12) && cerca(N.sesgo(190, 200), -5, 1e-12), 'RSD y sesgo relativo');
const rg = N.reglasShewhart([100, 107, 100, 100, 105, 105, 100], 100, 2);
ok(rg[1].r13 && !rg[0].r13 && rg[5].r22 && !rg[4].r22 && !rg[2].r22, 'reglas 1₃s y 2₂s');
const r10 = N.reglasShewhart(Array(10).fill(101), 100, 2); ok(r10[9].r10 && !r10[8].r10, 'regla de 10 seguidos al mismo lado');
const r41 = N.reglasShewhart([103, 103, 103, 103], 100, 2); ok(r41[3].r41 && !r41[2].r41, 'regla de 4 seguidos más allá de 1 DE');
let fa = 0; for (let s = 1; s <= 100; s++) fa += N.reglasShewhart(N.simulaControl(s, {n: 30, shift: 0}), 100, 2).filter(r => r.r13).length;
ok(fa / 3000 < 0.008 && fa / 3000 > 0.0005, 'sin deriva, la regla 1₃s salta ≈ 0,27 % de las veces');
const det = N.reglasShewhart(N.simulaControl(9, {n: 30, desde: 10, shift: 2, sdF: 0.3}), 100, 2); ok(det.some((r, i) => i >= 9 && (r.r13 || r.r22 || r.r41)), 'una deriva de 2 DE se detecta');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
