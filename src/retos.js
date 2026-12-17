/* ══ Retos de los 8 laboratorios de umh8709: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];

/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {calib: ['conc', 'lod', 'loq', 'recup', 'dilu'], uv: ['abs', 'conc', 'trans', 'dil', 'lineal'], cromato: ['k', 'alfa', 'N', 'Rs', 'master', 'lee'],
  reologia: ['eta', 'n', 'clas', 'stokes', 'span'], traza: ['prod', 'pct', 'dilu', 'inc', 'conf'], matriz: ['frac', 'extr', 'efecto', 'adicion', 'pi', 'elige'],
  calidad: ['z', 'clasz', 'rsd', 'lim', 'sesgo', 'regla'], norma: ['anexo', 'doc', 'art', 'vf']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {calib: _tm('A1', PLANTILLAS.calib), uv: _tm('A2', PLANTILLAS.uv), cromato: _tm('A2', PLANTILLAS.cromato), reologia: _tm('B1', PLANTILLAS.reologia),
  traza: _tm('B2', PLANTILLAS.traza), matriz: _tm('B3', PLANTILLAS.matriz), calidad: _tm('C1', PLANTILLAS.calidad), norma: _tm('C2', PLANTILLAS.norma)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);

/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  /* ── 1 · calibración, límites y recuperación ── */
  calib: {
    pre: r => { const O = LABS.calib.op, k = elige(r, [2, 3, 4, 5]), buena = veces(k);
      return {tipo: 'om', ...om(r, buena, [veces(k * k), veces(k, false), O.igual]), a: [k], solA: [k, k], clave: [buena], numeros: [k], data: {k}}; },
    conc: r => { const a0 = elige(r, [2, 5, 8, 10]), b = elige(r, [50, 80, 100, 120, 200]), c = elige(r, [1.5, 2, 2.5, 3, 4, 5, 6]), y = a0 + b * c;
      return {tipo: 'num', ok: c, tolAbs: 0.02, unidad: 'mg/L', a: [a0, b, nfr(y, 1)], solA: [a0, b, nfr(y, 1), nfr(c, 2)], numeros: [c], data: {a0, b, c}}; },
    lod: r => { const sd = elige(r, [1.5, 2, 3, 4, 5, 6]), b = elige(r, [40, 50, 80, 100, 120, 200]), v = lod(sd, b);
      return {tipo: 'num', ok: v, tolRel: 0.02, unidad: 'mg/L', a: [nfr(sd, 1), b], solA: [nfr(sd, 1), b, fx(v, 3)], numeros: [v], data: {sd, b}}; },
    loq: r => { const sd = elige(r, [1.5, 2, 3, 4, 5, 6]), b = elige(r, [40, 50, 80, 100, 120, 200]), v = loq(sd, b);
      return {tipo: 'num', ok: v, tolRel: 0.02, unidad: 'mg/L', a: [nfr(sd, 1), b], solA: [nfr(sd, 1), b, fx(v, 3)], numeros: [v], data: {sd, b}}; },
    recup: r => { const c0 = elige(r, [100, 200, 300, 500]), add = elige(r, [50, 100, 200]), rec = elige(r, [85, 90, 95, 98, 102, 105, 110]), enc = c0 + add * rec / 100, R = recuperacion(enc, c0, add);
      return {tipo: 'num', ok: R, tolAbs: 0.5, unidad: '%', a: [c0, add, nfr(enc, 1)], solA: [c0, add, nfr(enc, 1), fx(R, 1)], numeros: [R], data: {c0, add, rec}}; },
    dilu: r => { const v = elige(r, [1, 2, 5]), vf = elige(r, [10, 50, 100]), lect = elige(r, [1.2, 2.5, 3.6, 4.5, 8]), f = vf / v, ok = lect * f;
      return {tipo: 'num', ok, tolRel: 0.01, unidad: 'mg/L', a: [v, vf, nfr(lect, 1)], solA: [v, vf, nfr(lect, 1), nfr(f, 1), nfr(ok, 1)], numeros: [ok], data: {v, vf, lect}}; }
  },

  /* ── 2 · espectroscopía UV-Vis ── */
  uv: {
    pre: r => { const A0 = elige(r, [0.6, 0.8, 0.9, 1.2, 1.5]), f = elige(r, [2, 3, 4, 5, 10]), A = A0 / f;
      return {tipo: 'num', ok: A, tolAbs: 0.01, unidad: '', a: [fx(A0, 1), f], solA: [fx(A0, 1), f, fx(A, 2)], numeros: [A], data: {A0, f}}; },
    abs: r => { for (let k = 0; k < 400; k++) { const eps = elige(r, [15000, 20000, 25000, 30000]), l = elige(r, [0.5, 1, 2]), c = elige(r, [5, 10, 15, 20, 30]), A = absorbancia(eps, l, c * 1e-6);
        if (A > 1.5 || A < 0.08) continue;
        return {tipo: 'num', ok: A, tolAbs: 0.01, unidad: '', a: [eps, nfr(l, 1), c], solA: [eps, nfr(l, 1), c, fx(A, 3)], numeros: [A], data: {eps, l, c}}; } throw new Error('uv.abs'); },
    conc: r => { const eps = elige(r, [15000, 20000, 25000, 30000]), l = elige(r, [0.5, 1, 2]), A = elige(r, [0.15, 0.3, 0.45, 0.6, 0.75]), c = A / (eps * l) * 1e6;
      return {tipo: 'num', ok: c, tolRel: 0.02, unidad: 'µM', a: [eps, nfr(l, 1), fx(A, 2)], solA: [eps, nfr(l, 1), fx(A, 2), fx(c, 2)], numeros: [c], data: {eps, l, A}}; },
    trans: r => { const A = elige(r, [0.1, 0.3, 0.5, 0.7, 1, 1.5, 2]), T = transmitancia(A);
      return {tipo: 'num', ok: T, tolAbs: 0.2, unidad: '%', a: [nfr(A, 1)], solA: [nfr(A, 1), fx(T, 1)], numeros: [T], data: {A}}; },
    dil: r => { const f = elige(r, [5, 10, 20, 50]), A = elige(r, [0.3, 0.45, 0.6, 0.8]), eps = elige(r, [20000, 25000, 30000]), c = A / eps * 1e6, orig = c * f;
      return {tipo: 'num', ok: orig, tolRel: 0.02, unidad: 'µM', a: [f, fx(A, 2), eps], solA: [f, fx(A, 2), eps, fx(c, 2), fx(orig, 1)], numeros: [orig], data: {f, A, eps}}; },
    lineal: r => { const O = LABS.uv.op, g = elige(r, ['alta', 'baja', 'ok']), A = elige(r, {alta: [2.2, 2.6, 3.0], baja: [0.01, 0.02, 0.03], ok: [0.2, 0.4, 0.6, 0.8]}[g]),
        buena = {alta: O.dil, baja: O.conc, ok: O.directo}[g], rz = O['r_' + g];
      return {tipo: 'om', ...om(r, buena, [O.directo, O.dil, O.conc, O.extra].filter(x => x !== buena)), a: [fx(A, 2)], solA: [fx(A, 2), rz], clave: [buena], numeros: [A], data: {g, A}}; }
  },

  /* ── 3 · cromatografía ── */
  cromato: {
    pre: r => { const Rs0 = elige(r, [0.6, 0.8, 1.0]), f = elige(r, [4, 9, 16]), s = Math.sqrt(f), buena = por(s);
      return {tipo: 'om', ...om(r, buena, [por(f), por(f * f), por(1)]), a: [fx(Rs0, 1), f], solA: [fx(Rs0, 1), f, s, fx(Rs0 * s, 1)], clave: [buena], numeros: [s], data: {Rs0, f}}; },
    k: r => { const t0 = elige(r, [1, 1.2, 1.5, 2]), k = elige(r, [1.5, 2, 3, 4, 5, 8]), tR = redondea(t0 * (1 + k), 2), kk = factorRetencion(tR, t0);
      return {tipo: 'num', ok: kk, tolAbs: 0.02, unidad: '', a: [nfr(t0, 1), nfr(tR, 2)], solA: [nfr(t0, 1), nfr(tR, 2), fx(kk, 2)], numeros: [kk], data: {t0, tR}}; },
    alfa: r => { const t0 = elige(r, [1, 1.2, 1.5]), k1 = elige(r, [2, 3, 4]), al = elige(r, [1.1, 1.2, 1.3, 1.5]), t1 = redondea(t0 * (1 + k1), 2), t2 = redondea(t0 * (1 + k1 * al), 2), a = selectividad(t1, t2, t0);
      return {tipo: 'num', ok: a, tolAbs: 0.02, unidad: '', a: [nfr(t0, 1), nfr(t1, 2), nfr(t2, 2)], solA: [nfr(t0, 1), nfr(t1, 2), nfr(t2, 2), fx(a, 2)], numeros: [a], data: {t0, t1, t2}}; },
    N: r => { const tR = elige(r, [4, 6, 8, 10, 12]), N0 = elige(r, [2500, 5000, 10000, 16000]), w = redondea(4 * tR / Math.sqrt(N0), 2), N = platos(tR, w);
      return {tipo: 'num', ok: N, tolRel: 0.02, unidad: '', a: [tR, nfr(w, 2)], solA: [tR, nfr(w, 2), Math.round(N)], numeros: [N], data: {tR, w}}; },
    Rs: r => { const t1 = elige(r, [4, 5, 6, 8]), d = elige(r, [0.3, 0.5, 0.8, 1]), w1 = elige(r, [0.3, 0.4, 0.5]), w2 = redondea(w1 + elige(r, [0, 0.1]), 2), t2 = redondea(t1 + d, 2), R = resolucion(t1, t2, w1, w2);
      return {tipo: 'num', ok: R, tolAbs: 0.03, unidad: '', a: [t1, nfr(t2, 2), nfr(w1, 2), nfr(w2, 2)], solA: [t1, nfr(t2, 2), nfr(w1, 2), nfr(w2, 2), fx(R, 2)], numeros: [R], data: {t1, t2, w1, w2}}; },
    master: r => { const N = elige(r, [2500, 5000, 10000]), al = elige(r, [1.05, 1.1, 1.2, 1.5]), k = elige(r, [2, 3, 5, 8]), R = resolucionMaestra(N, al, k);
      return {tipo: 'num', ok: R, tolRel: 0.02, unidad: '', a: [N, fx(al, 2), k], solA: [N, fx(al, 2), k, fx(Math.sqrt(N) / 4, 1), fx((al - 1) / al, 3), fx(k / (1 + k), 3), fx(R, 2)], numeros: [R], data: {N, al, k}}; },
    lee: r => { const O = LABS.cromato.op, g = elige(r, ['sep', 'par', 'sol']), R = elige(r, {sep: [1.5, 1.8, 2.0, 2.4], par: [1.0, 1.1, 1.2, 1.3], sol: [0.4, 0.6, 0.8, 0.9]}[g]);
      return {tipo: 'om', ...om(r, O[g], ['sep', 'par', 'sol', 'nada'].filter(x => x !== g).map(x => O[x])), a: [fx(R, 1)], solA: [fx(R, 1), O[g]], clave: [O[g]], numeros: [R], data: {g, R}}; }
  },

  /* ── 4 · reología ── */
  reologia: {
    pre: r => { const O = LABS.reologia.op, n = elige(r, [0.3, 0.4, 0.5, 0.6]), f = 100 ** (1 - n);
      return {tipo: 'om', ...om(r, O.baja, [O.sube, O.igual, O.temp]), a: [fx(n, 1)], solA: [fx(n, 1), Math.round(f)], clave: [O.baja], numeros: [f], data: {n}}; },
    eta: r => { const K = elige(r, [20, 30, 50, 80]), n = elige(r, [0.3, 0.4, 0.5, 0.6]), g = elige(r, [10, 50, 100, 200]), v = viscosidad(g, K, n);
      return {tipo: 'num', ok: v, tolRel: 0.02, unidad: 'Pa·s', a: [K, fx(n, 1), g], solA: [K, fx(n, 1), g, fx(v, 3)], numeros: [v], data: {K, n, g}}; },
    n: r => { const g1 = elige(r, [1, 2, 5]), g2 = g1 * elige(r, [10, 20, 100]), n0 = elige(r, [0.3, 0.4, 0.5, 0.6, 0.7]), t1 = elige(r, [20, 30, 40, 60]), t2 = redondea(t1 * (g2 / g1) ** n0, 1), n = indiceN(g1, t1, g2, t2);
      return {tipo: 'num', ok: n, tolAbs: 0.02, unidad: '', a: [g1, t1, g2, nfr(t2, 1)], solA: [g1, t1, g2, nfr(t2, 1), fx(n, 2)], numeros: [n], data: {g1, g2, t1, t2}}; },
    clas: r => { const O = LABS.reologia.op, g = elige(r, ['new', 'thin', 'thick', 'yield']), d = O['d_' + g][Math.floor(r() * 2)];
      return {tipo: 'om', ...om(r, O[g], ['new', 'thin', 'thick', 'yield'].filter(x => x !== g).map(x => O[x])), a: [d], solA: [O[g]], clave: [O[g]], data: {g}}; },
    stokes: r => { const d = elige(r, [1, 2, 5, 10]), dr = elige(r, [50, 80, 100, 150]), eta = elige(r, [20, 50, 100, 200]), v = stokes(d, dr, eta / 1000);
      return {tipo: 'num', ok: v, tolRel: 0.02, unidad: 'µm/s', a: [d, dr, eta], solA: [d, dr, eta, sig3(v)], numeros: [v], data: {d, dr, eta}}; },
    span: r => { const d10 = elige(r, [2, 3, 5]), d50 = elige(r, [8, 10, 12, 15]), d90 = d50 + elige(r, [4, 6, 10, 15]), s = spanTamano(d10, d50, d90);
      return {tipo: 'num', ok: s, tolAbs: 0.02, unidad: '', a: [d10, d50, d90], solA: [d10, d50, d90, fx(s, 2)], numeros: [s], data: {d10, d50, d90}}; }
  },

  /* ── 5 · trazas, unidades y conformidad ── */
  traza: {
    pre: r => { const O = LABS.traza.op, k = elige(r, [2, 5, 10, 20]);
      return {tipo: 'om', ...om(r, O.o_ok, [O.o_baja, O.o_igual, O.o_sube]), a: [k], solA: [k], clave: [O.o_ok], numeros: [k], data: {k}}; },
    prod: r => { const m = elige(r, [0.25, 0.5, 1, 2]), V = elige(r, [25, 50, 100]), c = elige(r, [20, 50, 100, 200, 400]), ug = c * V / 1000, v = contenidoProducto(c, V, m);
      return {tipo: 'num', ok: v, tolRel: 0.01, unidad: 'mg/kg', a: [c, V, nfr(m, 2)], solA: [c, V, nfr(m, 2), nfr(ug, 2), nfr(v, 2)], numeros: [v], data: {m, V, c}}; },
    pct: r => { const x = elige(r, [50, 200, 1000, 5000, 12000, 30000]), p = x / 1e4;
      return {tipo: 'num', ok: p, tolRel: 0.01, unidad: '%', a: [x], solA: [x, num2(p)], numeros: [p], data: {x}}; },
    dilu: r => { const r0 = elige(r, [800, 1000, 1200]), F = elige(r, [10, 20, 50]), r2 = elige(r, [60, 90, 120, 150]), ok = r2 * F;
      return {tipo: 'num', ok, tolRel: 0.01, unidad: 'µg/L', a: [r0, F, r2], solA: [r0, F, r2, ok], numeros: [ok], data: {r0, F, r2}}; },
    inc: r => { const us = eligeN(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], 3).sort((a, b) => a - b), ss = suma(us.map(u => u * u)), uc = incertCombinada(us), U = incertExpandida(uc);
      return {tipo: 'num', ok: U, tolRel: 0.03, unidad: 'mg/kg', a: [lst(us, 1)], solA: [lst(us, 1), fx(ss, 2), fx(uc, 2), fx(U, 2)], numeros: [U], data: {us}}; },
    conf: r => { const O = LABS.traza.op, g = elige(r, ['ok', 'no', 'du']), L = elige(r, [20, 50, 100]), U = redondea(L * elige(r, [0.05, 0.1, 0.15]), 1),
        x = redondea(g === 'ok' ? L - U - L * elige(r, [0.05, 0.1, 0.2]) : g === 'no' ? L + U + L * elige(r, [0.05, 0.1, 0.2]) : L + elige(r, [-1, 1]) * U * elige(r, [0.2, 0.5, 0.8]), 1),
        d = conformidad(x, U, L), clave = {conforme: 'ok', noconforme: 'no', dudosa: 'du'}[d], buena = O['c_' + clave];
      return {tipo: 'om', ...om(r, buena, ['ok', 'no', 'du'].filter(q => q !== clave).map(q => O['c_' + q])), a: [nfr(x, 1), nfr(U, 1), L], solA: [nfr(x, 1), nfr(U, 1), L, nfr(redondea(x - U, 1), 1), nfr(redondea(x + U, 1), 1), buena], clave: [buena], numeros: [x, U, L], data: {g: clave, x, U, L}}; }
  },

  /* ── 6 · preparación de muestra y efecto matriz ── */
  matriz: {
    pre: r => { const O = LABS.matriz.op, pKa = elige(r, [3, 3.5, 4.2, 4.76, 5]);
      return {tipo: 'om', ...om(r, O.bajo, [O.alto, O.igual, O.ind]), a: [fx(pKa, 2)], solA: [fx(pKa, 2)], clave: [O.bajo], numeros: [pKa], data: {pKa}}; },
    frac: r => { const tipo = elige(r, ['acido', 'base']), nom = {acido: {es: 'Un conservante ácido', en: 'An acidic preservative', pt: 'Um conservante ácido'}, base: {es: 'Una amina cosmética (base; pKa de su ácido conjugado)', en: 'A cosmetic amine (base; pKa of its conjugate acid)', pt: 'Uma amina cosmética (base; pKa do seu ácido conjugado)'}}[tipo],
        pKa = tipo === 'acido' ? elige(r, [3.5, 4.2, 4.76, 5]) : elige(r, [8.5, 9.2, 10]), pH = redondea(pKa + elige(r, [-2, -1, -0.5, 0.5, 1, 2]), 2), f = fraccionNeutra(pH, pKa, tipo) * 100;
      return {tipo: 'num', ok: f, tolAbs: 0.5, unidad: '%', a: [nom, fx(pKa, 2), fx(pH, 2)], solA: [nom, fx(pKa, 2), fx(pH, 2), fx(f / 100, 3), fx(f, 1)], numeros: [f], data: {tipo, pKa, pH}}; },
    extr: r => { const D = elige(r, [1, 2, 4, 9]), n = elige(r, [1, 2, 3]), q = restoTrasExtraer(D, 1, n), e = (1 - q) * 100;
      return {tipo: 'num', ok: e, tolAbs: 0.5, unidad: '%', a: [D, n], solA: [D, n, fx(q, 3), fx(e, 1)], numeros: [e], data: {D, n}}; },
    efecto: r => { const c = elige(r, [0.5, 1, 2, 5]), sS = elige(r, [800, 1000, 1500, 2000]), me0 = elige(r, [-45, -30, -20, -10, -5, 10, 20, 30]), sM = Math.round(sS * (1 + me0 / 100)), me = efectoMatriz(sM, sS);
      return {tipo: 'num', ok: me, tolAbs: 0.5, unidad: '%', a: [nfr(c, 1), sS, sM], solA: [nfr(c, 1), sS, sM, fx(me, 1)], numeros: [me], data: {c, sS, sM}}; },
    adicion: r => { const bm = elige(r, [30, 35, 40, 45, 60]), c0 = elige(r, [2, 3, 4, 5, 6, 8]), a = bm * c0;
      return {tipo: 'num', ok: c0, tolAbs: 0.05, unidad: 'mg/L', a: [a, bm], solA: [a, bm, c0], numeros: [c0], data: {a, bm}}; },
    pi: r => { const cIS = elige(r, [1, 2, 5]), rf = elige(r, [0.8, 1, 1.25, 1.5]), c0 = elige(r, [0.5, 1, 2, 3, 4, 6]), AIS = elige(r, [10000, 20000, 50000]), Aan = Math.round(c0 * rf / cIS * AIS), c = conPatronInterno(Aan, AIS, cIS, rf);
      return {tipo: 'num', ok: c, tolRel: 0.02, unidad: 'mg/L', a: [Aan, AIS, cIS, fx(rf, 2)], solA: [Aan, AIS, cIS, fx(rf, 2), fx(c, 2)], numeros: [c], data: {Aan, AIS, cIS, rf}}; },
    elige: r => { const O = LABS.matriz.op, me = elige(r, [-45, -30, -25, -3, -2, 2, 4, 25, 40]), buena = Math.abs(me) <= 10 ? O.ext : O.ad;
      return {tipo: 'om', ...om(r, buena, [O.ext, O.ad, O.nada, O.blanco].filter(x => x !== buena)), a: [me], solA: [me, buena], clave: [buena], numeros: [me], data: {me}}; }
  },

  /* ── 7 · cartas de control y puntuación z ── */
  calidad: {
    pre: r => { const N = elige(r, [370, 740, 1110, 1480]), e = Math.round(N * 0.0027), buena = String(e);
      return {tipo: 'om', ...om(r, buena, [String(Math.round(N * 0.0455)), String(Math.round(N * 0.3173)), '0']), a: [N], solA: [N, fx(N * 0.0027, 1)], clave: [buena], numeros: [e], data: {N}}; },
    z: r => { const [X, sd] = elige(r, [[10, 1], [20, 2], [50, 5], [100, 10], [40, 3], [80, 8]]), z0 = elige(r, [-3.2, -2.4, -1.5, -0.6, 0.4, 1.2, 1.8, 2.5, 3.4]), x = redondea(X + z0 * sd, 1), z = zScore(x, X, sd);
      return {tipo: 'num', ok: z, tolAbs: 0.05, unidad: '', a: [X, sd, nfr(x, 1)], solA: [X, sd, nfr(x, 1), fx(z, 2)], numeros: [z], data: {X, sd, x}}; },
    clasz: r => { const O = LABS.calidad.op, g = elige(r, ['sat', 'dud', 'insat']), z = elige(r, {sat: [-1.9, -1.2, -0.4, 0.3, 0.9, 1.6, 1.9, 2.0], dud: [2.2, 2.5, -2.4, -2.7, 2.8], insat: [3.1, 3.6, -3.3, -4.0]}[g]);
      return {tipo: 'om', ...om(r, O[g], ['sat', 'dud', 'insat'].filter(x => x !== g).map(x => O[x])), a: [fx(z, 1)], solA: [fx(z, 1), fx(Math.abs(z), 1), O[g]], clave: [O[g]], numeros: [z], data: {g, z}}; },
    rsd: r => { const base = elige(r, [20, 50, 100]), q = elige(r, [2, 3, 5, 8]), v = Array.from({length: 5}, () => redondea(base * (1 + q / 100 * normal(r)), 1)), m = media(v), s = dt(v), R = rsd(v);
      return {tipo: 'num', ok: R, tolAbs: 0.15, unidad: '%', a: [lst(v, 1)], solA: [lst(v, 1), fx(m, 2), fx(s, 2), fx(R, 1)], numeros: [R], data: {v}}; },
    lim: r => { const mu = elige(r, [20, 50, 80, 100]), s = elige(r, [1, 2, 2.5, 4]), u = mu + 3 * s;
      return {tipo: 'num', ok: u, tolAbs: 0.05, unidad: 'mg/kg', a: [mu, nfr(s, 1)], solA: [mu, nfr(s, 1), nfr(u, 1)], numeros: [u], data: {mu, s}}; },
    sesgo: r => { const ref = elige(r, [20, 50, 80, 100, 200]), b0 = elige(r, [-8, -5, -2, 3, 6, 10]), m = redondea(ref * (1 + b0 / 100), 1), b = sesgo(m, ref);
      return {tipo: 'num', ok: b, tolAbs: 0.3, unidad: '%', a: [ref, nfr(m, 1)], solA: [ref, nfr(m, 1), fx(b, 1)], numeros: [b], data: {ref, m}}; },
    regla: r => { const O = LABS.calidad.op, g = elige(r, ['r13', 'r22', 'r10', 'nada']), d = {r13: O.d13, r22: O.d22, r10: O.d10, nada: O.dnada}[g];
      return {tipo: 'om', ...om(r, O[g], ['r13', 'r22', 'r10', 'nada'].filter(x => x !== g).map(x => O[x])), a: [d], solA: [O[g]], clave: [O[g]], data: {g}}; }
  },

  /* ── 8 · normativa (solo opción múltiple y verdadero/falso: sin límites legales numéricos) ── */
  norma: (() => {
    const O = () => LABS.norma.op, cuatro = (r, ks, g, pre = '') => { const op = O(), buena = op[pre + g]; return {tipo: 'om', ...om(r, buena, eligeN(r, ks.filter(x => x !== g), 3).map(x => op[pre + x])), clave: [buena]}; };
    return {
      pre: r => { const op = O(); return {tipo: 'om', ...om(r, op.a4, [op.a2, op.iso22716, op.glp]), a: [], solA: [], clave: [op.a4], data: {}}; },
      anexo: r => { const op = O(), ks = ['a2', 'a3', 'a4', 'a5', 'a6'], g = elige(r, ks);
        return {...cuatro(r, ks, g), a: [op['s_' + g]], solA: [op['s_' + g], op[g]], data: {g}}; },
      doc: r => { const op = O(), ks = ['iso22716', 'glp', 'ich', 'i11930', 'i17516'], g = elige(r, ks);
        return {...cuatro(r, ks, g), a: [op['s_' + g]], solA: [op['s_' + g], op[g]], data: {g}}; },
      art: r => { const op = O(), ks = ['ar8', 'ar10', 'ar11', 'ar12', 'ar13', 'ar17', 'ar19'], g = elige(r, ks);
        return {...cuatro(r, ks, g), a: [op['s_' + g]], solA: [op['s_' + g], op[g]], data: {g}}; },
      vf: r => { const V = O().vf, i = Math.floor(r() * V.length), s = V[i];
        return {tipo: 'vf', ok: s.ok, a: [s.t], solA: [s.t, s.e], clave: [], data: {i}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8709-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8709-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8709)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (calib, uv, cromato, reologia, traza, matriz, calidad, norma)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, B1, B2, B3, C1, C2)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
