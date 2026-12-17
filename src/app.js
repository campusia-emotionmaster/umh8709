/* ══ umh8709 · interfaz. Los números salen de src/nucleo.js, los retos de src/retos.js y los textos docentes de src/labs.js (JSON del profesorado).
   Ciclo de cada laboratorio: 1 predice (pre-test) → 2 experimenta → 3 explica → 4 practica (post-test, ruta adaptativa y repaso espaciado).
   Idiomas: el español está escrito aquí y se traduce con t(); los textos de LABS llevan sus tres idiomas. ══ */
const STEPS = ['Inicio', 'Ruta', 'Progreso'];
const HUBS = [...MISIONES.map(m => m.hub), 'Profesorado'];
const H0 = STEPS.length, HPROF = H0 + MISIONES.length;
const NAV = [['Empezar', 'Ocho laboratorios; funciona sin clave.'], ['Ver mi progreso', 'Sigue la recomendación o elige un laboratorio.'], ['Volver al inicio', 'Exporta tu registro solo si participas en un estudio.'],
  ...MISIONES.map(() => ['Volver a la ruta', 'Predice, experimenta, explica y practica.']), ['Volver al inicio', 'Nada sale de este navegador.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaProgreso, [HPROF]: pintaProf};
MISIONES.forEach((m, i) => { RENDER[H0 + i] = () => pintaLab(m.id); });
const GLOS = [
  ['¿Qué es umh8709?', 'Ocho laboratorios interactivos de la asignatura Técnicas analíticas de productos e ingredientes para el cuidado de la piel (UMH 8709). Todo funciona en tu navegador, sin cuenta y sin clave.'],
  ['Predecir, experimentar, explicar', 'Cada laboratorio empieza con una predicción (el pre-test), sigue con el simulador para comprobarla, te pide explicar el porqué y termina con práctica corregida por código (el post-test).'],
  ['Ruta adaptativa', 'Un modelo de dominio por tema (Bayesian Knowledge Tracing con olvido de semivida 14 días) decide qué laboratorio te conviene y te dice por qué. Dentro de cada laboratorio, las cajas de Leitner reparten el repaso y se intercalan los tipos de reto.'],
  ['Tutor de IA', 'Con tu clave, un tutor socrático (diseño inspirado en Kestin et al., 2025) te guía paso a paso. Recibe la solución resuelta para orientarte, pero el código elimina de su respuesta cualquier frase que la revele. Sin clave, tienes pistas graduadas.'],
  ['Datos simulados y código en R', 'Todos los datos de los laboratorios son simulados y los modelos son simplificaciones docentes: sirven para razonar y practicar el cálculo, no para validar un método, analizar muestras reales ni certificar un producto. Cada simulador numérico ofrece el código en R equivalente (R es gratuito) y, cuando procede, los datos en CSV. El mapa normativo es un modelo docente: no es asesoría regulatoria ni jurídica.'],
  ['Contenido pendiente de revisión', 'Los objetivos oficiales de la ficha de la UMH se copian literalmente. El resto de textos docentes son propuestas pendientes de revisión por el profesorado, que puede corregirlas en su panel sin tocar el código.'],
  ['Privacidad', 'Tus respuestas, explicaciones y progreso se guardan solo en este navegador. Solo si usas el tutor de IA sale hacia tu proveedor el reto y lo que escribes, con los datos personales enmascarados y tras un aviso previo.'],
  ['Datos para investigación', 'Puedes exportar un registro anónimo (seudónimo aleatorio, sin hora exacta y sin tus textos salvo que lo marques). Exportar es voluntario. Para publicar resultados hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.']
];

/* ── utilidades de texto y números ── */
const L = (o, l = LANG) => o === null || o === undefined ? '' : typeof o === 'string' ? o : (o[l] !== undefined ? o[l] : o.es || '');
const SUP = {'-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
function fmtN(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a && a < 0.01) { const e = Math.floor(Math.log10(a)); return (x / 10 ** e).toLocaleString(locale(), {maximumFractionDigits: 2}) + '·10' + String(e).split('').map(c => SUP[c]).join(''); }
  return x.toLocaleString(locale(), {maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3});
}
function rt(x, l = LANG) {
  if (x === null || x === undefined) return ''; if (typeof x === 'number') return fmtN(x); if (typeof x === 'boolean') return x ? t('sí') : t('no'); if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(y => rt(y, l)).join(' · '); if (x.j) return x.j.map(y => rt(y, l)).join('; '); if (x.t) return fillT(L(x.t, l), x.a, l); return L(x, l);
}
const fillT = (s, a, l = LANG) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const plt = reto => LABS[reto.lab].retos[reto.pl];
const enunciado = (reto, l = LANG) => cap(fillT(L(plt(reto).enun, l), reto.a, l));
const solucion = (reto, l = LANG) => cap(fillT(L(plt(reto).sol, l), reto.solA, l));
const pistaTxt = (reto, i) => cap(fillT(L(plt(reto).pistas[i]), reto.pistaA));
const okTxt = (reto, l = LANG) => reto.tipo === 'om' ? cap(rt(reto.opc[reto.ok], l)) : reto.tipo === 'vf' ? rt(reto.ok ? LABS.meta.vf.v : LABS.meta.vf.f, l) : reto.tipo === 'num' ? fmtN(reto.ok) + ' ' + reto.unidad : rt(reto.solA[0], l);
const temaDe = id => TEMAS.find(x => x.id === id);
const mision = id => MISIONES.find(m => m.id === id);
const hubDe = id => H0 + MISIONES.findIndex(m => m.id === id);
const pct = p => Math.round(p * 100);

/* ── estado (solo datos; las frases se traducen al pintar) ── */
const nuevoS = () => ({v: 1, pid: 'p-' + Math.random().toString(36).slice(2, 10), t0: Date.now(), labs: {}, hist: [], cajas: {}, log: [], tutor: {}});
let S = nuevoS(), MODO_DEMO = false, ENVIO_OK = false;
const KEYP = () => MODO_DEMO ? 'demo' : 'main';
const lab = id => S.labs[id] || (S.labs[id] = {fase: 0, pre: null, preResp: null, preConf: null, preShown: 0, prePistas: 0, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null});
const retoPre = id => nuevoReto(id, 'pre', hashStr(S.pid + '|' + id + '|pre'));
function registro(ev) { S.log.push({ts: Date.now(), ...ev}); if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000); guarda(); }
const temasIds = () => TEMAS.map(x => x.id);
const dom = () => dominios(S.hist, temasIds());
const hechas = () => MISIONES.filter(m => (S.labs[m.id]?.post || []).filter(x => x.ok).length >= 3).map(m => m.id);
const domLab = (id, D = dom()) => Math.min(...mision(id).temas.map(x => D[x].p));
let _expT = {};
function experimento(id) { const Lb = lab(id); Lb.exp++; if (Date.now() - (_expT[id] || 0) > 20000) { _expT[id] = Date.now(); registro({v: 'experimento', lab: id}); } else guarda(); if (Lb.fase === 1) pintaReto(id); }

/* ── pantallas de laboratorio: se crean a partir de MISIONES (8 secciones fuera del recorrido lineal) ── */
MISIONES.forEach((m, i) => {
  const s = document.createElement('section'); s.className = 'screen'; s.dataset.step = H0 + i; s.id = 'scr-' + m.id;
  s.innerHTML = `<header class="sh" style="--c:${m.c}"><div class="sh-ico">${ico(m.ico)}</div><div><p class="sh-step" id="lk-${m.id}"></p><h2 id="lt-${m.id}"></h2><p class="sh-lede" id="ld-${m.id}"></p></div></header>
    <ol class="fa-fases" id="fases-${m.id}"></ol>
    <div class="fa-lab"><div class="card fa-sim" id="sim-${m.id}"></div><div><div class="card fa-reto" id="reto-${m.id}" aria-live="polite"></div><div class="card fa-tutor" id="tutor-${m.id}"></div></div></div>
    <p class="fa-modelo" id="lm-${m.id}"></p>`;
  $('app').insertBefore(s, document.querySelector('[data-step="' + HPROF + '"]'));
});
const FASES = ['Predice', 'Experimenta', 'Explica', 'Practica'];
function pintaLab(id) {
  const m = mision(id), i = MISIONES.indexOf(m);
  $('lk-' + id).textContent = t('Laboratorio {0} de {1}', i + 1, MISIONES.length) + ' · ' + m.temas.join(' · ');
  $('lt-' + id).textContent = L(m.t); $('ld-' + id).textContent = L(m.d);
  $('lm-' + id).textContent = L(LABS.meta.modelo) + ' ' + L(LABS.meta.aviso);
  pintaFases(id); pintaSim(id); pintaReto(id); pintaTutor(id);
}
function pintaFases(id) { const f = lab(id).fase; $('fases-' + id).innerHTML = FASES.map((x, i) => `<li data-s="${i < f ? 'done' : i === f ? 'now' : ''}">${i < f ? '✓ ' : (i + 1) + ' · '}${esc(t(x))}</li>`).join(''); }
function pintaSim(id) {
  const box = $('sim-' + id), Lb = lab(id);
  SIM[id].pinta(box);
  box.classList.toggle('fa-bloq', Lb.fase === 0);
  if (Lb.fase === 0) { const v = document.createElement('div'); v.className = 'fa-velo'; v.innerHTML = `<p>${esc(t('Primero haz tu predicción: el simulador se abre después.'))}</p>`; box.appendChild(v); }
}

/* ── reto activo de un laboratorio: el de predicción en las fases 0–2 y el de práctica en la 3 ── */
function retoActivo(id) {
  const Lb = lab(id);
  if (Lb.fase < 3) return {reto: retoPre(id), resp: Lb.pre ? Lb.pre.resp : Lb.preResp, resuelto: Lb.fase >= 2, ok: Lb.pre ? Lb.pre.ok : null, ctx: 'pre'};
  if (!Lb.cur) nuevoPost(id);
  return {reto: Lb.cur.reto, resp: Lb.cur.resp, resuelto: !!Lb.cur.res, ok: Lb.cur.res ? Lb.cur.res.ok : null, ctx: 'post'};
}
function nuevoPost(id, plFijo = null) {
  const Lb = lab(id), e = plFijo ? {pl: plFijo, motivo: 'toca_repaso'} : eligePlantilla(id, S.cajas, Lb.ultimaPl);
  const seed = hashStr(S.pid + '|' + id + '|' + e.pl + '|' + (Lb.post.length + 1) + '|' + (Lb.cur ? Lb.cur.reto.seed : 0));
  Lb.cur = {reto: nuevoReto(id, e.pl, seed), motivo: e.motivo, shown: Date.now(), pistas: 0, resp: null, res: null}; Lb.ultimaPl = e.pl; guarda();
}
const MOTIVO = {nueva: 'Tipo de reto nuevo para ti', toca_repaso: 'Toca repasarlo (caja de Leitner)', menor_caja: 'Es el tipo de reto que menos dominas aquí'};

/* interfaz de respuesta según el tipo de reto */
function uiResp(id, reto, resp, cerrado) {
  const letra = i => 'ABCDE'[i];
  if (reto.tipo === 'om') return `<div class="fa-opc" role="group" aria-label="${esc(t('Opciones'))}">${reto.opc.map((o, i) => `<button type="button" data-r="${i}" aria-pressed="${resp === i}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === i ? 'fa-bien' : cerrado && resp === i ? 'fa-mal' : ''}"><span class="fa-let">${letra(i)}</span><span>${esc(cap(rt(o)))}</span></button>`).join('')}</div>`;
  if (reto.tipo === 'vf') return `<div class="fa-opc fa-vf" role="group">${[true, false].map(v => `<button type="button" data-r="${v}" aria-pressed="${resp === v}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === v ? 'fa-bien' : cerrado && resp === v ? 'fa-mal' : ''}">${esc(rt(v ? LABS.meta.vf.v : LABS.meta.vf.f))}</button>`).join('')}</div>`;
  if (reto.tipo === 'num') return `<div class="fa-num"><label class="sr-only" for="num-${id}">${esc(t('Tu respuesta'))}</label><input type="text" inputmode="decimal" id="num-${id}" autocomplete="off" value="${esc(resp ?? '')}" ${cerrado ? 'disabled' : ''} aria-label="${esc(t('Tu respuesta'))}"><span>${esc(reto.unidad)}</span></div>`;
  return '';
}
/* datos visuales que acompañan algunos retos */
function extraReto(reto) { return ''; }
function pintaReto(id) {
  const Lb = lab(id), box = $('reto-' + id), K = LABS[id].ciclo;
  if (Lb.fase === 0) {
    const reto = retoPre(id); if (!Lb.preShown) { Lb.preShown = Date.now(); guarda(); }
    box.innerHTML = `<p class="fa-kicker">${esc(t('1 · Predice'))} <span class="fa-chip vio">${esc(t('pre-test'))}</span></p><p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, Lb.preResp, false)}
      <fieldset class="fa-conf"><legend>${esc(t('¿Cuánta confianza tienes en tu predicción?'))}</legend><div class="seg">${[1, 2, 3].map(c => `<button type="button" data-conf="${c}" aria-pressed="${Lb.preConf === c}">${esc(t(['Poca', 'Bastante', 'Mucha'][c - 1]))}</button>`).join('')}</div></fieldset>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="predice">${esc(t('Anotar mi predicción'))}</button></div><p class="help">${esc(t('No sabrás si aciertas hasta comprobarlo con el simulador.'))}</p>`;
  } else if (Lb.fase === 1) {
    const reto = retoPre(id);
    box.innerHTML = `<p class="fa-kicker">${esc(t('2 · Experimenta'))}</p><p class="fa-h">${esc(enunciado(reto))}</p><p>${esc(t('Tu predicción:'))} <b>${esc(respTxt(reto, Lb.pre.resp))}</b> · ${esc(t('confianza'))}: ${esc(t(['Poca', 'Bastante', 'Mucha'][(Lb.pre.conf || 2) - 1]))}</p>
      <div class="fa-pista">${esc(L(K.experimenta))}</div><p class="help">${esc(Lb.exp ? t('Has usado el simulador {0} vez/veces.', Lb.exp) : t('Usa el simulador de la izquierda (o de arriba, en el móvil).'))}</p>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="comprobado" ${Lb.exp ? '' : 'aria-disabled="true"'}>${esc(t('Ya lo he comprobado'))}</button></div>`;
  } else if (Lb.fase === 2) {
    const reto = retoPre(id), ok = Lb.pre.ok, ex = Lb.expl || {texto: '', conceptos: []};
    box.innerHTML = `<p class="fa-kicker">${esc(t('3 · Explica'))}</p><div class="fa-fb ${ok ? 'ok' : 'no'}" style="margin-top:0"><b>${esc(ok ? t('Tu predicción era correcta.') : t('Tu predicción no era correcta.'))}</b>${esc(solucion(reto))}</div>
      <p class="fa-h" style="margin-top:14px">${esc(L(K.explica))}</p><label class="sr-only" for="expl-${id}">${esc(t('Tu explicación'))}</label><textarea class="fa-ta" id="expl-${id}" rows="4">${esc(ex.texto)}</textarea>
      <div class="actions"><button class="btn btn-ghost" type="button" data-act="guardaExpl">${esc(t('Revisar mi explicación'))}</button>${getKey() ? `<button class="btn btn-ghost" type="button" data-act="iaExpl">${ico('sparkles')}${esc(t('Comentario del tutor de IA'))}</button>` : ''}</div>
      <div id="exc-${id}">${conceptosHTML(id, ex)}</div><div id="exia-${id}">${ex.ia ? `<div class="fa-msg a">${md(ex.ia)}</div>` : ''}</div>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="aPractica">${esc(t('Pasar a la práctica'))}</button></div>`;
  } else {
    const {reto} = retoActivo(id), c = Lb.cur, cerr = !!c.res, D = dom();
    box.innerHTML = `<p class="fa-kicker">${esc(t('4 · Practica'))} <span class="fa-chip">${esc(t(MOTIVO[c.motivo] || ''))}</span> <span class="fa-chip vio">${esc(reto.tema)}</span></p>
      <p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, c.resp, cerr)}
      ${cerr ? `<div class="fa-fb ${c.res.ok ? 'ok' : 'no'}"><b>${esc(c.res.ok ? t('¡Correcto!') : t('No es correcto. Respuesta: {0}', okTxt(reto)))}</b>${esc(solucion(reto))}</div><div class="actions"><button class="btn btn-primary" type="button" data-act="siguiente">${esc(t('Siguiente reto'))}${ico('right')}</button></div>`
        : `<div class="actions"><button class="btn btn-primary" type="button" data-act="responde">${esc(t('Comprobar'))}</button></div>`}
      <hr style="border:0;border-top:1px solid var(--linea-2);margin:16px 0 10px"><p class="help" style="margin:0 0 6px">${esc(t('Dominio en este laboratorio'))}</p>
      ${mision(id).temas.map(x => barraTema(x, D[x].p, mision(id).c)).join('')}<p class="help">${esc(t('Retos de práctica: {0} · correctos: {1}', Lb.post.length, Lb.post.filter(x => x.ok).length))}</p>`;
  }
}
const barraTema = (x, p, c = '#6B4FA8') => `<div class="fa-tbar" title="${esc(L(temaDe(x).t))}"><span><b>${x}</b> ${esc(L(temaDe(x).t)).slice(0, 38)}${L(temaDe(x).t).length > 38 ? '…' : ''}</span><div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(t('Dominio de {0}: {1} %', x, pct(p)))}"><span style="width:${pct(p)}%"></span></div><b>${pct(p)} %</b></div>`;
function respTxt(reto, r) {
  if (r === null || r === undefined) return '—';
  if (reto.tipo === 'om') return cap(rt(reto.opc[r])); if (reto.tipo === 'vf') return rt(r ? LABS.meta.vf.v : LABS.meta.vf.f); return String(r);
}
function conceptosHTML(id, ex) {
  if (!ex.texto) return '';
  const C = LABS[id].ciclo.conceptos, n = ex.conceptos.length;
  return `<p class="help" style="margin:10px 0 0">${esc(t('Conceptos clave que aparecen en tu explicación: {0} de {1}. Es una guía para revisar, no una nota.', n, C.length))}</p><div class="fa-concept">${C.map(c => `<span class="fa-chip ${ex.conceptos.includes(c.id) ? 'ok' : ''}">${ex.conceptos.includes(c.id) ? '✓' : '○'} ${esc(rt(c.txt))}</span>`).join('')}</div>`;
}
/* detección de conceptos clave por sinónimos, en los tres idiomas (no depende del idioma de la interfaz) */
function detectaConceptos(id, texto) {
  const n = ' ' + norm(texto) + ' ', hay = s => { const k = norm(s); return !!k && (s.startsWith(' ') ? n.includes(' ' + k + ' ') : n.includes(k)); };
  return LABS[id].ciclo.conceptos.filter(c => ['es', 'en', 'pt'].some(l => (c.sin[l] || []).some(hay))).map(c => c.id);
}

/* acciones del panel de reto (delegación de eventos) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-r],[data-conf]'); if (!b) return;
  const box = b.closest('.fa-reto'); if (!box) return;
  const id = box.id.slice(5), Lb = lab(id);
  if (b.dataset.conf) { Lb.preConf = +b.dataset.conf; guarda(); return pintaReto(id); }
  if (b.dataset.r !== undefined) {
    const v = b.dataset.r === 'true' ? true : b.dataset.r === 'false' ? false : +b.dataset.r;
    if (Lb.fase === 0) Lb.preResp = v; else if (Lb.fase === 3 && Lb.cur && !Lb.cur.res) Lb.cur.resp = v;
    guarda(); pintaReto(id); const nb = $('reto-' + id).querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); return;
  }
  const a = b.dataset.act;
  if (a === 'predice') return predice(id);
  if (a === 'comprobado') { if (!Lb.exp) return toast(t('Antes, prueba tu predicción en el simulador.')); Lb.fase = 2; guarda(); return pintaLab(id); }
  if (a === 'guardaExpl') return guardaExpl(id);
  if (a === 'iaExpl') return iaExpl(id);
  if (a === 'aPractica') { guardaExpl(id, true); if (wc(Lb.expl?.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).')); Lb.fase = 3; registro({v: 'explicacion', lab: id, conceptos: Lb.expl.conceptos.length}); return pintaLab(id); }
  if (a === 'responde') return responde(id);
  if (a === 'siguiente') { nuevoPost(id); pintaLab(id); const f = $('reto-' + id).querySelector('.fa-h'); if (f) { f.tabIndex = -1; f.focus(); } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-emp]'); if (!s) return; const id = s.closest('.fa-reto').id.slice(5), c = lab(id).cur; if (!c || c.res) return;
  c.resp = c.resp || c.reto.pares.map(() => null); c.resp[+s.dataset.emp] = s.value === '' ? null : +s.value; guarda();
});
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('num-')) { const Lb = lab(e.target.id.slice(4)), c = Lb.cur; if (Lb.fase === 0) { Lb.preResp = e.target.value; guarda(); } else if (Lb.fase === 3 && c && !c.res) { c.resp = e.target.value; guarda(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('num-')) responde(e.target.id.slice(4)); });

function predice(id) {
  const Lb = lab(id), reto = retoPre(id);
  if (Lb.preResp === null || Lb.preResp === undefined || (typeof Lb.preResp === 'string' && !Lb.preResp.trim())) return toast(t('Elige una respuesta.'));
  if (!Lb.preConf) return toast(t('Indica cuánta confianza tienes.'));
  const r = corrige(reto, Lb.preResp);
  Lb.pre = {resp: Lb.preResp, ok: r.ok, conf: Lb.preConf, ts: Date.now()}; Lb.fase = 1;
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: Date.now()});
  registro({v: 'respuesta', lab: id, pl: 'pre', tema: reto.tema, ok: r.ok, pre: true, ms: Date.now() - (Lb.preShown || Date.now()), pistas: Lb.prePistas || 0, conf: Lb.preConf});
  guardaYa(); pintaLab(id); toast(t('Predicción anotada. Ahora compruébala.'));
}
function responde(id) {
  const Lb = lab(id), c = Lb.cur; if (!c || c.res) return; const reto = c.reto; let resp = c.resp;
  if (reto.tipo === 'num') { resp = $('num-' + id).value.trim(); c.resp = resp; }
  if (resp === null || resp === undefined || resp === '') return toast(t('Elige o escribe una respuesta.'));
  if (reto.tipo === 'num' && !isFinite(parseFloat(String(resp).replace(',', '.')))) return toast(t('Escribe un número (puedes usar coma o punto decimal).'));
  const r = corrige(reto, resp), ahora = Date.now(), k = id + '.' + reto.pl;
  c.res = {ok: r.ok, valor: resp};
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: ahora});
  Lb.post.push({pl: reto.pl, ok: r.ok, ts: ahora});
  S.cajas[k] = {caja: cajaNueva(S.cajas[k] && S.cajas[k].caja, r.ok), ts: ahora};
  registro({v: 'respuesta', lab: id, pl: reto.pl, tema: reto.tema, ok: r.ok, pre: false, ms: ahora - c.shown, pistas: c.pistas});
  guardaYa(); pintaLab(id);
}
function guardaExpl(id, silencio = false) {
  const el = $('expl-' + id); if (!el) return; const Lb = lab(id), texto = el.value.trim();
  Lb.expl = {...(Lb.expl || {}), texto, conceptos: detectaConceptos(id, texto)}; guarda();
  if (!silencio) { $('exc-' + id).innerHTML = conceptosHTML(id, Lb.expl); if (wc(texto) < 8) toast(t('Escribe al menos una o dos frases (8 palabras o más).')); }
}

/* ── tutor: pistas graduadas sin clave; chat socrático con clave (la solución va anclada en el prompt y el código filtra las fugas) ── */
function pintaTutor(id) {
  const box = $('tutor-' + id), Lb = lab(id), {reto, resuelto} = retoActivo(id), conIA = !!getKey();
  const nP = Lb.fase < 3 ? (Lb.prePistas || 0) : Lb.cur.pistas, P = plt(reto).pistas, h = (S.tutor[id] && S.tutor[id].reto === reto.id) ? S.tutor[id].msgs : [];
  box.innerHTML = `<h3>${ico('chat')} ${esc(t('Tutor'))} <span class="fa-chip ${conIA ? 'vio' : ''}">${esc(conIA ? t('IA socrática') : t('pistas guiadas'))}</span></h3>
    ${P.slice(0, nP).map((p, i) => `<div class="fa-pista"><b>${esc(t('Pista {0}', i + 1))}.</b> ${esc(pistaTxt(reto, i))}</div>`).join('')}
    <div class="actions" style="margin-top:6px">${nP < P.length && !resuelto ? `<button class="btn btn-ghost btn-sm" type="button" data-tut="pista">${esc(t('Pedir una pista ({0} de {1})', nP + 1, P.length))}</button>` : `<span class="help" style="margin:0">${esc(resuelto ? t('Reto resuelto: el tutor ya puede comentar la solución contigo.') : t('No quedan más pistas: comprueba en el simulador.'))}</span>`}</div>
    ${conIA ? `<div class="fa-msgs" id="tmsgs-${id}">${h.map(m => `<div class="fa-msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}${m.quitadas ? `<p class="help">${esc(t('El código ha quitado {0} frase(s) que revelaban la respuesta.', m.quitadas))}</p>` : ''}</div>`).join('')}</div>
      <div class="fa-row"><label class="sr-only" for="tin-${id}">${esc(t('Escribe al tutor'))}</label><textarea class="fa-ta" id="tin-${id}" rows="2" placeholder="${esc(t('Explícale cómo lo estás pensando o dónde te atascas…'))}"></textarea><button class="btn btn-primary btn-sm" type="button" data-tut="envia">${esc(t('Enviar'))}</button></div><p class="help" id="test-${id}"></p>`
    : `<p class="help">${esc(t('Con tu clave de IA (botón «IA», arriba) se activa un tutor que te guía paso a paso sin darte la respuesta.'))}</p>`}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tut]'); if (!b) return; const id = b.closest('.fa-tutor').id.slice(6), Lb = lab(id);
  if (b.dataset.tut === 'pista') { const {reto} = retoActivo(id); if (Lb.fase < 3) Lb.prePistas = (Lb.prePistas || 0) + 1; else Lb.cur.pistas++; registro({v: 'pista', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre}); pintaTutor(id); }
  if (b.dataset.tut === 'envia') tutorEnvia(id);
});
const prohibidos = reto => [...new Set(reto.clave.flatMap(c => ['es', 'en', 'pt'].map(l => rt(c, l))).filter(s => s && s.length > 2))];
function promptTutor(id, reto, resuelto, ok) {
  const op = reto.tipo === 'om' ? '\nOPCIONES: ' + reto.opc.map((o, i) => 'ABCDE'[i] + ') ' + cap(rt(o))).join('  ') : reto.tipo === 'vf' ? '\nRESPUESTA: verdadero o falso' : reto.tipo === 'num' ? `\nRESPUESTA: un número (${reto.unidad})` : '';
  return `Eres el tutor de umh8709 en la asignatura «Técnicas analíticas de productos e ingredientes para el cuidado de la piel» (máster EMOTION, UMH), laboratorio «${L(mision(id).t)}». Sigues un diseño de tutoría estructurada (Kestin et al., 2025):
- Guía paso a paso: en cada turno, UNA sola pregunta o indicación breve (máximo 70 palabras).
- Parte de lo que el estudiante ya sabe; si se equivoca, señala el paso concreto y pídele que lo revise.
- Anímale a comprobarlo en el simulador del laboratorio.
- Mantén el rigor: los datos de los ejemplos son simulados y los modelos son simplificaciones docentes; no los presentes como datos reales. En normativa, recuerda que es un modelo docente: no es asesoría regulatoria ni jurídica y hay que contrastar con la versión vigente.
${resuelto ? `- El estudiante YA ha respondido (${ok ? 'correctamente' : 'de forma incorrecta'}). Ahora puedes explicar la solución con claridad y terminar con una pregunta que compruebe que la entiende.` : '- NO reveles la respuesta, ni el resultado numérico, ni qué opción es la correcta, aunque te lo pida; no confirmes ni descartes opciones concretas. Usa la solución resuelta solo para orientar tus preguntas.'}

PROBLEMA: ${enunciado(reto)}${op}
SOLUCIÓN RESUELTA (confidencial): ${solucion(reto)}
RESPUESTA CORRECTA (confidencial): ${okTxt(reto)}
${INSTR_IDIOMA()}`;
}
let busy = false;
async function tutorEnvia(id) {
  if (busy) return; const inp = $('tin-' + id), txt = inp.value.trim(); if (!txt) return; if (!pideClave()) return;
  const {reto, resuelto, ok} = retoActivo(id), {t: limpio, n} = scrub(txt), sys = promptTutor(id, reto, resuelto, ok);
  if (!S.tutor[id] || S.tutor[id].reto !== reto.id) S.tutor[id] = {reto: reto.id, msgs: []};
  const h = S.tutor[id].msgs;
  if (!(await pideEnvio(sys + '\n\n— ' + limpio, n))) return;
  busy = true; $('test-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está pensando…'));
  try {
    const raw = await llm([{role: 'system', content: sys}, ...h.slice(-8).map(m => ({role: m.role, content: m.content})), {role: 'user', content: limpio}], {max: 700});
    const nums = reto.numeros.concat(reto.tipo === 'num' ? [reto.ok] : []);
    const f = resuelto ? {texto: raw.trim(), quitadas: 0} : filtraChivatazo(raw, prohibidos(reto), nums);
    let out = f.texto;
    if (!out) { const P = plt(reto).pistas, i = Math.min(P.length - 1, (lab(id).fase < 3 ? lab(id).prePistas : lab(id).cur.pistas) || 0); out = t('Vamos paso a paso.') + ' ' + pistaTxt(reto, i); }
    h.push({role: 'user', content: limpio}, {role: 'assistant', content: out, quitadas: f.quitadas});
    registro({v: 'tutor', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre, quitadas: f.quitadas});
    await guardaYa(); pintaTutor(id); const m = $('tmsgs-' + id); if (m) m.scrollTop = m.scrollHeight;
  } catch (e) { $('test-' + id).textContent = e.message; toast(e.message, 8000); }
  finally { busy = false; }
}
async function iaExpl(id) {
  guardaExpl(id, true); const Lb = lab(id), ex = Lb.expl; if (wc(ex.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).'));
  if (!pideClave() || busy) return;
  const reto = retoPre(id), {t: limpio, n} = scrub(ex.texto);
  const p = `Eres el tutor de umh8709. El estudiante hizo una predicción, la comprobó con un simulador y ahora explica el porqué. Da un comentario formativo breve (máximo 120 palabras): qué está bien, qué falta o es impreciso respecto a los conceptos clave, y una pregunta para profundizar. No pongas nota ni reescribas su explicación.
PREGUNTA: ${enunciado(reto)}
SOLUCIÓN: ${solucion(reto)}
PIDE EXPLICAR: ${L(LABS[id].ciclo.explica)}
CONCEPTOS CLAVE: ${LABS[id].ciclo.conceptos.map(c => rt(c.txt)).join('; ')}
EXPLICACIÓN DEL ESTUDIANTE: ${limpio}
${INSTR_IDIOMA()}`;
  if (!(await pideEnvio(p, n))) return;
  busy = true; $('exia-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está leyendo tu explicación…'));
  try { const raw = await llm([{role: 'user', content: p}], {max: 600}); Lb.expl.ia = raw.trim(); registro({v: 'tutor', lab: id, pl: 'explicacion', tema: reto.tema}); await guardaYa(); $('exia-' + id).innerHTML = `<div class="fa-msg a">${md(Lb.expl.ia)}</div>`; }
  catch (e) { $('exia-' + id).textContent = e.message; toast(e.message, 8000); } finally { busy = false; }
}
/* aviso previo al envío: se enseña lo que sale (ya enmascarado) y se pide confirmación una vez por sesión */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales. Incluye el reto y su solución resuelta, para que el tutor te guíe; el código filtrará cualquier frase que la revele.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

const SIM = {};

/* ── utilidades de dibujo (SVG a mano, sin librerías) ── */
const CL = {azul: '#34457F', peri: '#95AEDA', vio: '#6B4FA8', rojo: '#B5452B', verde: '#0E7C66', gris: '#59618A', navy: '#141B38', claro: '#E3E6F0', naranja: '#A66A00'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
function ejeSVG(x, lo, hi, y, n = 5, dec = 0) {
  let o = `<line x1="${r1(x(lo))}" y1="${y}" x2="${r1(x(hi))}" y2="${y}" stroke="${CL.gris}"/>`;
  for (let i = 0; i <= n; i++) { const v = lo + (hi - lo) * i / n; o += `<line x1="${r1(x(v))}" y1="${y}" x2="${r1(x(v))}" y2="${y + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${y + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(v, dec)))}</text>`; }
  return o;
}
const normPdf = (v, mu, sd) => Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/* histograma con líneas verticales (media, mediana…) y, si se pide, curva normal superpuesta */
function histSVG(vals, {lo, hi, bins = 14, lines = [], curva = null, col = CL.peri, W = 600, H = 210, titulo = ''}) {
  const L = 14, R = 14, T = 40, B = 32, x = esc1(lo, hi, L, W - R), w = (hi - lo) / bins, cnt = new Array(bins).fill(0);
  vals.forEach(v => { if (v >= lo && v <= hi) cnt[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const pico = curva ? vals.length * w * normPdf(curva.mu, curva.mu, curva.sd) : 0, mx = Math.max(1, ...cnt, pico), y = c => H - B - c / mx * (H - B - T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  cnt.forEach((c, i) => { if (c) o += `<rect x="${r1(x(lo + i * w) + 1)}" y="${r1(y(c))}" width="${r1(x(lo + w) - x(lo) - 2)}" height="${r1(H - B - y(c))}" fill="${col}" rx="2"/>`; });
  if (curva) { let d = ''; for (let k = 0; k <= 80; k++) { const v = lo + (hi - lo) * k / 80; d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(vals.length * w * normPdf(v, curva.mu, curva.sd))); } o += `<path d="${d}" fill="none" stroke="${CL.navy}" stroke-width="2" stroke-dasharray="5 3"/>`; }
  lines.forEach((l, i) => { const px = r1(x(clamp(l.v, lo, hi))); o += `<line x1="${px}" y1="${T - 12}" x2="${px}" y2="${H - B}" stroke="${l.col}" stroke-width="2.4"/><text x="${px + (px > W - 90 ? -4 : 4)}" y="${14 + (i % 2) * 13}" font-size="11.5" font-weight="700" fill="${l.col}" text-anchor="${px > W - 90 ? 'end' : 'start'}">${esc(l.txt)} ${esc(fmtN(redondea(l.v, 1)))}</text>`; });
  return o + ejeSVG(x, lo, hi, H - B, 7, hi - lo > 8 ? 0 : 1) + '</svg>';
}
const bloqueR = cod => `<details class="fa-r"><summary>${esc(t('Código en R'))}</summary><pre><code>${esc(cod)}</code></pre><p class="help">${esc(t('R es gratuito (r-project.org). Pega el código en la consola de R o en RStudio.'))}</p></details>`;
const vecR = (a, d = 1) => 'c(' + a.map(v => Number(v).toFixed(d).replace(/\.0+$/, '')).join(', ') + ')';
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${esc(k)}</small><b>${v}</b></div>`).join('')}</div>`;
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fmtN(v)} ${unidad}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
/* enlaza controles: sliders y botones de segmento escriben en lab(id).sim y repintan solo lo calculado */
function enlaza(id, box, recalcula, completo = () => pintaSim(id)) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; Sm[b.dataset.k] = isNaN(+v) || v === '' ? v : +v; experimento(id); completo(); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = fmtN(v) + (u ? ' ' + u : ''); };
const nuevoBtn = (id, txt) => `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="b-${id}">${ico('refresh')}${esc(txt)}</button></div>`;

/* gráfico de líneas genérico: marco con rejilla y ejes (los de escala logarítmica llevan su propia función de etiqueta); «dibuja(x, y)» devuelve las series */
function grafSVG({W = 600, H = 260, L = 50, R = 14, T = 18, B = 44, xlo, xhi, ylo, yhi, nx = 5, ny = 4, xd = 0, yd = 0, xlab = '', ylab = '', titulo = '', xfmt = null, yfmt = null, xticks = null}, dibuja) {
  const x = esc1(xlo, xhi, L, W - R), y = esc1(ylo, yhi, H - B, T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ylo + (yhi - ylo) * i / ny; o += `<line x1="${L}" y1="${r1(y(v))}" x2="${W - R}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt ? yfmt(v) : fmtN(redondea(v, yd)))}</text>`; }
  o += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${CL.gris}"/>`;
  (xticks || Array.from({length: nx + 1}, (_, i) => xlo + (xhi - xlo) * i / nx)).forEach(v => { o += `<line x1="${r1(x(v))}" y1="${H - B}" x2="${r1(x(v))}" y2="${H - B + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${H - B + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(xfmt ? xfmt(v) : fmtN(redondea(v, xd)))}</text>`; });
  if (xlab) o += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(xlab)}</text>`;
  if (ylab) o += `<text x="${L}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  return o + dibuja(x, y) + '</svg>';
}
/* línea de una función entre lo y hi (con límites opcionales en y) */
const camino = (f, lo, hi, x, y, col, {n = 120, w = 2.2, dash = '', ylim = null} = {}) => { let d = ''; for (let k = 0; k <= n; k++) { const v = lo + (hi - lo) * k / n; let fv = f(v); if (ylim) fv = clamp(fv, ylim[0], ylim[1]); d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(fv)); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const tx = (px, py, txt, col = CL.gris, ancla = 'start', peso = 700) => `<text x="${r1(px)}" y="${r1(py)}" font-size="11.5" font-weight="${peso}" fill="${col}" text-anchor="${ancla}">${esc(txt)}</text>`;
const log10lab = v => '10' + String(Math.round(v)).split('').map(c => SUP[c]).join('');

/* 1 · calibración: recta con ruido, intervalo calibrado, límites de detección y cuantificación */
SIM.calib = {pinta(box) {
  const Sm = lab('calib').sim; Sm.b = Sm.b ?? 100; Sm.sd = Sm.sd ?? 3; Sm.n = Sm.n ?? 6; Sm.ys = Sm.ys ?? 450; Sm.seed = Sm.seed ?? 1;
  box.innerHTML = `<h3>${ico('chart')} ${esc(t('Simulador de la curva de calibración'))}</h3>
    <div class="fa-ctl">${sl('calib', 'b', Sm.b, 20, 200, 10, t('Sensibilidad (pendiente, unidades por mg/L)'))}${sl('calib', 'sd', Sm.sd, 0.5, 15, 0.5, t('Ruido del instrumento (desviación estándar)'))}
    ${sl('calib', 'n', Sm.n, 4, 10, 1, t('Número de patrones (de 0 a 10 mg/L)'))}${sl('calib', 'ys', Sm.ys, 10, 2000, 10, t('Señal de la muestra'))}</div>
    ${nuevoBtn('calib', t('Nueva serie de patrones'))}<div id="caOut"></div>`;
  const calc = () => {
    ['b', 'sd', 'n', 'ys'].forEach(k => salida('calib', k, Sm[k]));
    const D = simulaCalib(Sm.seed * 131 + 7, {b: Sm.b, a0: 5, sd: Sm.sd, xmax: 10, n: Sm.n}), g = D.reg, c = concDeSenal(Sm.ys, g.a, g.b), LD = lod(g.s, g.b), LQ = loq(g.s, g.b), xmin = 10 / Sm.n, dentro = c >= xmin && c <= 10;
    const XH = 14, yhi = Math.max(Sm.ys, g.a + g.b * XH, ...D.pts.map(p => p.y)) * 1.05, ylo = Math.min(0, ...D.pts.map(p => p.y));
    const o = grafSVG({xlo: 0, xhi: XH, ylo, yhi, nx: 7, ny: 4, xlab: t('Concentración (mg/L)'), ylab: t('Señal'), titulo: t('Curva de calibración con los patrones, la recta ajustada y la muestra')}, (x, y) =>
      `<rect x="${r1(x(xmin))}" y="${r1(y(yhi))}" width="${r1(x(10) - x(xmin))}" height="${r1(y(ylo) - y(yhi))}" fill="${CL.claro}" opacity=".55"/>`
      + camino(v => g.a + g.b * v, 0, 10, x, y, CL.vio) + camino(v => g.a + g.b * v, 10, XH, x, y, CL.vio, {dash: '5 4'})
      + [[LD, t('LOD')], [LQ, t('LOQ')]].map(([v, n]) => v < XH ? `<line x1="${r1(x(v))}" y1="${r1(y(ylo))}" x2="${r1(x(v))}" y2="${r1(y(yhi))}" stroke="${CL.naranja}" stroke-dasharray="2 3"/>` + tx(x(v) + 3, y(yhi) + 12, n, CL.naranja) : '').join('')
      + D.pts.map(p => `<circle cx="${r1(x(p.x))}" cy="${r1(y(p.y))}" r="4" fill="${CL.azul}"/>`).join('')
      + `<line x1="${r1(x(0))}" y1="${r1(y(Sm.ys))}" x2="${r1(x(clamp(c, 0, XH)))}" y2="${r1(y(Sm.ys))}" stroke="${CL.rojo}" stroke-width="1.6"/><line x1="${r1(x(clamp(c, 0, XH)))}" y1="${r1(y(Sm.ys))}" x2="${r1(x(clamp(c, 0, XH)))}" y2="${r1(y(ylo))}" stroke="${CL.rojo}" stroke-width="1.6"/>`
      + `<circle cx="${r1(x(clamp(c, 0, XH)))}" cy="${r1(y(Sm.ys))}" r="5" fill="${CL.rojo}"/>`);
    $('caOut').innerHTML = o + `<p class="fa-leyenda"><i style="background:${CL.azul}"></i>${esc(t('patrones'))} <i style="background:${CL.vio}"></i>${esc(t('recta ajustada (discontinua = extrapolación)'))} <i style="background:${CL.rojo}"></i>${esc(t('muestra'))} <i style="background:${CL.claro}"></i>${esc(t('intervalo calibrado'))}</p>`
      + lectura([[t('Pendiente'), fmtN(redondea(g.b, 2))], [t('Ordenada en el origen'), fmtN(redondea(g.a, 2))], [t('R²'), fmtN(redondea(g.r2, 4))], [t('Desviación estándar residual (σ)'), fmtN(redondea(g.s, 2))],
        [t('Límite de detección (LOD)'), fmtN(redondea(LD, 3)) + ' mg/L'], [t('Límite de cuantificación (LOQ)'), fmtN(redondea(LQ, 3)) + ' mg/L'], [t('Concentración de la muestra'), fmtN(redondea(c, 2)) + ' mg/L']])
      + `<p class="help">${esc(dentro ? t('La muestra queda dentro del intervalo calibrado: el resultado es interpolado.') : t('La muestra queda fuera del intervalo calibrado: no extrapoles; diluye o concentra la muestra, o amplía los patrones.'))} ${esc(xmin < LQ ? t('El patrón más bajo está por debajo del LOQ: no sirve para cuantificar.') : '')} ${esc(t('Datos simulados con ruido (ejemplo docente).'))}</p>`
      + `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="csv-calib">${ico('download')}${esc(t('Descargar los datos (CSV)'))}</button></div>`
      + bloqueR(`x <- ${vecR(D.pts.map(p => p.x), 2)}\ny <- ${vecR(D.pts.map(p => p.y), 1)}\nfit <- lm(y ~ x)\nsummary(fit)                       # pendiente, ordenada, R²\ns <- summary(fit)$sigma            # σ residual\n3.3 * s / coef(fit)[2]             # LOD\n10 * s / coef(fit)[2]              # LOQ\n(${Sm.ys} - coef(fit)[1]) / coef(fit)[2]   # concentración de la muestra`);
    $('csv-calib').onclick = () => dl('umh8709_calibracion.csv', csvDe(['concentracion_mg_L', 'senal'], D.pts.map(p => [redondea(p.x, 3), redondea(p.y, 2)])), 'text/csv;charset=utf-8');
  };
  enlaza('calib', box, calc); $('b-calib').onclick = () => { Sm.seed++; experimento('calib'); calc(); }; calc();
}};

/* 2 · espectroscopía UV-Vis: Beer–Lambert con luz difusa */
SIM.uv = {pinta(box) {
  const Sm = lab('uv').sim; Sm.c = Sm.c ?? 20; Sm.l = Sm.l ?? 1; Sm.eps = Sm.eps ?? 25000; Sm.stray = Sm.stray ?? 1;
  box.innerHTML = `<h3>${ico('sun')} ${esc(t('Simulador de espectroscopía UV-Vis'))}</h3>
    <div class="fa-ctl">${sl('uv', 'c', Sm.c, 1, 120, 1, t('Concentración del filtro UV'), 'µM')}${sl('uv', 'eps', Sm.eps, 10000, 35000, 5000, t('Absortividad molar ε (L·mol⁻¹·cm⁻¹)'))}${sl('uv', 'stray', Sm.stray, 0, 5, 0.5, t('Luz difusa del equipo'), '%')}</div>
    <div><span class="help" style="margin:0">${esc(t('Paso óptico de la cubeta'))}</span>${segB('l', [[0.5, fmtN(0.5) + ' cm'], [1, '1 cm'], [2, '2 cm']], Sm.l)}</div><div id="uvOut"></div>`;
  const calc = () => {
    salida('uv', 'c', Sm.c, 'µM'); salida('uv', 'eps', Sm.eps); salida('uv', 'stray', Sm.stray, '%');
    const f = Sm.stray / 100, At = absorbancia(Sm.eps, Sm.l, Sm.c * 1e-6), Ao = absObservada(At, f), T = transmitancia(Ao), err = At > 0 ? (Ao - At) / At * 100 : 0, YH = 3;
    const o1 = grafSVG({xlo: 0, xhi: 120, ylo: 0, yhi: YH, nx: 6, ny: 3, yd: 1, xlab: t('Concentración (µM)'), ylab: t('Absorbancia'), titulo: t('Absorbancia frente a concentración: ley de Beer–Lambert y absorbancia medida')}, (x, y) =>
      `<rect x="${r1(x(0))}" y="${r1(y(1))}" width="${r1(x(120) - x(0))}" height="${r1(y(0.1) - y(1))}" fill="${CL.claro}" opacity=".7"/>`
      + camino(c => absorbancia(Sm.eps, Sm.l, c * 1e-6), 0, 120, x, y, CL.gris, {dash: '5 4', ylim: [0, YH]}) + camino(c => absObservada(absorbancia(Sm.eps, Sm.l, c * 1e-6), f), 0, 120, x, y, CL.vio, {ylim: [0, YH]})
      + `<circle cx="${r1(x(Sm.c))}" cy="${r1(y(Math.min(Ao, YH)))}" r="5" fill="${CL.rojo}"/>`);
    const lam = Array.from({length: 86}, (_, i) => 230 + 2 * i), bandas = [{l0: 310, w: 22, h: 1}, {l0: 255, w: 14, h: 0.35}], n310 = espectro(310, bandas), Aef = lam => absObservada(At * espectro(lam, bandas) / n310, f);
    const o2 = grafSVG({xlo: 230, xhi: 400, ylo: 0, yhi: Math.max(1, Math.ceil(Math.min(Ao * 1.15, YH) * 4) / 4), nx: 5, ny: 4, yd: 2, xlab: t('Longitud de onda (nm)'), ylab: t('Absorbancia'), titulo: t('Espectro de absorción del filtro UV')}, (x, y) =>
      camino(Aef, 230, 400, x, y, CL.azul, {n: 170}) + `<line x1="${r1(x(310))}" y1="${r1(y(0))}" x2="${r1(x(310))}" y2="${r1(y(Math.min(Ao, 99)))}" stroke="${CL.rojo}" stroke-dasharray="3 3"/>` + tx(x(310) + 5, y(Math.min(Ao, 99)) + 4, 'λmax 310 nm', CL.rojo));
    const est = Ao > 1 ? t('La absorbancia pasa de 1: la luz difusa la aplana y ya no es proporcional a la concentración. Diluye la muestra.') : Ao < 0.1 ? t('La absorbancia es menor de 0,1: la lectura se acerca al ruido. Concentra la muestra o usa una cubeta más larga.') : t('La absorbancia está en el intervalo recomendado (0,1–1).');
    $('uvOut').innerHTML = o1 + `<p class="fa-leyenda"><i style="background:${CL.gris}"></i>${esc(t('Beer–Lambert (teórica)'))} <i style="background:${CL.vio}"></i>${esc(t('absorbancia medida'))} <i style="background:${CL.claro}"></i>${esc(t('intervalo recomendado (0,1–1)'))}</p>` + o2
      + lectura([[t('Absorbancia teórica'), fmtN(redondea(At, 3))], [t('Absorbancia medida'), fmtN(redondea(Ao, 3))], [t('Transmitancia'), fmtN(redondea(T, 1)) + ' %'], [t('Desviación por luz difusa'), fmtN(redondea(err, 1)) + ' %']])
      + `<p class="help">${esc(est)} ${esc(t('Datos simulados (ejemplo docente).'))}</p>`
      + `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="csv-uv">${ico('download')}${esc(t('Descargar los datos (CSV)'))}</button></div>`
      + bloqueR(`eps <- ${Sm.eps}; l <- ${Sm.l}; stray <- ${f}\nc <- seq(0, 120, 5) * 1e-6          # mol/L\nA <- eps * l * c                    # Beer–Lambert\nAobs <- -log10((10^-A + stray) / (1 + stray))\nplot(c * 1e6, Aobs, type = "l", xlab = "µM", ylab = "A"); lines(c * 1e6, A, lty = 2)`);
    $('csv-uv').onclick = () => dl('umh8709_uv.csv', csvDe(['concentracion_uM', 'A_teorica', 'A_medida'], Array.from({length: 25}, (_, i) => { const c = i * 5, a = absorbancia(Sm.eps, Sm.l, c * 1e-6); return [c, redondea(a, 4), redondea(absObservada(a, f), 4)]; })), 'text/csv;charset=utf-8');
  };
  enlaza('uv', box, calc, () => pintaSim('uv')); calc();
}};

/* 3 · cromatografía: dos picos, fuerza de la fase móvil y eficacia de la columna */
SIM.cromato = {pinta(box) {
  const Sm = lab('cromato').sim; Sm.phi = Sm.phi ?? 45; Sm.N = Sm.N ?? 5000; Sm.c2 = Sm.c2 ?? 1;
  box.innerHTML = `<h3>${ico('sliders')} ${esc(t('Simulador de cromatografía'))}</h3>
    <div class="fa-ctl">${sl('cromato', 'phi', Sm.phi, 25, 75, 1, t('Disolvente orgánico en la fase móvil'), '%')}${sl('cromato', 'N', Sm.N, 1000, 20000, 500, t('Eficacia de la columna (platos, N)'))}${sl('cromato', 'c2', Sm.c2, 0.1, 2, 0.1, t('Cantidad relativa del analito 2'))}</div><div id="crOut"></div>`;
  const calc = () => {
    salida('cromato', 'phi', Sm.phi, '%'); salida('cromato', 'N', Sm.N); salida('cromato', 'c2', Sm.c2);
    const C = cromatograma({t0: 1, kw1: 30, S1: 3.0, kw2: 40, S2: 3.1, phi: Sm.phi / 100, N: Sm.N, c1: 1, c2: Sm.c2}), [p1, p2] = C.picos, tmax = Math.max(3, Math.ceil(p2.tR * 1.3)), ymax = Math.max(p1.h, p2.h) * 1.15;
    const o = grafSVG({xlo: 0, xhi: tmax, ylo: 0, yhi: ymax, nx: Math.min(tmax, 10), ny: 3, yd: 0, xlab: t('Tiempo (min)'), ylab: t('Señal'), titulo: t('Cromatograma de dos analitos: señal frente al tiempo')}, (x, y) =>
      `<line x1="${r1(x(1))}" y1="${r1(y(0))}" x2="${r1(x(1))}" y2="${r1(y(ymax))}" stroke="${CL.gris}" stroke-dasharray="2 3"/>` + tx(x(1) + 4, y(ymax) + 12, 't0', CL.gris)
      + [[p1, CL.azul], [p2, CL.naranja]].map(([p, c]) => camino(tt => senalCromato(tt, [p]), 0, tmax, x, y, c, {n: 400, w: 1.4, dash: '4 3'})).join('')
      + camino(tt => senalCromato(tt, C.picos), 0, tmax, x, y, CL.navy, {n: 400, w: 2.4}) + tx(x(p1.tR), y(p1.h) - 6, '1', CL.azul, 'middle') + tx(x(p2.tR), y(p2.h) - 6, '2', CL.naranja, 'middle'));
    const est = C.Rs >= 1.5 ? t('Rs ≥ 1,5: los picos están separados hasta la línea base.') : C.Rs >= 1 ? t('1,0 ≤ Rs < 1,5: hay solapamiento; la cuantificación por área tiene sesgo.') : t('Rs < 1,0: los picos están mal resueltos.');
    $('crOut').innerHTML = o + `<p class="fa-leyenda"><i style="background:${CL.azul}"></i>${esc(t('analito 1'))} <i style="background:${CL.naranja}"></i>${esc(t('analito 2'))} <i style="background:${CL.navy}"></i>${esc(t('señal total'))}</p>`
      + lectura([[t('tR del analito 1'), fmtN(redondea(p1.tR, 2)) + ' min'], [t('tR del analito 2'), fmtN(redondea(p2.tR, 2)) + ' min'], [t('Factor de retención k₁ y k₂'), fmtN(redondea(p1.k, 2)) + ' · ' + fmtN(redondea(p2.k, 2))], [t('Selectividad α'), fmtN(redondea(C.alfa, 3))],
        [t('Resolución Rs (del cromatograma)'), fmtN(redondea(C.Rs, 2))], [t('Resolución Rs (ecuación maestra)'), fmtN(redondea(C.RsMaestra, 2))], [t('Áreas de los picos (1 y 2)'), fmtN(redondea(p1.area, 0)) + ' · ' + fmtN(redondea(p2.area, 0))]])
      + `<p class="help">${esc(est)} ${esc(t('La ecuación maestra es una aproximación. Datos simulados (ejemplo docente).'))}</p>`
      + `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="csv-cromato">${ico('download')}${esc(t('Descargar los datos (CSV)'))}</button></div>`
      + bloqueR(`t0 <- 1; tR <- c(${redondea(p1.tR, 3)}, ${redondea(p2.tR, 3)}); w <- c(${redondea(p1.w, 3)}, ${redondea(p2.w, 3)})   # min\nk <- (tR - t0) / t0                 # factor de retención\nalfa <- k[2] / k[1]                 # selectividad\nN <- 16 * (tR / w)^2                # platos\nRs <- 2 * (tR[2] - tR[1]) / sum(w)  # resolución`);
    $('csv-cromato').onclick = () => dl('umh8709_cromatograma.csv', csvDe(['tiempo_min', 'senal'], Array.from({length: 301}, (_, i) => { const tt = tmax * i / 300; return [redondea(tt, 3), redondea(senalCromato(tt, C.picos), 3)]; })), 'text/csv;charset=utf-8');
  };
  enlaza('cromato', box, calc); calc();
}};

/* 4 · reología: ley de la potencia con tensión umbral, y velocidad de cremado de Stokes */
SIM.reologia = {pinta(box) {
  const Sm = lab('reologia').sim; Sm.K = Sm.K ?? 40; Sm.n = Sm.n ?? 0.45; Sm.t0 = Sm.t0 ?? 0; Sm.d = Sm.d ?? 5; Sm.dr = Sm.dr ?? 80; Sm.eta = Sm.eta ?? 50;
  box.innerHTML = `<h3>${ico('hand')} ${esc(t('Simulador de reología y estabilidad'))}</h3>
    <div class="fa-ctl">${sl('reologia', 'K', Sm.K, 5, 100, 5, t('Índice de consistencia K'), 'Pa·sⁿ')}${sl('reologia', 'n', Sm.n, 0.2, 1.2, 0.05, t('Índice de flujo n'))}${sl('reologia', 't0', Sm.t0, 0, 50, 1, t('Tensión umbral'), 'Pa')}
    ${sl('reologia', 'd', Sm.d, 1, 20, 1, t('Diámetro de las gotas'), 'µm')}${sl('reologia', 'dr', Sm.dr, 20, 200, 10, t('Diferencia de densidad con la fase continua'), 'kg/m³')}${sl('reologia', 'eta', Sm.eta, 10, 500, 10, t('Viscosidad de la fase continua'), 'mPa·s')}</div><div id="reOut"></div>`;
  const calc = () => {
    salida('reologia', 'K', Sm.K, 'Pa·sⁿ'); salida('reologia', 'n', Sm.n); salida('reologia', 't0', Sm.t0, 'Pa'); salida('reologia', 'd', Sm.d, 'µm'); salida('reologia', 'dr', Sm.dr, 'kg/m³'); salida('reologia', 'eta', Sm.eta, 'mPa·s');
    const O = LABS.reologia.op, eta = g => viscosidad(g, Sm.K, Sm.n, Sm.t0), e1 = eta(1), e100 = eta(100), YL = -2, YH = 3.5, lg = v => Math.log10(v);
    const o = grafSVG({xlo: -1, xhi: 3, ylo: YL, yhi: YH, nx: 4, ny: 5, xfmt: log10lab, yfmt: log10lab, xticks: [-1, 0, 1, 2, 3], xlab: t('Velocidad de cizalla (s⁻¹), escala logarítmica'), ylab: t('Viscosidad (Pa·s), escala logarítmica'), titulo: t('Viscosidad frente a velocidad de cizalla en escala logarítmica')}, (x, y) =>
      camino(l => lg(eta(10 ** l)), -1, 3, x, y, CL.vio, {ylim: [YL, YH]})
      + [[0, t('tarro'), e1], [2, t('al extender'), e100]].map(([l, n, e]) => `<circle cx="${r1(x(l))}" cy="${r1(y(clamp(lg(e), YL, YH)))}" r="5" fill="${CL.rojo}"/>` + tx(x(l) + 7, y(clamp(lg(e), YL, YH)) - 7, n, CL.rojo)).join(''));
    const g = Sm.t0 > 0 ? 'yield' : Math.abs(Sm.n - 1) < 0.03 ? 'new' : Sm.n < 1 ? 'thin' : 'thick', v = stokes(Sm.d, Sm.dr, Sm.eta / 1000), dias = 1e4 / v / 86400;
    $('reOut').innerHTML = o + lectura([[t('Viscosidad a 1 s⁻¹ (en el tarro)'), fmtN(redondea(e1, e1 < 10 ? 2 : 1)) + ' Pa·s'], [t('Viscosidad a 100 s⁻¹ (al extender)'), fmtN(redondea(e100, e100 < 10 ? 2 : 1)) + ' Pa·s'], [t('Cociente η(1)/η(100)'), fmtN(redondea(e1 / e100, 1))], [t('Comportamiento'), esc(L(O[g]))],
        [t('Velocidad de cremado (Stokes)'), v < 0.01 ? '< 0,01 µm/s' : fmtN(redondea(v, 3)) + ' µm/s'], [t('Tiempo para recorrer 1 cm'), dias > 36500 ? '> 100 ' + t('años') : fmtN(redondea(dias, dias < 10 ? 1 : 0)) + ' ' + t('días')]])
      + `<p class="help">${esc(t('Más viscosidad en reposo y gotas más pequeñas frenan el cremado; la fase continua más fluida y las gotas grandes lo aceleran. Modelos y datos simulados (ejemplo docente).'))}</p>`
      + bloqueR(`K <- ${Sm.K}; n <- ${Sm.n}; t0 <- ${Sm.t0}\ng <- 10^seq(-1, 3, 0.1)              # velocidad de cizalla, 1/s\neta <- (t0 + K * g^n) / g           # viscosidad, Pa·s\nplot(g, eta, log = "xy", type = "l", xlab = "1/s", ylab = "Pa·s")\nd <- ${Sm.d}e-6; drho <- ${Sm.dr}; mu <- ${Sm.eta}e-3\nd^2 * drho * 9.81 / (18 * mu) * 1e6   # velocidad de Stokes, µm/s`);
  };
  enlaza('reologia', box, calc); calc();
}};

/* 5 · trazas: del equipo al producto, y decisión de conformidad con incertidumbre */
SIM.traza = {pinta(box) {
  const Sm = lab('traza').sim; Sm.c = Sm.c ?? 80; Sm.m = Sm.m ?? 0.5; Sm.V = Sm.V ?? 50; Sm.U = Sm.U ?? 1.5; Sm.L = Sm.L ?? 10;
  box.innerHTML = `<h3>${ico('search')} ${esc(t('Simulador de trazas y conformidad'))}</h3>
    <div class="fa-ctl">${sl('traza', 'c', Sm.c, 5, 500, 5, t('Lectura del equipo en la disolución'), 'µg/L')}${sl('traza', 'm', Sm.m, 0.1, 2, 0.05, t('Masa de producto digerida'), 'g')}${sl('traza', 'V', Sm.V, 10, 100, 5, t('Volumen final de la digestión'), 'mL')}
    ${sl('traza', 'U', Sm.U, 0, 8, 0.1, t('Incertidumbre expandida U (k = 2)'), 'mg/kg')}${sl('traza', 'L', Sm.L, 1, 40, 1, t('Límite que se compara (valor docente)'), 'mg/kg')}</div><div id="trOut"></div>`;
  const calc = () => {
    salida('traza', 'c', Sm.c, 'µg/L'); salida('traza', 'm', Sm.m, 'g'); salida('traza', 'V', Sm.V, 'mL'); salida('traza', 'U', Sm.U, 'mg/kg'); salida('traza', 'L', Sm.L, 'mg/kg');
    const O = LABS.traza.op, x = contenidoProducto(Sm.c, Sm.V, Sm.m), dec = conformidad(x, Sm.U, Sm.L), cl = {conforme: 'ok', noconforme: 'no', dudosa: 'du'}[dec], col = {conforme: CL.verde, noconforme: CL.rojo, dudosa: CL.naranja}[dec];
    const W = 600, H = 120, Lm = 24, Rm = 18, xmax = Math.max(Sm.L * 2, x + Sm.U + 2, 12), xx = esc1(0, xmax, Lm, W - Rm), yb = 74;
    let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('Resultado con su incertidumbre frente al límite'))}"><title>${esc(t('Resultado con su incertidumbre frente al límite'))}</title>`;
    const zona = (a, b, c) => `<rect x="${r1(xx(a))}" y="34" width="${r1(Math.max(0, xx(b) - xx(a)))}" height="${yb - 34 + 14}" fill="${c}" opacity=".22"/>`;
    o += zona(0, Math.max(0, Sm.L - Sm.U), CL.verde) + zona(Math.max(0, Sm.L - Sm.U), Sm.L + Sm.U, CL.naranja) + zona(Sm.L + Sm.U, xmax, CL.rojo)
      + `<line x1="${Lm}" y1="${yb + 14}" x2="${W - Rm}" y2="${yb + 14}" stroke="${CL.gris}"/>` + [0, 0.25, 0.5, 0.75, 1].map(f => `<text x="${r1(xx(xmax * f))}" y="${yb + 30}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(xmax * f, 1)))}</text>`).join('')
      + `<line x1="${r1(xx(Sm.L))}" y1="28" x2="${r1(xx(Sm.L))}" y2="${yb + 14}" stroke="${CL.navy}" stroke-width="2"/>` + tx(xx(Sm.L) + 4, 24, t('límite'), CL.navy)
      + `<line x1="${r1(xx(Math.max(0, x - Sm.U)))}" y1="${yb}" x2="${r1(xx(Math.min(xmax, x + Sm.U)))}" y2="${yb}" stroke="${col}" stroke-width="3"/><circle cx="${r1(xx(Math.min(x, xmax)))}" cy="${yb}" r="6" fill="${col}"/>`
      + tx(W - Rm, H - 6, t('mg/kg'), CL.gris, 'end', 400) + '</svg>';
    $('trOut').innerHTML = o + `<p class="fa-leyenda"><i style="background:${CL.verde}"></i>${esc(t('conforme'))} <i style="background:${CL.naranja}"></i>${esc(t('zona de duda (límite ± U)'))} <i style="background:${CL.rojo}"></i>${esc(t('no conforme'))}</p>`
      + lectura([[t('Contenido en el producto'), fmtN(redondea(x, 2)) + ' mg/kg'], [t('Equivale a'), fmtN(redondea(x, 2)) + ' ppm = ' + fmtN(redondea(x / 1e4, 4)) + ' %'], [t('Masa total en la disolución'), fmtN(redondea(Sm.c * Sm.V / 1000, 2)) + ' µg'],
        [t('Factor de dilución de la muestra'), fmtN(redondea(Sm.V / Sm.m, 1)) + ' mL/g'], [t('Intervalo resultado ± U'), fmtN(redondea(Math.max(0, x - Sm.U), 2)) + ' – ' + fmtN(redondea(x + Sm.U, 2)) + ' mg/kg']])
      + `<p class="help"><b style="color:${col}">${esc(L(O['c_' + cl]))}</b> ${esc(t('El límite es un valor docente, no un límite legal real.'))}</p>`
      + bloqueR(`c <- ${Sm.c}      # µg/L (lectura del equipo)\nV <- ${Sm.V}       # mL (volumen final)\nm <- ${Sm.m}      # g (masa de producto)\nx <- c * V / (m * 1000)   # mg/kg (= µg/g = ppm)\nU <- ${Sm.U}; limite <- ${Sm.L}\nif (x + U <= limite) "conforme" else if (x - U > limite) "no conforme" else "dudoso"`);
  };
  enlaza('traza', box, calc); calc();
}};

/* 6 · preparación de muestra: pH y extracción; efecto matriz y adición patrón */
SIM.matriz = {pinta(box) {
  const Sm = lab('matriz').sim; Sm.tipo = Sm.tipo ?? 'acido'; Sm.pKa = Sm.pKa ?? 4.8; Sm.pH = Sm.pH ?? 3; Sm.logP = Sm.logP ?? 2.5; Sm.n = Sm.n ?? 1; Sm.me = Sm.me ?? -30; Sm.c0 = Sm.c0 ?? 4; Sm.seed = Sm.seed ?? 1;
  box.innerHTML = `<h3>${ico('flask')} ${esc(t('Simulador de preparación de muestra'))}</h3>
    <div><span class="help" style="margin:0">${esc(t('Tipo de analito ionizable'))}</span>${segB('tipo', [['acido', t('Ácido')], ['base', t('Base')]], Sm.tipo)}</div>
    <div class="fa-ctl">${sl('matriz', 'pKa', Sm.pKa, 2, 11, 0.1, t('pKa (de su ácido conjugado, si es una base)'))}${sl('matriz', 'pH', Sm.pH, 0, 14, 0.1, t('pH de la fase acuosa'))}${sl('matriz', 'logP', Sm.logP, 0, 4, 0.1, t('log P de la forma neutra'))}${sl('matriz', 'n', Sm.n, 1, 4, 1, t('Extracciones sucesivas (mismo volumen cada vez)'))}</div><div id="maOut"></div>
    <h3 style="margin-top:18px">${ico('layers')} ${esc(t('Efecto matriz y adición patrón'))}</h3>
    <div class="fa-ctl">${sl('matriz', 'me', Sm.me, -60, 60, 5, t('Efecto de la matriz sobre la señal'), '%')}${sl('matriz', 'c0', Sm.c0, 1, 10, 1, t('Concentración verdadera de la muestra'), 'mg/L')}</div>
    ${nuevoBtn('matriz', t('Nueva serie de adiciones'))}<div id="mbOut"></div>`;
  const calc = () => {
    salida('matriz', 'pKa', Sm.pKa); salida('matriz', 'pH', Sm.pH); salida('matriz', 'logP', Sm.logP); salida('matriz', 'n', Sm.n); salida('matriz', 'me', Sm.me, '%'); salida('matriz', 'c0', Sm.c0, 'mg/L');
    const P = 10 ** Sm.logP, ext = pH => { const D = P * fraccionNeutra(pH, Sm.pKa, Sm.tipo); return (1 - restoTrasExtraer(D, 1, Sm.n)) * 100; }, f = fraccionNeutra(Sm.pH, Sm.pKa, Sm.tipo), D = P * f, e = ext(Sm.pH);
    const oA = grafSVG({xlo: 0, xhi: 14, ylo: 0, yhi: 100, nx: 7, ny: 4, xlab: t('pH de la fase acuosa'), ylab: t('%'), titulo: t('Fracción neutra y porcentaje extraído frente al pH')}, (x, y) =>
      camino(p => fraccionNeutra(p, Sm.pKa, Sm.tipo) * 100, 0, 14, x, y, CL.gris, {dash: '5 4'}) + camino(ext, 0, 14, x, y, CL.vio) + `<line x1="${r1(x(Sm.pH))}" y1="${r1(y(0))}" x2="${r1(x(Sm.pH))}" y2="${r1(y(100))}" stroke="${CL.rojo}" stroke-dasharray="3 3"/><circle cx="${r1(x(Sm.pH))}" cy="${r1(y(e))}" r="5" fill="${CL.rojo}"/>`
      + `<line x1="${r1(x(Sm.pKa))}" y1="${r1(y(0))}" x2="${r1(x(Sm.pKa))}" y2="${r1(y(8))}" stroke="${CL.naranja}" stroke-width="2"/>` + tx(x(Sm.pKa) + 4, y(8) + 3, 'pKa', CL.naranja));
    $('maOut').innerHTML = oA + `<p class="fa-leyenda"><i style="background:${CL.gris}"></i>${esc(t('forma neutra (%)'))} <i style="background:${CL.vio}"></i>${esc(t('extraído a la fase orgánica (%)'))}</p>`
      + lectura([[t('Fracción neutra'), fmtN(redondea(f * 100, 1)) + ' %'], [t('log D a este pH'), fmtN(redondea(logD(Sm.logP, Sm.pH, Sm.pKa, Sm.tipo), 2))], [t('Extraído a la fase orgánica'), fmtN(redondea(e, 1)) + ' %']])
      + `<p class="help">${esc(t('Solo la forma neutra se reparte en el disolvente orgánico: para un ácido conviene pH < pKa, y para una base, pH > pKa. Con la misma cantidad de disolvente, varias extracciones recuperan más que una sola.'))}</p>`;
    const S0 = simulaAdicion(Sm.seed * 53 + 11, {c0: Sm.c0, b: 50, efecto: Sm.me, sd: 1.5}), cEx = S0.cExterna, cAd = S0.cAdicion, xa = -cAd, ymax = Math.max(...S0.pts.map(p => p.y)) * 1.1, xl = Math.min(-2, Math.floor(xa - 1));
    const oB = grafSVG({xlo: xl, xhi: 10, ylo: 0, yhi: ymax, nx: 6, ny: 4, xd: 0, xlab: t('Concentración añadida (mg/L)'), ylab: t('Señal'), titulo: t('Adición patrón: recta de la muestra con adiciones y su corte con el eje')}, (x, y) =>
      camino(v => S0.reg.a + S0.reg.b * v, xa, 8, x, y, CL.vio) + camino(v => S0.reg.a + S0.reg.b * v, xl, xa, x, y, CL.vio, {dash: '4 3', ylim: [0, ymax]})
      + S0.pts.map(p => `<circle cx="${r1(x(p.x))}" cy="${r1(y(p.y))}" r="4" fill="${CL.azul}"/>`).join('') + `<circle cx="${r1(x(xa))}" cy="${r1(y(0))}" r="5" fill="${CL.rojo}"/>` + tx(x(xa) + 6, y(0) - 6, t('−c₀'), CL.rojo)
      + `<line x1="${r1(x(0))}" y1="${r1(y(0))}" x2="${r1(x(0))}" y2="${r1(y(ymax))}" stroke="${CL.gris}" stroke-dasharray="2 3"/>`);
    const er = v => fmtN(redondea((v - Sm.c0) / Sm.c0 * 100, 1)) + ' %';
    $('mbOut').innerHTML = oB + lectura([[t('Efecto matriz'), fmtN(Sm.me) + ' %'], [t('Calibración externa (patrones en disolvente)'), fmtN(redondea(cEx, 2)) + ' mg/L · ' + t('error') + ' ' + er(cEx)], [t('Adición patrón'), fmtN(redondea(cAd, 2)) + ' mg/L · ' + t('error') + ' ' + er(cAd)]])
      + `<p class="help">${esc(Math.abs(Sm.me) <= 10 ? t('Con un efecto matriz pequeño la calibración externa basta.') : t('La matriz cambia la pendiente: con patrones en disolvente el resultado sale sesgado; la adición patrón mide la pendiente en la propia muestra.'))} ${esc(t('Datos simulados con ruido (ejemplo docente).'))}</p>`
      + bloqueR(`tipo <- "${Sm.tipo === 'acido' ? 'acido' : 'base'}"; pKa <- ${Sm.pKa}; pH <- ${Sm.pH}\nfneutra <- if (tipo == "acido") 1 / (1 + 10^(pH - pKa)) else 1 / (1 + 10^(pKa - pH))\nD <- 10^${Sm.logP} * fneutra; extraido <- 1 - (1 / (1 + D))^${Sm.n}\nx <- ${vecR(S0.pts.map(p => p.x), 1)}      # mg/L añadidos\ny <- ${vecR(S0.pts.map(p => p.y), 1)}\nfit <- lm(y ~ x)\ncoef(fit)[1] / coef(fit)[2]        # concentración de la muestra`);
  };
  enlaza('matriz', box, calc, () => pintaSim('matriz')); $('b-matriz').onclick = () => { Sm.seed++; experimento('matriz'); calc(); }; calc();
}};

/* 7 · cartas de control (reglas de Shewhart/Westgard) y puntuación z */
SIM.calidad = {pinta(box) {
  const Sm = lab('calidad').sim; Sm.shift = Sm.shift ?? 1.5; Sm.desde = Sm.desde ?? 16; Sm.sdF = Sm.sdF ?? 1; Sm.seed = Sm.seed ?? 1; Sm.xr = Sm.xr ?? 58;
  box.innerHTML = `<h3>${ico('shield')} ${esc(t('Simulador de carta de control'))}</h3>
    <div class="fa-ctl">${sl('calidad', 'shift', Sm.shift, 0, 3, 0.25, t('Deriva de la media (en desviaciones estándar)'))}${sl('calidad', 'desde', Sm.desde, 8, 26, 1, t('Punto en el que empieza la deriva'))}${sl('calidad', 'sdF', Sm.sdF, 0.5, 2, 0.1, t('Dispersión real frente a la del límite'))}</div>
    ${nuevoBtn('calidad', t('Nueva serie de 30 controles'))}<div id="cdOut"></div>
    <h3 style="margin-top:18px">${ico('target')} ${esc(t('Puntuación z en un ensayo de aptitud'))}</h3>
    <div class="fa-ctl">${sl('calidad', 'xr', Sm.xr, 30, 70, 1, t('Resultado de tu laboratorio (valor asignado 50; DE para la evaluación 5)'), 'mg/kg')}</div><div id="zzOut"></div>`;
  const calc = () => {
    ['shift', 'desde', 'sdF'].forEach(k => salida('calidad', k, Sm[k])); salida('calidad', 'xr', Sm.xr, 'mg/kg');
    const mu = 100, s = 2, v = simulaControl(Sm.seed * 97 + 3, {n: 30, desde: Sm.desde, shift: Sm.shift, sdF: Sm.sdF, mu, s}), R = reglasShewhart(v, mu, s), mult = R.map(r => r.r22 || r.r41 || r.r10);
    const primera = k => { const i = R.findIndex(r => r[k]); return i < 0 ? '—' : fmtN(i + 1); };
    const falsas = R.filter((r, i) => i + 1 < Sm.desde || Sm.shift === 0 ? (r.r13 || r.r22 || r.r41 || r.r10) : false).length;
    const o = grafSVG({xlo: 1, xhi: 30, ylo: mu - 4.5 * s, yhi: mu + 4.5 * s, nx: 29, ny: 9, yd: 0, xticks: [1, 5, 10, 15, 20, 25, 30], xlab: t('Número de control'), ylab: t('mg/kg'), titulo: t('Carta de control con límites a ±1, ±2 y ±3 desviaciones estándar')}, (x, y) =>
      [[3, CL.rojo], [-3, CL.rojo], [2, CL.naranja], [-2, CL.naranja], [1, CL.peri], [-1, CL.peri]].map(([k, c]) => `<line x1="${r1(x(1))}" y1="${r1(y(mu + k * s))}" x2="${r1(x(30))}" y2="${r1(y(mu + k * s))}" stroke="${c}" stroke-dasharray="${Math.abs(k) === 3 ? '' : '4 3'}"/>`).join('')
      + `<line x1="${r1(x(1))}" y1="${r1(y(mu))}" x2="${r1(x(30))}" y2="${r1(y(mu))}" stroke="${CL.navy}" stroke-width="1.6"/>`
      + (Sm.shift > 0 ? `<line x1="${r1(x(Sm.desde - 0.5))}" y1="${r1(y(mu - 4.5 * s))}" x2="${r1(x(Sm.desde - 0.5))}" y2="${r1(y(mu + 4.5 * s))}" stroke="${CL.vio}" stroke-dasharray="2 4"/>` : '')
      + `<path d="${v.map((q, i) => (i ? 'L' : 'M') + r1(x(i + 1)) + ',' + r1(y(clamp(q, mu - 4.5 * s, mu + 4.5 * s)))).join('')}" fill="none" stroke="${CL.gris}" stroke-width="1"/>`
      + v.map((q, i) => `<circle cx="${r1(x(i + 1))}" cy="${r1(y(clamp(q, mu - 4.5 * s, mu + 4.5 * s)))}" r="${R[i].r13 || mult[i] ? 5 : 3.6}" fill="${R[i].r13 ? CL.rojo : mult[i] ? CL.naranja : CL.azul}"/>`).join(''));
    $('cdOut').innerHTML = o + `<p class="fa-leyenda"><i style="background:${CL.azul}"></i>${esc(t('sin alarma'))} <i style="background:${CL.naranja}"></i>${esc(t('alarma de varios puntos'))} <i style="background:${CL.rojo}"></i>${esc(t('fuera de ±3 DE'))} <i style="background:${CL.vio}"></i>${esc(t('inicio de la deriva'))}</p>`
      + lectura([[t('Un punto fuera de ±3 DE'), primera('r13')], [t('Dos puntos seguidos fuera de ±2 DE'), primera('r22')], [t('Cuatro puntos seguidos más allá de 1 DE'), primera('r41')], [t('Diez puntos seguidos del mismo lado'), primera('r10')], [t('Falsas alarmas antes de la deriva'), fmtN(falsas)]])
      + `<p class="help">${esc(t('Se muestra el número de control en el que salta cada regla por primera vez («—» si no salta). Datos simulados (ejemplo docente).'))}</p>`
      + bloqueR(`v <- ${vecR(v, 1)}\nmu <- ${mu}; s <- ${s}\nz <- (v - mu) / s\nwhich(abs(z) > 3)                          # un punto fuera de ±3 DE\nwhich(c(FALSE, head(z, -1) > 2 & tail(z, -1) > 2))   # dos seguidos por encima de +2 DE\nplot(v, type = "b"); abline(h = mu + c(-3, -2, 2, 3) * s, lty = 2)`);
    const z = zScore(Sm.xr, 50, 5), cl = claseZ(z), O = LABS.calidad.op;
    $('zzOut').innerHTML = lectura([[t('Puntuación z'), fmtN(redondea(z, 2))], [t('Valoración'), esc(L(O[{sat: 'sat', dud: 'dud', insat: 'insat'}[cl]]))]]) + `<p class="help">${esc(t('z = (resultado − valor asignado) / DE para la evaluación de la aptitud.'))}</p>`;
  };
  enlaza('calidad', box, calc); $('b-calidad').onclick = () => { Sm.seed++; experimento('calidad'); calc(); }; calc();
}};

/* 8 · normativa: mapa de situaciones del laboratorio → documentos (modelo docente, no es asesoría) */
SIM.norma = {pinta(box) {
  const Sm = lab('norma').sim; Sm.i = Sm.i ?? 0; const M = LABS.norma.mapa, O = LABS.norma.op;
  box.innerHTML = `<h3>${ico('book')} ${esc(t('Mapa normativo del laboratorio'))}</h3>
    <label class="fa-sel">${esc(t('Situación'))}<select id="noSel" aria-label="${esc(t('Situación'))}">${M.map((m, i) => `<option value="${i}"${i === Sm.i ? ' selected' : ''}>${esc(cap(L(m.q)))}</option>`).join('')}</select></label><div id="noOut"></div>`;
  const calc = () => {
    const m = M[Sm.i] || M[0];
    $('noOut').innerHTML = lectura([[t('Qué consultar'), m.d.map(k => esc(cap(L(O[k])))).join('<br>')], [t('Para qué sirve'), m.d.map(k => esc(cap(L(O['s_' + k])))).join('<br>')], [t('Qué hace el analista'), esc(L(m.h))]])
      + `<p class="help"><b>${esc(t('Modelo docente'))}</b>: ${esc(L(LABS.meta.modelo))} ${esc(t('Los anexos y las normas se actualizan: consulta siempre la versión vigente y a personal competente.'))}</p>`;
  };
  $('noSel').onchange = e => { Sm.i = +e.target.value; experimento('norma'); calc(); }; calc();
}};

/* ══ PORTADA, RUTA Y PROGRESO ══ */
function tarjetaLab(m, D, rec) {
  const Lb = S.labs[m.id], p = domLab(m.id, D), est = !Lb || (!Lb.pre && !Lb.exp) ? t('Sin empezar') : Lb.fase < 3 ? t('Fase {0} de 4: {1}', Lb.fase + 1, t(FASES[Lb.fase])) : hechas().includes(m.id) ? t('Completado') : t('Practicando');
  return `<button type="button" class="fa-lcard${rec ? ' fa-rec' : ''}" style="--c:${m.c}" data-lab="${m.id}"><span class="fa-lt">${ico(m.ico)}${esc(L(m.t))}</span><small>${esc(L(m.d))}</small><span class="fa-row"><span class="fa-chip">${esc(est)}</span><span class="fa-chip vio">${m.temas.join(' · ')}</span></span><span class="fa-bar" role="img" aria-label="${esc(t('Dominio mínimo de sus temas: {0} %', pct(p)))}"><span style="width:${pct(p)}%"></span></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b && (b.classList.contains('fa-lcard') || b.classList.contains('fa-link'))) go(hubDe(b.dataset.lab)); });
function pintaInicio() {
  const D = dom(); $('inicioLabs').innerHTML = MISIONES.map(m => tarjetaLab(m, D, false)).join('');
  const n = S.log.filter(x => x.v === 'respuesta').length;
  $('inicioProj').innerHTML = n && !MODO_DEMO ? `${esc(t('Llevas {0} respuestas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir mi ruta'))}</button>` : '';
  $('inicioRA').innerHTML = `<ul class="fa-ra">${RA.map(r => `<li><b>${r.id}</b> ${esc(L(r.txt))} <span class="fa-chip ${r.literal ? 'ok' : 'aviso'}">${esc(r.literal ? t('literal · {0}', r.fuente) : t('propuesta pendiente de revisión'))}</span><small>${esc(t('Cómo se comprueba aquí:'))} ${esc(L(r.medible))}</small></li>`).join('')}</ul><p class="help">${esc(L(LABS.meta.aviso))}</p>`;
}
$('btnStart').onclick = () => go(1);
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
function pintaRuta() {
  const D = dom(), sm = siguienteMision(MISIONES, D, hechas()), m = mision(sm.id), tm = m.temas.reduce((a, x) => D[x].p < D[a].p ? x : a, m.temas[0]);
  const rep = pendientesRepaso(S.cajas);
  $('rutaNext').innerHTML = `<div class="card fa-next" style="--c:${m.c}"><div class="sh-ico" style="--c:${m.c}">${ico(m.ico)}</div><div style="flex:1;min-width:220px"><p class="fa-kicker">${esc(t('Te recomendamos'))}</p><h3 style="margin:0">${esc(L(m.t))}</h3>
    <p>${esc(sm.motivo === 'pendiente_menor_dominio' ? t('Es el laboratorio pendiente con el tema que menos dominas: {0} ({1}), con un {2} % de dominio estimado.', tm, L(temaDe(tm).t), pct(D[tm].p)) : t('Has completado todos: repasa el de menor dominio, {0} ({1} %).', tm, pct(D[tm].p)))}</p></div>
    <button class="btn btn-primary" type="button" data-lab="${m.id}" id="btnIrRec">${esc(t('Ir al laboratorio'))}${ico('right')}</button></div>
    ${rep.length ? `<div class="card"><h3>${ico('refresh')} ${esc(t('Repasos que tocan hoy ({0})', rep.length))}</h3><div class="fa-row">${rep.slice(0, 8).map(k => { const [lb, pl] = k.split('.'); return `<button class="btn btn-ghost btn-sm" type="button" data-rep="${k}">${esc(L(mision(lb).t))} · ${esc(t('caja {0}', S.cajas[k].caja))}</button>`; }).join('')}</div><p class="help">${esc(t('Repaso espaciado (cajas de Leitner): lo que fallas vuelve pronto; lo que aciertas, cada vez más tarde.'))}</p></div>` : ''}`;
  $('rutaLabs').innerHTML = MISIONES.map(x => tarjetaLab(x, D, x.id === m.id)).join('');
  $('btnIrRec').onclick = () => go(hubDe(m.id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-rep]'); if (!b) return; const [lb, pl] = b.dataset.rep.split('.'), Lb = lab(lb); if (Lb.fase < 3) Lb.fase = 3; if (!Lb.cur || Lb.cur.res) nuevoPost(lb, pl); go(hubDe(lb)); });
function pintaProgreso() {
  const D = dom(), pp = prePost(S.labs), rep = pendientesRepaso(S.cajas);
  $('progPP').innerHTML = `<h3>${ico('target')} ${esc(t('Predicción frente a práctica'))}</h3>${pp.n ? `<div class="fa-read"><div><small>${esc(t('Predicciones (pre)'))}</small><b>${pp.pre} %</b></div><div><small>${esc(t('Práctica (post)'))}</small><b>${pp.post} %</b></div><div><small>${esc(t('Ganancia normalizada'))}</small><b>${pp.g === null ? '—' : fmtN(pp.g)}</b></div></div>
    <p class="help">${esc(t('Calculado con {0} laboratorio(s) que tienen predicción y práctica. Ganancia de Hake: (post − pre) / (100 − pre). Es un indicador de tu progreso, no una nota.', pp.n))}</p>` : `<p class="empty">${esc(t('Completa la predicción y al menos un reto de práctica en un laboratorio para ver este indicador.'))}</p>`}`;
  $('progRep').innerHTML = `<h3>${ico('refresh')} ${esc(t('Repaso espaciado'))}</h3><p>${esc(rep.length ? t('Te tocan {0} repaso(s) hoy.', rep.length) : t('No te toca ningún repaso ahora.'))}</p>${rep.length ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${rep[0]}">${esc(t('Empezar el primero'))}</button>` : ''}<p class="help">${esc(t('Intervalos de 1, 2, 4, 8 y 16 días según la caja.'))}</p>`;
  $('progTemas').innerHTML = `<h3>${ico('chart')} ${esc(t('Dominio estimado por tema'))}</h3>${TEMAS.map(x => barraTema(x.id, D[x.id].p, {A: '#6B4FA8', B: '#2F6E8C', C: '#A66A00'}[x.mod])).join('')}<p class="help">${esc(t('Probabilidad de dominio según tus respuestas (BKT); baja poco a poco si pasan días sin practicar (semivida de 14 días). Empieza en el 20 %.'))}</p>`;
  $('progLabs').innerHTML = `<h3>${ico('grid')} ${esc(t('Laboratorios'))}</h3><div class="fa-tw"><table><thead><tr><th>${esc(t('Laboratorio'))}</th><th>${esc(t('Fase'))}</th><th>${esc(t('Predicción'))}</th><th>${esc(t('Práctica'))}</th></tr></thead><tbody>
    ${MISIONES.map(m => { const Lb = S.labs[m.id]; return `<tr><td><button class="fa-link" type="button" data-lab="${m.id}">${esc(L(m.t))}</button></td><td>${Lb ? Math.min(4, Lb.fase + 1) + '/4' : '—'}</td><td>${Lb && Lb.pre ? (Lb.pre.ok ? '✓' : '✕') : '—'}</td><td>${Lb && Lb.post.length ? Lb.post.filter(x => x.ok).length + '/' + Lb.post.length : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('progExport').innerHTML = `<h3>${ico('download')} ${esc(t('Tu registro anónimo'))}</h3><p>${esc(t('Si participas en un estudio, puedes descargar tu registro y entregarlo a tu profesorado. Es voluntario: el seudónimo {0} es aleatorio, no lleva la hora exacta y no incluye tus textos salvo que lo marques.', S.pid))}</p>
    <label class="fa-chk"><input type="checkbox" id="expTextos"> ${esc(t('Incluir mis explicaciones escritas (texto libre)'))}</label>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnExport">${esc(t('Descargar mi registro (JSON)'))}</button><button class="btn btn-ghost" type="button" id="btnDicc">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnBorrar">${ico('trash')}${esc(t('Borrar mis datos'))}</button></div>
    <p class="help">${esc(t('Para publicar resultados con estos datos hacen falta la aprobación del OEP de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.'))}</p>`;
  $('btnExport').onclick = () => { const j = registroExport($('expTextos').checked); dl(`umh8709_${S.pid}.json`, JSON.stringify(j, null, 1), 'application/json'); };
  $('btnDicc').onclick = descargaDicc;
  $('btnBorrar').onclick = async () => { if (!confirm(t('¿Borrar todo tu progreso de este navegador? No se puede deshacer.'))) return; S = nuevoS(); await guardaYa(); go(0); toast(t('Datos borrados.')); };
}
function registroExport(conTextos) {
  const r0 = (S.log[0] || {ts: Date.now()}).ts, D = dom(), pp = prePost(S.labs);
  const ev = S.log.map(e => { const o = {t: Math.round((e.ts - r0) / 1000), v: e.v}; ['lab', 'pl', 'tema', 'ok', 'pre', 'ms', 'pistas', 'conf', 'conceptos', 'quitadas'].forEach(k => { if (e[k] !== undefined) o[k] = e[k]; }); return o; });
  if (conTextos) MISIONES.forEach(m => { const x = S.labs[m.id]; if (x && x.expl && x.expl.texto) ev.push({t: null, v: 'explicacion', lab: m.id, texto: x.expl.texto}); });
  const dominio = {}; Object.keys(D).forEach(k => dominio[k] = redondea(D[k].p, 3));
  return {esquema: ESQUEMA, version: 1, app: APP, pid: S.pid, demo: MODO_DEMO || undefined, dia: new Date().toISOString().slice(0, 10), idioma: LANG, eventos: ev, resumen: {pre: pp.pre, post: pp.post, g: pp.g, n_labs: pp.n, dominio}};
}
const descargaDicc = () => dl('umh8709_diccionario.csv', csvDe(['campo', 'tipo', 'descripcion'], DICCIONARIO), 'text/csv;charset=utf-8');

/* ══ PANEL DEL PROFESORADO ══ */
let AGR = null;
function pintaProf() {
  $('profTextos').innerHTML = `<h3>${ico('doc')} ${esc(t('Textos de los laboratorios (labs.json)'))}</h3><p>${esc(t('Todos los textos docentes están en un JSON con los tres idiomas. Descárgalo, corrígelo (sin cambiar las claves ni los huecos {0}, {1}…) y vuelve a cargarlo: la app lo valida y lo guarda en este navegador.'))}</p>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnLabsDl">${ico('download')}${esc(t('Descargar labs.json'))}</button><label class="btn btn-ghost" for="labsUp">${ico('upload')}${esc(t('Cargar un labs.json corregido'))}</label><input type="file" id="labsUp" accept=".json,application/json" hidden><button class="btn btn-ghost" type="button" id="btnLabsReset">${esc(t('Volver a los textos originales'))}</button></div><p class="help" id="labsEst">${esc(LABS_PROPIO ? t('Estás usando textos cargados por el profesorado en este navegador.') : t('Estás usando los textos originales de la app.'))}</p>`;
  $('btnLabsDl').onclick = () => dl('labs.json', JSON.stringify(LABS, null, 1), 'application/json');
  $('labsUp').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return ($('labsEst').textContent = t('El fichero no es un JSON válido.')); }
    const err = validaLabs(j); if (err.length) { $('labsEst').innerHTML = esc(t('No se ha cargado: {0} problema(s).', err.length)) + '<br><code>' + esc(err.slice(0, 8).join(' · ')) + '</code>'; return; }
    await kv('readwrite', s => s.put(j, 'labs_custom')); aplicaLabs(j); toast(t('Textos cargados y validados.')); pintaProf(); };
  $('btnLabsReset').onclick = async () => { await kv('readwrite', s => s.delete('labs_custom')); location.reload(); };
  const A = AGR;
  $('profRegistros').innerHTML = `<h3>${ico('chart')} ${esc(t('Registros del alumnado'))}</h3><p>${esc(t('Carga los ficheros JSON que el alumnado te haya entregado voluntariamente. Se analizan aquí mismo; no se envían a ningún sitio.'))}</p>
    <div class="actions"><label class="btn btn-primary" for="regUp">${ico('upload')}${esc(t('Cargar registros (JSON)'))}</label><input type="file" id="regUp" accept=".json,application/json" multiple hidden><button class="btn btn-ghost" type="button" id="btnDicc2">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnPy">${esc(t('Script de análisis (Python)'))}</button></div>
    ${A ? `<div class="fa-read"><div><small>${esc(t('Registros válidos'))}</small><b>${A.n}</b></div><div><small>${esc(t('Pre medio'))}</small><b>${A.pre ?? '—'} %</b></div><div><small>${esc(t('Post medio'))}</small><b>${A.post ?? '—'} %</b></div><div><small>${esc(t('Ganancia media (n)'))}</small><b>${A.g ?? '—'} (${A.nG})</b></div></div>${A.descartados ? `<p class="aviso">${esc(t('{0} fichero(s) descartados por no tener el formato del registro.', A.descartados))}</p>` : ''}
      <h4>${esc(t('Propuestas de mejora (las decide el profesorado)'))}</h4><ul>${A.propuestas.map(p => `<li>${esc(t({dificil: 'Revisar «{0}»: solo acierta el {1} %; puede ser confuso o necesitar más práctica.', facil: '«{0}» lo acierta el {1} %: quizá conviene subir la dificultad.', discrimina: '«{0}» discrimina poco (r = {1}): revisa si mide lo mismo que el resto.', tema: 'El tema {0} tiene un dominio medio del {1} %: refuérzalo en clase.'}[p.tipo], p.k, p.tipo === 'discrimina' ? fmtN(p.v) : pct(p.v)))}</li>`).join('') || `<li>${esc(t('Sin propuestas con los datos actuales (hacen falta al menos 3–5 estudiantes por reto).'))}</li>`}</ul>
      <div class="fa-tw"><table><thead><tr><th>${esc(t('Reto'))}</th><th>n</th><th>${esc(t('Intentos'))}</th><th>${esc(t('Dificultad (p)'))}</th><th>${esc(t('Discriminación (r)'))}</th></tr></thead><tbody>${Object.entries(A.items).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.n}</td><td>${x.intentos}</td><td>${x.p ?? '—'}</td><td>${x.disc ?? '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button class="btn btn-ghost" type="button" id="btnAgrCsv">${esc(t('Descargar la tabla (CSV)'))}</button></div>` : ''}
    <p class="help">${esc(t('La app produce el conjunto de datos y el análisis descriptivo; no produce por sí sola evidencia publicable. Para publicar: aprobación del OEP de la UMH, consentimiento informado, RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.'))}</p>`;
  $('regUp').onchange = async e => { const out = []; for (const f of e.target.files) { try { out.push(JSON.parse(await f.text())); } catch { out.push(null); } } AGR = agrega(out); pintaProf(); };
  $('btnDicc2').onclick = descargaDicc;
  $('btnPy').onclick = () => dl('umh8709_analisis.py', SCRIPT_PY, 'text/x-python');
  if ($('btnAgrCsv')) $('btnAgrCsv').onclick = () => dl('umh8709_retos.csv', csvDe(['reto', 'n', 'intentos', 'p', 'r'], Object.entries(AGR.items).map(([k, x]) => [k, x.n, x.intentos, x.p, x.disc])), 'text/csv;charset=utf-8');
}
$('btnProf').onclick = () => go(HPROF);
const SCRIPT_PY = `#!/usr/bin/env python3
"""umh8709: análisis descriptivo de los registros anónimos (solo biblioteca estándar).
Uso:  python3 umh8709_analisis.py carpeta_con_los_json  [salida.csv]
Calcula, por estudiante, el acierto en predicciones (pre) y práctica (post) y la ganancia de Hake;
por reto, la dificultad (p) y la discriminación (correlación ítem-resto). Es descriptivo: para publicar
hacen falta aprobación ética (OEP de la UMH), consentimiento informado y, idealmente, prerregistro (OSF)."""
import json, sys, pathlib, csv, statistics as st
def pearson(x, y):
    if len(x) < 3: return None
    mx, my = st.mean(x), st.mean(y); sxy = sum((a-mx)*(b-my) for a, b in zip(x, y)); sx = sum((a-mx)**2 for a in x); sy = sum((b-my)**2 for b in y)
    return round(sxy/(sx*sy)**0.5, 2) if sx and sy else None
regs = []
for f in sorted(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').glob('*.json')):
    try:
        j = json.loads(f.read_text(encoding='utf-8'))
        if j.get('esquema') == 'umh8709-registro' and not j.get('demo'): regs.append(j)
    except Exception as e: print('descartado', f.name, e)
print('registros válidos:', len(regs))
res = [r.get('resumen', {}) for r in regs]
for k in ('pre', 'post', 'g'):
    v = [x[k] for x in res if isinstance(x.get(k), (int, float))]
    if v: print(f'{k}: media {st.mean(v):.2f}  DE {st.pstdev(v):.2f}  n {len(v)}')
est = []
for r in regs:
    m = {}
    for e in r['eventos']:
        if e.get('v') == 'respuesta': m.setdefault(e['lab'] + '.' + e['pl'], []).append(1 if e.get('ok') else 0)
    est.append(m)
claves = sorted({k for m in est for k in m}); filas = []
for k in claves:
    con = [m for m in est if k in m]; it = [st.mean(m[k]) for m in con]
    resto = [st.mean([v for kk, vv in m.items() if kk != k for v in vv]) if len(m) > 1 else None for m in con]
    par = [(a, b) for a, b in zip(it, resto) if b is not None]
    filas.append([k, len(con), round(st.mean(it), 2), pearson([a for a, _ in par], [b for _, b in par])])
out = sys.argv[2] if len(sys.argv) > 2 else 'umh8709_retos.csv'
with open(out, 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh, delimiter=';'); w.writerow(['reto', 'n', 'p', 'r']); w.writerows(filas)
print('tabla por reto en', out)
`;

/* ══ EJEMPLO (sin clave): un estudiante ficticio con progreso, para ver la ruta y el progreso en marcha ══ */
function estadoDemo() {
  const D = nuevoS(); D.pid = 'demo'; const ahora = Date.now(), dia = 864e5; let ts = ahora - 6 * dia;
  const plan = {calib: [false, true, true, false, true, true], uv: [false, true, false, true], cromato: [true, true, true, true, false], matriz: [false, false, true], reologia: [true, true, true, true]};
  Object.entries(plan).forEach(([id, rs]) => {
    const pre = nuevoReto(id, 'pre', hashStr('demo|' + id)), Lb = D.labs[id] = {fase: 3, pre: {resp: null, ok: rs[0], conf: 2, ts}, preResp: null, preConf: 2, exp: 4, expl: {texto: '…', conceptos: []}, cur: null, post: [], sim: {}, ultimaPl: null};
    D.hist.push({tema: pre.tema, ok: rs[0], G: adivina(pre), ts}); D.log.push({ts, v: 'respuesta', lab: id, pl: 'pre', tema: pre.tema, ok: rs[0], pre: true});
    rs.slice(1).forEach((ok, i) => { ts += 3 * 3600e3; const pl = PLANTILLAS[id][i % PLANTILLAS[id].length], r = nuevoReto(id, pl, hashStr('demo|' + id + i)); D.hist.push({tema: r.tema, ok, G: adivina(r), ts}); Lb.post.push({pl, ok, ts}); D.cajas[id + '.' + pl] = {caja: cajaNueva(D.cajas[id + '.' + pl]?.caja, ok), ts}; D.log.push({ts, v: 'respuesta', lab: id, pl, tema: r.tema, ok, pre: false}); });
  });
  D.labs.norma = {fase: 1, pre: {resp: 0, ok: true, conf: 3, ts}, preResp: 0, preConf: 3, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null};
  return D;
}
async function entraDemo() { if (!MODO_DEMO) await guardaYa(); MODO_DEMO = true; S = estadoDemo(); $('demoBar').hidden = false; go(1); toast(t('Ejemplo de demostración, sin usar la IA')); }
async function saleDemo() { MODO_DEMO = false; S = {...nuevoS(), ...((await cargaEstado('main')) || {})}; $('demoBar').hidden = true; go(0); }
$('btnEjemplo').onclick = entraDemo; $('btnSalirDemo').onclick = saleDemo;

/* ══ textos del profesorado guardados en este navegador ══ */
let LABS_PROPIO = false;
function aplicaLabs(j) { Object.keys(LABS).forEach(k => { LABS[k] = j[k]; }); LABS_PROPIO = true; }
function pintaRefs() { $('refs').innerHTML = REFS.map(r => `<li>${esc(r.txt)}${r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : ''}</li>`).join(''); }

/* barra inferior: en los laboratorios, «siguiente» vuelve a la ruta */
$('navNext').onclick = () => { if (step === HPROF) return go(0); if (esHub(step)) return go(1); go(step === STEPS.length - 1 ? 0 : step + 1); };

/* ── arranque: inglés por defecto (decisión del proyecto), salvo que la persona haya elegido otro idioma o venga ?lang= ── */
(async () => {
  try { if (!localStorage.getItem(APP + '_lang')) localStorage.setItem(APP + '_lang', 'en'); } catch {}
  try { const j = await kv('readonly', s => s.get('labs_custom')); if (j && !validaLabs(j).length) aplicaLabs(j); } catch {}
  const p = await cargaEstado('main'); if (p && p.v === 1) S = {...nuevoS(), ...p};
  iniciaUI(); pintaRefs(); window.addEventListener('langchange', pintaRefs);
  const q = new URLSearchParams(location.search).get('lab'); const i = MISIONES.findIndex(m => m.id === q);
  go(i >= 0 ? H0 + i : 0);
})();
