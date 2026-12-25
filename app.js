import { pide, foto, mensaje, elige } from './local.js';
import { rey, trio, cielo, ruleta, rosconCarga, ruletaFina, caja, camiseta, icono, nombres, nombreRey } from './dibujos.js';

const app = document.getElementById('app'), base = location.pathname.replace(/\/$/, '');
const params = new URLSearchParams(location.search), CALMA = matchMedia('(prefers-reduced-motion:reduce)').matches;
let PRUEBA = params.has('prueba');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, d = app) => d.querySelector(s);
let D, F, vez = 0, respuestas = [], limpiar = () => {};

function pinta(clase, html) {
  limpiar(); limpiar = () => {};
  app.innerHTML = `<section class="pantalla ${clase}">${html}</section>`;
  scrollTo(0, 0);
  return $('.pantalla');
}
function avisa(t) {
  document.querySelector('.aviso')?.remove();
  const d = document.createElement('div'); d.className = 'aviso'; d.setAttribute('role', 'status'); d.textContent = t;
  document.body.append(d); setTimeout(() => d.remove(), 3200);
}

// ---------- sonido (sintetizado, sin archivos) ----------
let ac, mudo = localStorage.getItem('mudo') === '1';
function nota(f, dur = .12, tipo = 'triangle', vol = .14, cuando = 0) {
  if (mudo) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + cuando;
    o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch {}
}
const son = {
  toque: () => nota(520, .1), clic: () => nota(1500, .03, 'square', .035), chas: () => { nota(2400, .07, 'sawtooth', .05); nota(3300, .09, 'square', .035, .06); },
  ups: () => { nota(330, .25); nota(247, .4, 'triangle', .14, .2); }, sello: () => { nota(110, .2, 'square', .16); nota(660, .3, 'triangle', .1, .12); },
  fanfarria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { nota(f, .34, 'triangle', .15, i * .13); nota(f / 2, .34, 'sine', .1, i * .13); }),
};
const vibra = (p) => { try { navigator.vibrate?.(p); } catch {} };
function botonSonido() {
  const b = document.createElement('button'); b.className = 'sonido';
  const p = () => { b.setAttribute('aria-label', mudo ? 'Activar sonido' : 'Quitar sonido'); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z" fill="#fffaf0"/>${mudo ? '<path d="m17 9 5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6M20 6q4 6 0 12"/>'}</svg>`; };
  b.onclick = () => { mudo = !mudo; localStorage.setItem('mudo', mudo ? '1' : '0'); p(); if (!mudo) son.toque(); };
  p(); document.body.append(b);
}

// ---------- confeti ----------
function confeti(n = 170) {
  if (CALMA) return;
  document.getElementById('confeti')?.remove();
  const c = document.createElement('canvas'), k = Math.min(devicePixelRatio, 2), x = c.getContext('2d'); c.id = 'confeti';
  c.width = innerWidth * k; c.height = innerHeight * k; x.scale(k, k); document.body.append(c);
  const col = ['#fffaf0', D.color.acento, D.color.claro, '#ffd166', '#3f9d4f'];
  const ps = Array.from({ length: n }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * .55, vx: (Math.random() - .5) * 17, vy: -7 - Math.random() * 17, r: Math.random() * 6, vr: (Math.random() - .5) * .3, t: 6 + Math.random() * 8, c: col[i % 5] }));
  const ini = performance.now(); let antes = ini;
  (function f(t) {
    const d = Math.min((t - antes) / 16.7, 3); antes = t;
    x.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) { p.vy += .36 * d; p.vx *= .985; p.x += p.vx * d; p.y += Math.min(p.vy, 5) * d; p.r += p.vr * d; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 2)); x.fillStyle = p.c; x.fillRect(-p.t / 2, -p.t / 3, p.t, p.t * .66); x.restore(); }
    t - ini < 5500 && c.isConnected ? requestAnimationFrame(f) : c.remove();
  })(ini);
}

// ---------- 0. todavía no se puede abrir ----------
const miles = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, '.');
let desfase = 0, intentos = 0, malas = 0;
const reloj = () => Date.now() + desfase;
const minutosJuntos = () => Math.floor((reloj() - Date.parse(D.juntosDesde)) / 60000);
const azar = (l, n) => l[n % l.length];
function cuentaAtras() {
  const caja = $('.cuenta'); if (!caja) return;
  const s = Math.max(0, Math.ceil((Date.parse(D.abre) - reloj()) / 1000)), v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60], t = ['día', 'hora', 'minuto', 'segundo'];
  caja.innerHTML = v.map((x, i) => `<div><b>${String(x).padStart(2, '0')}</b><span>${t[i]}${x === 1 ? '' : 's'}</span></div>`).join('');
  document.querySelectorAll('.minutos').forEach((e) => { e.textContent = miles(minutosJuntos()); });
}
// Mira si ya se ha abierto: al llegar a cero, o antes si se desbloquea desde el panel.
async function vigila() {
  const d = await pide('datos').catch(() => null);
  if (!d) return;
  if (d.bloqueado) { desfase = Date.parse(d.ahora) - Date.now(); return; }
  clearInterval(tic); clearInterval(toc); D = d; portada(); son.fanfarria(); confeti(220); avisa('¡Ya se puede abrir!');
}
let tic, toc;
function bloqueo() {
  if (!tic) {
    desfase = Date.parse(D.ahora) - Date.now(); let pedido = 0;
    tic = setInterval(() => { cuentaAtras(); if (reloj() >= Date.parse(D.abre) && Date.now() - pedido > 2000) { pedido = Date.now(); vigila(); } }, 1000);
    toc = setInterval(() => { if (!document.hidden) vigila(); }, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && D.bloqueado) vigila(); });
  }
  pinta('portada espera', `${cielo(D.color)}<h1>${esc(D.portada)}</h1><p>${esc(D.saludo)}</p><div class="cuenta" role="timer"></div><p class="cuando">Se abre la noche del 24 al 25, a las 00:00 de España. ¿Qué quieres hacer?</p>
    <div class="vias"><button class="btn" id="esperar">Esperar como una persona normal</button><button class="btn" id="suerte">Probar suerte: 1 entre <span class="minutos"></span></button><button class="btn" id="clave">Tengo la contraseña hipermegaultrasecreta</button></div>${trio({ melchor: 'duda' })}`);
  cuentaAtras(); let n = 0;
  $('#esperar').onclick = () => { son.toque(); avisa(azar(['Muy bien. Así se hace.', '¿Ya? No. Todavía no.', '¿Y ahora? Tampoco.', 'Pulsar más veces no hace que vaya más rápido.', 'Gaspar se ha dormido esperando contigo.', 'Vete a por unas palomitas. Y deja alguna.'], n++)); };
  $('#suerte').onclick = () => { son.toque(); suerte(); };
  $('#clave').onclick = () => { son.toque(); contrasena(); };
}
function suerte() {
  const s = pinta('giro suerte', `<div class="cartel" aria-live="polite"><h2>Una casilla por cada minuto juntos</h2><p>Van <b class="minutos"></b>. Solo una abre el regalo.</p></div><div class="numero" aria-hidden="true">0.000.000</div><button class="btn" id="girar">Girar</button><button class="enlace" id="volver">Volver a la cuenta atrás</button>
    <div class="zona"><svg class="aguja" viewBox="0 0 52 70" aria-hidden="true"><path d="M26 68 5 26a23 23 0 1 1 42 0Z" fill="#fffaf0"/><circle cx="26" cy="22" r="10" fill="${D.color.base}"/></svg><div class="ruleta">${ruletaFina(D.color)}</div></div>`);
  cuentaAtras(); $('.minutos').textContent = miles(minutosJuntos());
  let ang = 0, girando = false; const disco = $('.ruleta svg'), num = $('.numero'), b = $('#girar');
  async function gira() {
    if (girando) return; girando = true; b.disabled = true; son.toque();
    const N = minutosJuntos(), sale = 2 + Math.floor(Math.random() * (N - 3)), de = ang, a = ang + 1800 + Math.random() * 360, ms = CALMA ? 200 : 4200, t0 = performance.now(); let ult = 0;
    $('.cartel').innerHTML = '<h2>Que salga, que salga…</h2><p>Los Reyes cruzan los dedos.</p>';
    await new Promise((fin) => (function f(t) {
      if (!s.isConnected) return; const x = Math.min(Math.max(t - t0, 0) / ms, 1), e = 1 - (1 - x) ** 4; ang = de + (a - de) * e; disco.style.transform = `rotate(${ang}deg)`;
      if (t - ult > 40 + x * x * 260) { ult = t; num.textContent = miles(1 + Math.random() * N); son.clic(); }
      x < 1 ? requestAnimationFrame(f) : fin();
    })(t0));
    intentos++; num.textContent = miles(sale); son.ups(); vibra([40, 60, 40]);
    const [h, p] = azar([
      ['¡Uy! Por uno', `El bueno era el ${miles(sale + 1)}. Qué rabia, ¿eh?`],
      ['Has fallado', 'Ese número lo tenía pedido Deercito.'],
      ['Tampoco', 'Melchor dice que no vale, que has soplado.'],
      ['Casi, casi', `Buscábamos el ${miles(sale - 1)}. Te has pasado por uno.`],
      ['Nada', 'Ese minuto lo pasaste dormida viendo una peli.'],
      ['Ese no es', 'Era justo el de al lado. El otro lado.'],
      ['Has fallado otra vez', 'Los camellos ya están haciendo apuestas.'],
      ['No ha podido ser', 'Ese minuto estabas robando patatas.'],
    ], intentos - 1);
    $('.cartel').innerHTML = `<h2>${h}</h2><p>${p} Intento ${miles(intentos)} de ${miles(N)}.</p>`;
    girando = false; b.disabled = false; b.textContent = 'Intentarlo otra vez';
  }
  b.onclick = gira; $('.ruleta').onclick = gira; $('#volver').onclick = () => { son.toque(); bloqueo(); };
}
function contrasena() {
  pinta('secreta', `<div class="busto">${rey('baltasar', 'duda')}</div><form class="tarjeta"><h2>¿Contraseña?</h2><p id="dice" aria-live="polite">Baltasar vigila la puerta. Dísela bajito.</p><label for="cl">Contraseña hipermegaultrasecreta<input id="cl" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80" enterkeyhint="go"></label><button class="btn">Abrir la puerta</button></form><button class="enlace" id="volver">Volver a la cuenta atrás</button>`);
  $('#volver').onclick = () => { son.toque(); bloqueo(); };
  $('form').onsubmit = async (e) => {
    e.preventDefault(); const v = $('#cl').value.trim(), dice = (t) => { $('#dice').textContent = t; }; if (!v) return dice('Baltasar no ha oído nada.');
    const r = await pide('clave', { clave: v }).catch(() => null); if (!$('#dice')) return;
    if (!r) return dice('No hay conexión con Oriente. Prueba otra vez.');
    if (r.correcta) { son.fanfarria(); confeti(80); $('.busto').innerHTML = rey('baltasar', 'risa'); dice('¡Contraseña correcta! Pero no se puede. La sabías, muy bien, y el 25 te abrimos igual que a todo el mundo.'); }
    else { malas++; son.ups(); vibra(60); $('.tarjeta').animate([{ transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'none' }], { duration: 90, iterations: 3 }); dice(malas % 3 === 0 ? D.pista : azar(['Esa no es. Y Baltasar ha puesto mala cara.', 'No. Eso es la clave del wifi.', 'Ni parecido. Los camellos se están riendo.', 'Casi. Bueno, no. Ni casi.'], malas - 1)); $('#cl').select(); }
  };
}

// ---------- 1. portada ----------
function portada() {
  if (F) { D = F; tinta(); }
  const sigue = F && !PRUEBA ? Number(localStorage.getItem('turno')) || 0 : 0, t = F?.turnos[sigue];
  pinta('portada', `${cielo(D.color)}<h1>${esc(D.portada)}</h1><p>${esc(D.saludo)}</p><button class="btn" id="empezar">Empezar</button>${sigue && t ? `<button class="enlace" id="sigue">Seguir por el turno de ${esc(t.nombre)}</button>` : ''}${trio()}`);
  precarga(); $('#empezar').onclick = () => { son.toque(); fotos(); };
  if ($('#sigue')) $('#sigue').onclick = () => { son.toque(); turno(sigue); };
}
function tinta() {
  const r = document.documentElement.style; for (const [k, v] of Object.entries(D.color)) r.setProperty('--' + k, v);
  r.setProperty('--sombra', D.color.hondo + '99'); document.body.style.background = D.color.base;
  document.querySelector('meta[name=theme-color]').content = D.color.base;
}
// Página conjunta: cada turno usa los colores, preguntas y regalo de su persona.
function turno(i) {
  vez = i; D = { ...F, ...F.turnos[i], cupones: null }; tinta();
  if (!PRUEBA) localStorage.setItem('turno', i);
  pinta('portada', `${cielo(D.color)}<h1>${esc(D.portada)}</h1><p>${esc(D.saludo)}</p><button class="btn" id="empezar">Estoy listo</button>${trio()}`);
  $('#empezar').textContent = 'Vamos allá'; $('#empezar').onclick = () => { son.toque(); quiz(0); };
}
function despedida() {
  D = F; tinta(); localStorage.removeItem('turno');
  pinta('portada', `${cielo(D.color)}<h1>${esc(F.despedida.titulo)}</h1><p>${esc(F.despedida.texto)}</p><button class="enlace" id="otra">Repetirlo desde el principio</button>${trio({ gaspar: 'risa', melchor: 'risa', baltasar: 'risa' })}`);
  son.fanfarria(); confeti(240); $('#otra').onclick = portada;
}

// ---------- 2. fotos ----------
// Una detrás de otra y desde la portada, para que las primeras lleguen antes.
let cargando;
const listas = [];
function precarga() {
  const { fotos: n, videos } = F || D;
  cargando ||= (async () => {
    for (let i = 0; i < n; i++) {
      if (videos.includes(i)) { await fetch(`${foto(i)}`).then((r) => r.blob()).catch(() => {}); continue; }
      const im = new Image(); im.src = `${foto(i)}`; listas.push(im); await im.decode().catch(() => {});
    }
  })();
}
function fotos() {
  const total = Math.max(D.fotos, D.textos.length, 1), DUR = total > 12 ? 4200 : 5000;
  const s = pinta('historia', `<div class="barras">${'<i></i>'.repeat(total)}</div><div class="monton"></div><h2 class="pie" aria-live="polite"></h2><button class="btn fin" id="sig">Siguiente</button>`);
  s.style.setProperty('--t', DUR + 'ms');
  precarga();
  const texto = (n) => D.textos[n]?.texto ?? D.textos[n] ?? '';
  let i = -1, reloj, queda = DUR, desde;
  const corre = () => { if (CALMA) return; clearTimeout(reloj); desde = Date.now(); reloj = setTimeout(() => i < total - 1 && ve(i + 1), queda); };
  // Zoom a golpes, estilo meme: tres tirones y cambio de frase al llegar a la cara.
  async function acerca(f, z) {
    const img = f.querySelector('img'); if (!img) return;
    const marco = document.createElement('div'); marco.className = 'marco'; img.replaceWith(marco); marco.append(img);
    const lim = (v, e) => Math.min(0, Math.max(100 - 100 * e, 50 - v * e));
    await img.decode().catch(() => {}); await espera(2000);
    for (const [e, tono] of [[2.5, 196], [5, 185], [10, 131]]) {
      if (!f.isConnected || f !== $('.monton')?.lastElementChild) return;
      img.style.transform = `translate(${lim(z.x, e)}%,${lim(z.y, e)}%) scale(${e})`;
      nota(tono, e === 10 ? 1.1 : .3, 'sawtooth', .1); nota(tono / 2, e === 10 ? 1.3 : .3, 'square', .06); vibra(e === 10 ? 120 : 40);
      if (e === 10) $('.pie').textContent = z.texto;
      await espera(520);
    }
  }
  function ve(n) {
    if (n >= total) return F ? turno(0) : quiz(0);
    i = Math.max(0, n); queda = D.textos[i]?.zoom ? 7500 : Math.max(DUR, 1900 + texto(i).length * 58); s.style.setProperty('--t', queda + 'ms');
    [...$('.barras').children].forEach((b, j) => { b.className = ''; void b.offsetWidth; b.className = j < i ? 'ya' : j === i ? 'va' : ''; });
    const m = $('.monton'); while (m.children.length > i || m.children.length > 4) m.firstChild.remove();
    const f = document.createElement('div'); f.className = 'foto'; f.style.setProperty('--g', [-3, 2.5, -1.5, 3.5][i % 4] + 'deg');
    f.innerHTML = D.videos.includes(i) ? `<video src="${foto(i)}" muted autoplay loop playsinline aria-label="${esc(texto(i) || 'Vídeo')}"></video>` : i < D.fotos ? `<img src="${foto(i)}" alt="${esc(texto(i) || `Foto ${i + 1}`)}">` : `<div class="hueco"><span>Aquí va una foto vuestra</span>${rey(nombres[i % 3], 'risa')}</div>`;
    m.append(f); const v = f.querySelector('video'); if (v) { v.muted = true; v.play().catch(() => {}); } $('.pie').textContent = texto(i); $('.pie').classList.toggle('larga', texto(i).length > 58); const z = D.textos[i]?.zoom; if (z) acerca(f, z); $('#sig').textContent = i === total - 1 ? (F ? 'Que empiecen los turnos' : 'Al interrogatorio') : 'Siguiente';
    // El tiempo empieza a contar cuando la foto ya se ve.
    const im = f.querySelector('img'), yo = i, sigue = () => { if (i !== yo || !f.isConnected) return; s.classList.remove('quieto'); corre(); };
    if (im && !im.complete) { clearTimeout(reloj); s.classList.add('quieto'); desde = Date.now(); im.onload = im.onerror = sigue; } else corre();
  }
  s.onclick = (e) => { if (e.target.id !== 'sig' && i === total - 1 && e.clientX > innerWidth / 3) return; son.toque(); ve(e.target.id !== 'sig' && e.clientX < innerWidth / 3 ? i - 1 : i + 1); };
  s.onpointerdown = () => { clearTimeout(reloj); queda -= Date.now() - desde; s.classList.add('quieto'); };
  s.onpointerup = s.onpointercancel = () => { const im = $('.monton')?.lastElementChild?.querySelector('img'); if (im && !im.complete) return; s.classList.remove('quieto'); queda = Math.max(queda, 300); corre(); };
  limpiar = () => clearTimeout(reloj);
  ve(0);
}

// ---------- 3. cuestionario ----------
function quiz(i) {
  if (i === 0) respuestas = [];
  const p = D.preguntas[i], k = nombres[i % 3];
  if (!p) return carga();
  pinta('quiz', `<div class="barras">${D.preguntas.map((_, j) => `<i class="${j <= i ? 'ya' : ''}"></i>`).join('')}</div><div class="busto">${rey(k, 'duda')}</div>
    <div class="ficha"><small>${nombreRey(k)} pregunta</small><h2 id="preg">${esc(p.texto)}</h2></div>
    <div class="opciones">${p.opciones.map((o) => `<button class="op">${esc(o.texto)}</button>`).join('')}</div><button class="btn fin" id="sig" hidden>${i === D.preguntas.length - 1 ? 'Ver el veredicto' : 'Siguiente'}</button>`);
  const ops = [...app.querySelectorAll('.op')];
  ops.forEach((b, j) => b.onclick = () => {
    son.toque(); vibra(15); respuestas[i] = p.opciones[j].corto || p.opciones[j].texto;
    ops.forEach((x) => { x.disabled = true; x.classList.add(x === b ? 'si' : 'no'); });
    $('.busto').innerHTML = rey(k, 'risa');
    $('.ficha').innerHTML = `<small>${nombreRey(k)} responde</small><h2 class="reaccion" tabindex="-1">${esc(p.opciones[j].reaccion)}</h2>`;
    $('.reaccion').focus({ preventScroll: true });
    const s = $('#sig'); s.hidden = false; s.onclick = () => { son.toque(); quiz(i + 1); }; s.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
}

// ---------- 4. cargando ----------
async function carga() {
  const s = pinta('carga', `<h2>Buscando tu regalo</h2><div class="disco">${rosconCarga()}<span class="cifra">0%</span></div><p aria-live="polite"></p>`);
  const di = (i) => respuestas[i] ? `«${respuestas[i]}»` : 'tus respuestas';
  const pasos = [[14, 'Leyendo tus respuestas en voz alta, con voces.'], [33, `Melchor ha subrayado ${di(0)}. Dos veces.`], [52, `Gaspar no se cree lo de ${di(2)}.`], [71, 'Consultando con los camellos.'], [88, `Baltasar vota a tu favor por ${di(4)}.`], [99, 'Quitándole el precio.'], [99, 'Falta un uno por ciento. Es que alguien se ha comido el roscón.'], [100, 'Hecho. Pero lo vas a sortear tú.']];
  let v = 0;
  for (const [hasta, t] of pasos) {
    if (!s.isConnected) return;
    $('p', s).textContent = t;
    while (v < hasta) { v++; $('.cifra', s).textContent = v + '%'; $('#arco', s).setAttribute('stroke-dasharray', `${v} 100`); if (v % 6 === 0) son.clic(); await espera(38); }
    await espera(hasta >= 99 ? 1900 : 1250);
  }
  if (s.isConnected) giro();
}

// ---------- 5. ruleta-roscón (siempre acaba en el misterioso) ----------
function giro() {
  const casi = Math.max(0, D.premios.findIndex((p) => p.casi)), premios = [...D.premios];
  premios.splice(casi, 0, { texto: 'Regalo\nmisterioso', icono: 'misterio', ...D.premioReal, misterio: true });
  const iM = casi, iT = casi + 1, paso = 360 / premios.length, tocho = premios[iT].texto.replaceAll('\n', ' ');
  const s = pinta('giro', `<div class="cartel" aria-live="polite"><h2>Gira el roscón</h2><p>Lo que salga, es tuyo. Palabra de Rey.</p></div><button class="btn" id="girar">Girar</button>
    <div class="zona"><svg class="aguja" viewBox="0 0 52 70" aria-hidden="true"><path d="M26 68 5 26a23 23 0 1 1 42 0Z" fill="#fffaf0"/><circle cx="26" cy="22" r="10" fill="${D.color.base}"/></svg><div class="ruleta">${ruleta(premios.map((p) => ({ ...p, texto: esc(p.texto) })), D.color)}</div></div>`);
  const disco = $('.ruleta svg'), aguja = $('.aguja'), cartel = $('.cartel'), b = $('#girar');
  let ang = -paso * 1.5, ultimo = null, girando = false;
  const pon = (a) => {
    ang = a; disco.style.transform = `rotate(${a}deg)`;
    const seg = Math.floor(a / paso + .5);
    if (ultimo !== null && seg !== ultimo) { son.clic(); vibra(6); aguja.animate([{ transform: 'rotate(-20deg)' }, { transform: 'none' }], 140); }
    ultimo = seg;
  };
  const anima = (a, ms, curva) => new Promise((fin) => {
    const de = ang, t0 = performance.now();
    (function f(t) { if (!s.isConnected) return; const x = Math.min(Math.max(t - t0, 0) / ms, 1); pon(de + (a - de) * curva(x)); x < 1 ? requestAnimationFrame(f) : fin(); })(t0);
  });
  const texto = (h, p) => { cartel.innerHTML = `<h2>${esc(h)}</h2><p>${esc(p)}</p>`; };
  pon(ang);
  async function gira() {
    if (girando) return; girando = true; b.disabled = true; son.toque(); texto('Que gire, que gire', 'Los Reyes no miran. Bueno, miran un poco.');
    const borde = 360 * 8 - iT * paso + paso / 2, frena = (x) => 1 - (1 - x) ** 4, suave = (x) => x * x * (3 - 2 * x);
    await anima(borde - 3.5, CALMA ? 300 : 7000, frena);
    texto(`¡${tocho}!`, 'No puede ser. Espera, que se mueve…'); nota(784, .3); vibra(60); await espera(1500);
    await anima(borde - 1, 500, suave); await anima(borde - 2, 350, suave); await espera(500);
    await anima(360 * 8 - iM * paso - 5, 1300, suave); await anima(360 * 8 - iM * paso - 8, 400, suave);
    son.ups(); vibra([40, 60, 40]);
    texto(premios[iM].texto.replaceAll('\n', ' '), `Casi. Lo de «${tocho}» se lo queda un camello.`);
    b.disabled = false; b.textContent = 'Ver el regalo'; b.onclick = () => { son.toque(); abrir(); };
  }
  b.onclick = gira;
  let ini; const r = $('.ruleta');
  r.onpointerdown = (e) => { ini = [e.clientX, e.clientY]; };
  r.onpointermove = (e) => { if (ini && Math.abs(e.clientX - ini[0]) > 36) { ini = null; gira(); } };
  r.onpointerup = r.onpointercancel = () => { ini = null; };
}

// ---------- 6. caja: agitar o cortar ----------
function abrir() {
  const DM = window.DeviceMotionEvent, tactil = matchMedia('(pointer:coarse)').matches, permiso = typeof DM?.requestPermission === 'function';
  const s = pinta('abrir', `<h2>Corta el lazo${tactil ? ' con el dedo' : ''}</h2><p id="como">${tactil ? 'O agita el móvil hasta que reviente.' : 'Haz clic y arrastra de lado a lado del lazo, sin soltar.'}</p>
    <div class="lona">${caja(D.color)}</div><div class="medidor" hidden><i></i></div><button class="btn" id="agitar" ${permiso && tactil ? '' : 'hidden'}>Prefiero agitarlo</button><button class="enlace" id="facil">Abrir sin más</button><svg class="trazo" aria-hidden="true"><polyline/></svg>`);
  const lona = $('.lona'), linea = $('polyline'), med = $('.medidor');
  let hecho = false, puntos = null, fuerza = 0, previo = null, quieto;
  async function abre(corte) {
    if (hecho) return; hecho = true; removeEventListener('devicemotion', mueve); clearTimeout(quieto);
    s.classList.remove('agitada'); if (!PRUEBA && (!F || vez === F.turnos.length - 1)) pide('abierto', {}).catch(() => {});
    if (corte) { $('#ra').setAttribute('height', corte + 50); $('#rb').setAttribute('y', corte); son.chas(); }
    vibra([30, 40, 90]); s.classList.add('cortada'); await espera(corte ? 700 : 350);
    s.classList.add('abierta'); son.fanfarria(); confeti(); await espera(1500);
    if (s.isConnected) (D.cupones ? cupones : regalo)();
  }
  lona.onpointerdown = (e) => { if (hecho) return; puntos = [[e.clientX, e.clientY]]; try { lona.setPointerCapture(e.pointerId); } catch {} };
  lona.onpointermove = (e) => {
    if (!puntos) return;
    puntos.push([e.clientX, e.clientY]); linea.setAttribute('points', puntos.slice(-14).join(' '));
    const c = $('.caja').getBoundingClientRect(), k = c.width / 300, cx = c.left + 150 * k, xs = puntos.map((p) => p[0]), y = (e.clientY - c.top) / k;
    if (Math.min(...xs) < cx - 26 * k && Math.max(...xs) > cx + 26 * k && y > 20 && y < 285) { puntos = null; setTimeout(() => linea.setAttribute('points', ''), 160); abre(Math.min(Math.max(y, 140), 265)); }
  };
  lona.onpointerup = lona.onpointercancel = () => { puntos = null; linea.setAttribute('points', ''); };
  function mueve(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null || hecho) return;
    if (previo) {
      const d = Math.abs(a.x - previo.x) + Math.abs(a.y - previo.y) + Math.abs(a.z - previo.z);
      if (d > 13) { fuerza = Math.min(1, fuerza + .035); med.hidden = false; s.classList.add('agitada'); if (Math.random() < .25) { nota(140 + fuerza * 240, .08, 'square', .06); vibra(20); } clearTimeout(quieto); quieto = setTimeout(() => s.classList.remove('agitada'), 260); }
      else fuerza = Math.max(0, fuerza - .003);
      $('i', med).style.transform = `scaleX(${fuerza})`; if (fuerza >= 1) abre();
    }
    previo = { x: a.x, y: a.y, z: a.z };
  }
  if (!permiso) addEventListener('devicemotion', mueve);
  $('#agitar').onclick = async () => {
    let ok = false; try { ok = await DM.requestPermission() === 'granted'; } catch {}
    if (!s.isConnected) return;
    $('#agitar').hidden = true;
    if (ok) { addEventListener('devicemotion', mueve); med.hidden = false; $('#como').textContent = '¡Ahora! Agita el móvil con ganas.'; }
    else $('#como').textContent = 'El móvil no deja agitarlo. Corta el lazo de lado a lado.';
  };
  $('#facil').onclick = () => abre(200);
  limpiar = () => { removeEventListener('devicemotion', mueve); clearTimeout(quieto); };
}

// ---------- 7a. regalo ----------
function regalo() {
  const g = D.regalo;
  pinta('regalo', `${trio({ gaspar: 'risa', melchor: 'risa', baltasar: 'risa' })}<div class="tarjeta ${g.camiseta ? 'ancha' : ''}">${g.camiseta ? `<div class="par">${g.foto ? `<div class="foto"><img src="${base}/regalo/${esc(D.id || '')}" alt=""></div>` : ''}${camiseta(g.camiseta)}</div>` : ''}<h1>${esc(g.titulo)}</h1><p>${esc(g.texto)}</p>${g.pista ? `<p class="pista">${esc(g.pista)}</p>` : ''}<h3>${esc(g.firma)}</h3></div>${F ? `<button class="btn" id="otra">${F.turnos[vez + 1] ? `Turno de ${esc(F.turnos[vez + 1].nombre)}` : 'Terminar'}</button>` : '<button class="enlace" id="otra">Repetirlo desde el principio</button>'}`);
  $('#otra').onclick = !F ? portada : () => { son.toque(); F.turnos[vez + 1] ? turno(vez + 1) : despedida(); };
}

// ---------- 7b. cupones ----------
const dia = (iso) => new Date(iso.length === 10 ? iso + 'T12:00' : iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
function cupones() {
  const g = D.regalo; let firma = '', recien = null;
  pinta('cupones', `<h1>${esc(g.titulo)}</h1><p>${esc(g.texto)}</p><p id="cuenta"></p>${PRUEBA ? '<button class="enlace" id="manana">Prueba: pasar al día siguiente</button>' : ''}<div class="lista"></div><h3>${esc(g.firma)}</h3><button class="enlace" id="otra">Volver a abrir el regalo</button><dialog aria-labelledby="dt"><form class="dentro"></form></dialog>`);
  $('#otra').onclick = portada;
  const dlg = $('dialog');
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  const pone = (d) => { D.cupones = d.cupones; D.rasca = d.rasca; };
  const falta = () => { const t = Math.max(0, Math.ceil((Date.parse(D.rasca.siguiente) - Date.parse(D.rasca.ahora) - (Date.now() - D.rasca.visto)) / 1000)); return [t / 3600, (t / 60) % 60, t % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':'); };
  function cuenta() {
    const r = D.rasca; if (!$('#cuenta')) return; r.visto ??= Date.now();
    $('#cuenta').innerHTML = `<b>${!r.quedan ? 'Los has rascado todos.' : r.puede ? (r.hoy > 1 ? `Hoy puedes rascar ${r.hoy}. Elige.` : 'Hoy te toca rascar uno. Elige.') : `Siguiente rasca en ${falta()}`}</b>`;
  }
  function lista() {
    cuenta();
    const f = JSON.stringify([D.cupones, D.rasca.puede]); if (f === firma) return; firma = f;
    $('.lista').innerHTML = D.cupones.map((c) => {
      if (c.estado === 'tapado') return `<button class="cupon tapado ${D.rasca.puede ? '' : 'cerrado'}" data-pos="${c.pos}"><span class="lado"><svg viewBox="0 0 72 72" style="--a:var(--hondo);--c:#fffaf0;--t:var(--base)">${icono(D.rasca.puede ? 'misterio' : 'candado')}</svg></span><span class="cu"><h3>${D.rasca.puede ? 'Rasca aquí' : 'Bloqueado'}</h3><p>${D.rasca.puede ? '¿Qué habrá debajo?' : 'Uno al día, sin prisa.'}</p></span></button>`;
      const u = c.estado !== 'disponible';
      return `<button class="cupon ${u ? 'usado' : ''}" data-id="${esc(c.id)}"><span class="lado"><svg viewBox="0 0 72 72" style="--a:var(--hondo);--c:#fffaf0;--t:var(--base)">${icono(c.icono)}</svg></span><span class="cu"><h3>${esc(c.titulo)}</h3><p>${esc(c.texto)}</p>${u ? `<span class="est">${c.estado === 'disfrutado' ? 'Disfrutado' : c.fecha ? `Pedido para el ${dia(c.fecha)}` : `Canjeado el ${dia(c.canjeado_en)}`}</span>` : '<span class="est">Toca para canjear</span>'}</span>${u ? `<span class="sello ${recien === c.id ? 'nuevo' : ''}">${c.estado === 'disfrutado' ? 'Hecho' : 'Canjeado'}</span>` : ''}</button>`; }).join('');
    recien = null;
  }
  async function pideRasca(pos) {
    if (!PRUEBA) return pide('rascar', { pos });
    const vistos = D.cupones.filter((c) => c.id).map((c) => c.id), libres = D.todos.filter((c) => !vistos.includes(c.id));
    const c = libres.find((x) => x.id === elige(vistos));
    return { cupones: D.cupones.map((x) => (x.pos === pos ? { pos, estado: 'disponible', ...c } : x)), rasca: { ...D.rasca, puede: D.rasca.hoy > 1, hoy: Math.max(0, (D.rasca.hoy || 1) - 1), quedan: D.rasca.quedan - 1 } };
  }
  function rasca(pos) {
    const f = $('form', dlg); f.onsubmit = (e) => e.preventDefault();
    f.innerHTML = '<h2 id="dt">Rasca con ganas</h2><div class="boleto"><div class="premio" aria-live="polite"></div><canvas></canvas></div><p class="error" role="alert" hidden></p><button type="button" class="enlace" id="todo">Descubrir sin rascar</button><button type="button" class="enlace" id="cerrar">Ahora no</button>';
    dlg.showModal();
    const cv = $('canvas', dlg), k = Math.min(devicePixelRatio, 2), w = cv.clientWidth, h = cv.clientHeight, x = cv.getContext('2d', { willReadFrequently: true });
    cv.width = w * k; cv.height = h * k; x.scale(k, k);
    const g = x.createLinearGradient(0, 0, w, h); ['#d9a441', '#ffe7a3', '#d9a441', '#fff0c2', '#c98f2c'].forEach((c, i) => g.addColorStop(i / 4, c)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#8a5a1255'; x.font = '20px Caprasimo, serif'; x.textAlign = 'center'; x.rotate(-.28);
    for (let j = -2; j < h / 38 + 5; j++) for (let i = -1; i < w / 84 + 2; i++) x.fillText('Reyes', i * 92 + (j % 2) * 46, j * 38); x.setTransform(k, 0, 0, k, 0, 0);
    let datos, pidiendo, fin = false, ant = null, trazos = 0;
    const trae = () => (pidiendo ||= pideRasca(pos).then((d) => {
      datos = d; const c = d.cupones[pos]; $('.premio', dlg).innerHTML = `<svg viewBox="0 0 72 72" style="--a:var(--hondo);--c:var(--claro);--t:var(--base)">${icono(c.icono)}</svg><h2>${esc(c.titulo)}</h2><p>${esc(c.texto)}</p>`;
      $('#cerrar', dlg).hidden = true;
    }).catch((e) => { pidiendo = null; ant = null; const p = $('.error', dlg); if (e.datos?.cupones) { pone(e.datos); lista(); } if (p) { p.hidden = false; p.textContent = e.datos ? e.message : 'No hay conexión. Prueba otra vez.'; } }));
    const acaba = () => {
      if (fin || !datos) return; fin = true; cv.style.opacity = 0; cv.style.pointerEvents = 'none'; son.fanfarria(); vibra([30, 40, 90]); confeti(120); pone(datos); lista();
      $('#dt', dlg).textContent = '¡Te ha tocado!'; $('#todo', dlg).hidden = true; const b = $('#cerrar', dlg); b.hidden = false; b.className = 'manten'; b.textContent = 'Guardármelo';
    };
    const punto = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const borra = (a, b) => { x.globalCompositeOperation = 'destination-out'; x.lineWidth = 46; x.lineCap = 'round'; x.beginPath(); x.moveTo(...a); x.lineTo(b[0] + .1, b[1]); x.stroke(); };
    cv.onpointerdown = (e) => { ant = punto(e); try { cv.setPointerCapture(e.pointerId); } catch {} trae(); };
    cv.onpointermove = (e) => {
      if (!ant || fin) return; const p = punto(e); if (!datos) { ant = p; return; }
      borra(ant, p); ant = p; if (++trazos % 3 === 0) nota(900 + Math.random() * 900, .03, 'sawtooth', .02);
      if (trazos % 8 === 0) { let v = 0, n = 0; for (let i = .5; i < 14; i++) for (let j = .5; j < 9; j++) { n++; if (x.getImageData(Math.floor(i * cv.width / 14), Math.floor(j * cv.height / 9), 1, 1).data[3] < 40) v++; } if (v / n > .55) acaba(); }
    };
    cv.onpointerup = cv.onpointercancel = () => { ant = null; };
    $('#todo', dlg).onclick = async () => { await trae(); acaba(); };
    $('#cerrar', dlg).onclick = () => dlg.close();
    // Si se cierra a medio rascar ya es suya: se enseña destapada en la lista.
    dlg.onclose = () => { dlg.onclose = null; if (datos && !fin) { pone(datos); lista(); } };
  }
  $('.lista').onclick = (e) => { const b = e.target.closest('.cupon'); if (!b) return; son.toque();
    if (b.dataset.id) return ficha(D.cupones.find((c) => c.id === b.dataset.id));
    if (D.rasca.puede) return rasca(Number(b.dataset.pos));
    avisa(`Uno al día. El siguiente, en ${falta()}.`);
  };
  if ($('#manana')) $('#manana').onclick = () => { D.rasca = { ...D.rasca, puede: D.rasca.quedan > 0 }; lista(); avisa('Como si fuera mañana'); };
  function ficha(c) {
    const f = $('form', dlg), cierra = '<button type="button" class="enlace" id="cerrar">Cerrar</button>';
    f.onsubmit = (e) => e.preventDefault();
    if (c.estado !== 'disponible') f.innerHTML = `<h2 id="dt">${esc(c.titulo)}</h2><p>${c.estado === 'disfrutado' ? 'Este ya lo hemos disfrutado.' : `Canjeado el ${dia(c.canjeado_en)}. Avísame para que lo prepare.`}</p>${c.estado === 'canjeado' ? `<a class="btn" target="_blank" rel="noopener" href="${esc(mensaje(c))}">Avisar por WhatsApp</a>` : ''}${c.nota ? `<p class="nota">«${esc(c.nota)}»</p>` : ''}${c.fecha ? `<p>Para el ${dia(c.fecha)}</p>` : ''}${cierra}`;
    else {
      const h = new Date(), hoy = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
      f.innerHTML = `<h2 id="dt">${esc(c.titulo)}</h2><p>${esc(c.texto)}</p><label>${esc(c.pregunta)}<textarea id="nota" maxlength="300" placeholder="Si quieres, cuéntamelo"></textarea></label><label>¿Qué día? (opcional)<input type="date" id="fecha" min="${hoy}"></label><p class="error" role="alert" hidden></p><button type="button" class="manten" id="canjea"><i></i><span>Mantén pulsado para canjear</span></button>${cierra}`;
      const b = $('#canjea', dlg); let t, env = false;
      const para = () => { clearTimeout(t); if (!env) b.classList.remove('va'); };
      const canjea = async () => {
        if (env) return; env = true; $('.manten span').textContent = 'Canjeando…';
        const cuerpo = { cupon: c.id, nota: $('#nota').value, fecha: $('#fecha').value };
        try {
          const nuevos = PRUEBA ? D.cupones.map((x) => x.id === c.id ? { ...x, estado: 'canjeado', nota: cuerpo.nota, fecha: cuerpo.fecha, canjeado_en: new Date().toISOString() } : x) : (await pide('canjear', cuerpo)).cupones;
          D.cupones = nuevos;
          dlg.close(); recien = c.id; lista(); if (!PRUEBA) ficha(D.cupones.find((x) => x.id === c.id)); son.sello(); vibra([60, 30, 120]); confeti(90); avisa(PRUEBA ? 'Modo prueba: no se ha guardado' : 'Canjeado. Ahora avísame por WhatsApp.');
        } catch (e) {
          env = false; b.classList.remove('va'); $('.manten span').textContent = 'Mantén pulsado para canjear';
          const p = $('.error'); p.hidden = false; p.textContent = e.datos ? e.message : 'No hay conexión. Prueba otra vez.'; if (e.datos?.cupones) { D.cupones = e.datos.cupones; lista(); }
        }
      };
      const pulsa = () => { b.classList.add('va'); clearTimeout(t); t = setTimeout(canjea, 900); };
      b.onpointerdown = pulsa; b.onpointerup = b.onpointerleave = b.onpointercancel = para; b.oncontextmenu = (e) => e.preventDefault();
      b.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); pulsa(); } }; b.onkeyup = para;
      b.onclick = (e) => { if (e.detail === 0 && !b.classList.contains('va')) canjea(); };
    }
    $('#cerrar', dlg).onclick = () => dlg.close(); dlg.showModal();
  }
  const refresca = async () => { if (PRUEBA || document.hidden) return; try { const d = await pide('datos'); if (d.bloqueado) return location.reload(); if (!dlg.open) { pone(d); if ($('.lista')) lista(); } } catch {} };
  const t = setInterval(refresca, 5000), t2 = setInterval(cuenta, 1000); document.addEventListener('visibilitychange', refresca);
  limpiar = () => { clearInterval(t); clearInterval(t2); document.removeEventListener('visibilitychange', refresca); };
  lista();
}

try {
  D = await pide(PRUEBA ? 'datos?prueba' : 'datos');
  if (PRUEBA && D.cupones && !D.todos) PRUEBA = false; // sin haber pasado por el panel no hay modo prueba
  if (D.turnos) F = D;
  tinta();
  botonSonido();
  if (D.bloqueado) bloqueo(); else {
  const quien = Math.max(0, F ? F.turnos.findIndex((t) => t.id === params.get('de')) : 0), enTurno = F && PRUEBA && params.has('paso') && params.get('paso') !== 'fotos';
  if (enTurno) turno(quien);
  const pasos = { fotos, quiz: () => quiz(0), carga, ruleta: giro, caja: abrir, regalo: D.cupones ? cupones : regalo };
  if (PRUEBA && Object.hasOwn(pasos, params.get('paso'))) pasos[params.get('paso')]();
  else if (D.abierto && !PRUEBA && !F) (D.cupones ? cupones : regalo)();
  else portada();
  }
} catch (e) {
  console.error(e);
  app.innerHTML = '<div class="nadie"><h1>Los camellos no llegan</h1><p>No hay conexión con Oriente. Recarga la página en un momento.</p></div>';
}
