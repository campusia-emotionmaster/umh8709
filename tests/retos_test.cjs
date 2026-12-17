/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, lod, loq, resolucion, selectividad, indiceN, stokes, fraccionNeutra, efectoMatriz, conPatronInterno, conformidad, zScore, rsd, sesgo, media, suma};', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 8 && labs.every(l => X.MISIONES.some(m => m.id === l)), 'ocho laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');

/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
ok(bucle(200, sd => { const r = gen('calib', 'pre', sd), k = r.data.k; return r.opc[r.ok].en === `${k} times higher` && r.opc.map(o => o.en).includes(`${k * k} times higher`); }), 'calibración: con σ k veces mayor el LOD es k veces mayor (y la trampa es k²)');
ok(bucle(200, sd => { const l = gen('calib', 'lod', sd), q = gen('calib', 'loq', sd); return Math.abs(l.ok - X.lod(l.data.sd, l.data.b)) < 1e-12 && Math.abs(q.ok - 10 * q.data.sd / q.data.b) < 1e-12; }), 'calibración: LOD y LOQ salen de 3,3σ/S y 10σ/S');
ok(bucle(200, sd => { const c = gen('calib', 'conc', sd), d = c.data; return Math.abs(d.a0 + d.b * c.ok - c.a[2]) < 1e-9; }), 'calibración: la señal de la muestra corresponde a la concentración');
ok(bucle(200, sd => { const r = gen('calib', 'recup', sd), d = r.data; return Math.abs(r.ok - d.rec) < 1e-6; }), 'calibración: la recuperación pedida es la usada para generar el dato');
ok(bucle(200, sd => { const r = gen('uv', 'abs', sd), d = r.data; return r.ok > 0.08 && r.ok <= 1.5 && Math.abs(r.ok - d.eps * d.l * d.c * 1e-6) < 1e-12; }), 'UV-Vis: A = ε·l·c con absorbancias razonables');
ok(bucle(200, sd => { const r = gen('uv', 'lineal', sd), A = r.data.A, esp = A > 1 ? 'Dilute' : A < 0.1 ? 'Concentrate' : 'Use the reading'; return r.opc[r.ok].en.startsWith(esp) && !r.opc.some((o, i) => i !== r.ok && o.en.startsWith(esp)); }), 'UV-Vis: A > 1 → diluir; A < 0,1 → concentrar; en rango → usar tal cual');
ok(bucle(200, sd => { const r = gen('uv', 'dil', sd), d = r.data; return Math.abs(r.ok - d.A / d.eps * 1e6 * d.f) < 1e-9; }), 'UV-Vis: la muestra diluida se corrige con el factor de dilución');
ok(bucle(200, sd => { const r = gen('cromato', 'Rs', sd), d = r.data; return Math.abs(r.ok - X.resolucion(d.t1, d.t2, d.w1, d.w2)) < 1e-12 && r.ok > 0.3; }), 'cromatografía: Rs a partir de tiempos y anchuras');
ok(bucle(200, sd => { const r = gen('cromato', 'lee', sd), R = r.data.R, g = R >= 1.5 ? 'sep' : R >= 1 ? 'par' : 'sol'; return g === r.data.g; }), 'cromatografía: la clasificación respeta los umbrales 1,0 y 1,5');
ok(bucle(200, sd => { const r = gen('cromato', 'pre', sd), f = r.data.f; return r.opc[r.ok].en === '×' + Math.sqrt(f) && Math.sqrt(f) % 1 === 0; }), 'cromatografía: columna f veces más larga → Rs × √f');
ok(bucle(200, sd => { const r = gen('cromato', 'alfa', sd), d = r.data; return Math.abs(r.ok - X.selectividad(d.t1, d.t2, d.t0)) < 1e-12 && r.ok > 1.05; }), 'cromatografía: α > 1 y calculada con los tiempos mostrados');
ok(bucle(200, sd => { const r = gen('reologia', 'pre', sd); return r.opc[r.ok].en === 'It is lower: it flows more easily' && r.numeros[0] > 5; }), 'reología: pseudoplástico → menos viscosidad al extender');
ok(bucle(200, sd => { const r = gen('reologia', 'eta', sd), d = r.data; return Math.abs(r.ok - d.K * d.g ** (d.n - 1)) < 1e-9; }), 'reología: η = K·γ̇^(n−1)');
ok(bucle(200, sd => { const r = gen('reologia', 'n', sd), d = r.data; return Math.abs(r.ok - X.indiceN(d.g1, d.t1, d.g2, d.t2)) < 1e-12 && r.ok > 0.2 && r.ok < 0.8; }), 'reología: n desde dos puntos de la curva');
ok(bucle(200, sd => { const r = gen('reologia', 'stokes', sd), d = r.data; return Math.abs(r.ok - X.stokes(d.d, d.dr, d.eta / 1000)) < 1e-12 && r.ok > 0; }), 'reología: velocidad de Stokes en µm/s');
ok(bucle(200, sd => { const r = gen('traza', 'prod', sd), d = r.data; return Math.abs(r.ok - d.c * d.V / (d.m * 1000)) < 1e-12; }), 'trazas: contenido = c·V/(m·1000)');
ok(bucle(200, sd => { const r = gen('traza', 'inc', sd), d = r.data; return Math.abs(r.ok - 2 * Math.sqrt(d.us.reduce((s, u) => s + u * u, 0))) < 1e-12; }), 'trazas: incertidumbre expandida con k = 2');
const vistos = new Set(); ok(bucle(300, sd => { const r = gen('traza', 'conf', sd), d = r.data; vistos.add(d.g); return {conforme: 'ok', noconforme: 'no', dudosa: 'du'}[X.conformidad(d.x, d.U, d.L)] === d.g && r.opc[r.ok].en.startsWith({ok: 'Conforming', no: 'Non-conforming', du: 'Doubtful'}[d.g]); }) && vistos.size === 3, 'trazas: la decisión sigue la regla resultado ± U y salen los tres casos');
ok(bucle(200, sd => { const r = gen('matriz', 'frac', sd), d = r.data; return Math.abs(r.ok - 100 * X.fraccionNeutra(d.pH, d.pKa, d.tipo)) < 1e-9 && r.ok > 0.1 && r.ok < 99.9; }), 'matriz: la fracción neutra sigue Henderson–Hasselbalch');
ok(bucle(200, sd => { const r = gen('matriz', 'extr', sd), d = r.data; return Math.abs(r.ok - 100 * (1 - (1 / (1 + d.D)) ** d.n)) < 1e-9; }), 'matriz: % extraído tras n extracciones');
ok(bucle(200, sd => { const r = gen('matriz', 'efecto', sd), d = r.data; return Math.abs(r.ok - X.efectoMatriz(d.sM, d.sS)) < 1e-12; }), 'matriz: efecto matriz (%)');
ok(bucle(200, sd => { const r = gen('matriz', 'adicion', sd), d = r.data; return Math.abs(r.ok - d.a / d.bm) < 1e-12; }), 'matriz: adición patrón c₀ = a/b');
ok(bucle(200, sd => { const r = gen('matriz', 'pi', sd), d = r.data; return Math.abs(r.ok - X.conPatronInterno(d.Aan, d.AIS, d.cIS, d.rf)) < 1e-12; }), 'matriz: patrón interno');
ok(bucle(200, sd => { const r = gen('matriz', 'elige', sd), me = r.data.me; return r.opc[r.ok].en.startsWith(Math.abs(me) <= 10 ? 'External' : 'Standard addition'); }), 'matriz: calibración externa si |efecto| ≤ 10 %, adición patrón si no');
ok(bucle(200, sd => { const r = gen('calidad', 'pre', sd); return r.opc[r.ok] === String(Math.round(r.data.N * 0.0027)) && Math.round(r.data.N * 0.0027) >= 1; }), 'calidad: falsas alarmas esperadas = N × 0,0027');
ok(bucle(200, sd => { const r = gen('calidad', 'z', sd), d = r.data; return Math.abs(r.ok - X.zScore(d.x, d.X, d.sd)) < 1e-12; }), 'calidad: puntuación z');
ok(bucle(200, sd => { const r = gen('calidad', 'clasz', sd), z = Math.abs(r.data.z), g = z <= 2 ? 'sat' : z < 3 ? 'dud' : 'insat'; return g === r.data.g; }), 'calidad: clasificación |z| ≤ 2, < 3, ≥ 3');
ok(bucle(200, sd => { const r = gen('calidad', 'rsd', sd), v = r.data.v; return Math.abs(r.ok - X.rsd(v)) < 1e-12 && r.ok > 0.5 && r.ok < 15; }), 'calidad: RSD con desviación estándar muestral');
ok(bucle(200, sd => { const r = gen('calidad', 'lim', sd), d = r.data; return Math.abs(r.ok - (d.mu + 3 * d.s)) < 1e-12; }), 'calidad: límite superior = media + 3 DE');
ok(bucle(200, sd => { const r = gen('calidad', 'sesgo', sd), d = r.data; return Math.abs(r.ok - X.sesgo(d.m, d.ref)) < 1e-12; }), 'calidad: sesgo relativo');
const vNorma = new Set(); ok(bucle(300, sd => { const r = gen('norma', 'vf', sd), V = X.LABS.norma.op.vf; vNorma.add(r.ok); return r.ok === V[r.data.i].ok; }) && vNorma.size === 2 && X.LABS.norma.op.vf.length >= 10, 'normativa: verdadero/falso con ambos valores y banco de afirmaciones');
ok(bucle(200, sd => { const r = gen('norma', 'anexo', sd), op = X.LABS.norma.op; return r.opc[r.ok].en === op[r.data.g].en; }), 'normativa: el anexo correcto corresponde a la situación');
ok(X.LABS.norma.mapa.every(m => m.d.every(k => X.LABS.norma.op[k] && X.LABS.norma.op['s_' + k]) && m.q && m.h), 'normativa: cada situación del mapa apunta a documentos que existen');
ok(['calib', 'uv', 'cromato', 'reologia', 'traza', 'matriz', 'calidad', 'norma'].every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(!JSON.stringify(X.LABS.norma).match(/\b\d+(,\d+)? ?(mg\/kg|%|ppm)\b.*(límite máximo)/), 'normativa: no hay límites legales numéricos inventados');
const pres = ['calib', 'uv', 'cromato', 'reologia', 'traza', 'matriz', 'calidad', 'norma'].map(l => { const o = new Set(); for (let sd = 1; sd <= 200; sd++) { const r = gen(l, 'pre', sd); o.add(r.tipo === 'om' ? r.opc[r.ok].en : r.ok); } return o.size; });
ok(pres.every(n => n >= 1), 'los retos de predicción se generan en los 8 laboratorios');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('calib', {}, null, ahora); ok(e1.pl === 'conc' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'calib.conc': {caja: 3, ts: ahora}, 'calib.lod': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('calib', caj, 'lod', ahora).pl !== 'lod', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('calib', {'calib.conc': {caja: 2, ts: ahora}, 'calib.lod': {caja: 2, ts: ahora}, 'calib.loq': {caja: 2, ts: ahora}, 'calib.recup': {caja: 2, ts: ahora}, 'calib.dilu': {caja: 1, ts: ahora - 3 * 864e5}}, 'conc', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'calib.lod', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({calib: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, uv: {pre: {ok: true}, post: [{ok: true}]}, norma: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8709-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'calib', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['conc', 1], ['lod', 1], ['dilu', 0]]), reg('b', [['conc', 1], ['lod', 0], ['dilu', 0]]), reg('c', [['conc', 0], ['lod', 0], ['dilu', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['calib.dilu'].p === 0 && ag.items['calib.conc'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'calib.dilu') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.calib.retos.conc.enun.pt = ''; copia.uv.retos.abs.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('conc.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
