// Copia sin servidor: descifra el contenido con la clave del enlace (lo que va tras #) y guarda el estado en este navegador.
const GUARDA = 'reyes-copia', de64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const clave = location.hash.slice(1) || localStorage.getItem('reyes-clave') || '';
const llave = await crypto.subtle.importKey('raw', de64(clave), 'AES-GCM', false, ['decrypt']).catch(() => null);
const abre = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error('No hay conexión.'); const b = await r.arrayBuffer(); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, llave, b.slice(12)); };
let C = null; const urls = [];
async function carga() {
  if (C) return; if (!llave) throw new Error('Falta la clave del enlace.');
  const c = JSON.parse(new TextDecoder().decode(await abre('c/datos.bin')));
  localStorage.setItem('reyes-clave', clave);
  await Promise.all(c.tipos.map(async (tipo, i) => { urls[i] = URL.createObjectURL(new Blob([await abre(`c/${i}.bin`)], { type: tipo })); }));
  C = c;
}
export const foto = (i) => urls[i];
const lee = () => {
  let e = {}; try { e = JSON.parse(localStorage.getItem(GUARDA)) || {}; } catch {}
  e = { rascados: [], canjes: {}, abierto: null, ...e };
  if (!e.v2) { // repone lo que ya había rascado en el portátil; de lo demás solo respeta lo canjeado
    const antes = e.rascados; e.rascados = [];
    const pon = (cupon, dia) => { const a = antes.find((x) => x.cupon === cupon); let pos = a ? a.pos : 0; while (e.rascados.some((x) => x.pos === pos)) pos++; e.rascados.push({ pos, cupon, dia }); };
    antes.filter((x) => e.canjes[x.cupon] && !C.ya.some((y) => y.cupon === x.cupon)).forEach((x) => e.rascados.push(x));
    C.ya.forEach((y) => pon(y.cupon, y.dia)); e.v2 = true;
  }
  return e;
};
const graba = (e) => localStorage.setItem(GUARDA, JSON.stringify(e));
const diaES = (t) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const siguiente = () => { let t = Math.ceil(Date.now() / 900000) * 900000; const hoy = diaES(Date.now()); while (diaES(t) === hoy) t += 900000; return new Date(t).toISOString(); };
// Uno al día, salvo hasta llegar a C.seguidos destapados, que se pueden rascar del tirón.
const hoyPuede = (e) => Math.min(C.cupones.length - e.rascados.length, Math.max(C.seguidos - e.rascados.length, e.rascados.some((x) => x.dia === diaES(Date.now())) ? 0 : 1));
const estado = (e) => ({
  cupones: C.cupones.map((_, pos) => { const r = e.rascados.find((x) => x.pos === pos), c = r && C.cupones.find((x) => x.id === r.cupon); return c ? { pos, estado: 'disponible', ...c, ...e.canjes[c.id] } : { pos, estado: 'tapado' }; }),
  rasca: { puede: hoyPuede(e) > 0, hoy: hoyPuede(e), quedan: C.cupones.length - e.rascados.length, siguiente: siguiente(), ahora: new Date().toISOString() },
});
const falla = (m, e) => { throw Object.assign(new Error(m), { datos: { error: m, ...estado(e) } }); };
// Primero los fijados, en orden; después, al azar.
export const elige = (vistos) => { const libres = C.cupones.map((c) => c.id).filter((c) => !vistos.includes(c)); return C.orden.find((c) => libres.includes(c)) || libres[Math.floor(Math.random() * libres.length)]; };
export async function pide(ruta, cuerpo) {
  await carga(); const e = lee();
  // Con ?rasca se entra directo a los regalos, y así queda para las próximas veces.
  if (!e.abierto && new URLSearchParams(location.search).has('rasca')) { e.abierto = new Date().toISOString(); graba(e); }
  if (ruta.startsWith('datos')) return { ...C.datos, ...estado(e), abierto: e.abierto, ...(ruta.includes('prueba') ? { todos: C.cupones } : {}) };
  if (ruta === 'abierto') { e.abierto ||= new Date().toISOString(); graba(e); return { ok: true }; }
  if (ruta === 'rascar') {
    if (!e.rascados.some((x) => x.pos === cuerpo.pos)) {
      const hoy = diaES(Date.now()); if (!hoyPuede(e)) falla('Hoy ya has rascado una. Mañana, otra.', e);
      e.rascados.push({ pos: cuerpo.pos, cupon: elige(e.rascados.map((x) => x.cupon)), dia: hoy }); graba(e);
    }
    return estado(e);
  }
  if (ruta === 'canjear') {
    if (e.canjes[cuerpo.cupon]) falla('Ese cupón ya estaba canjeado.', e);
    e.canjes[cuerpo.cupon] = { estado: 'canjeado', nota: cuerpo.nota.trim(), fecha: cuerpo.fecha, canjeado_en: new Date().toISOString() }; graba(e); return estado(e);
  }
  throw new Error('No disponible.');
}
// Sin servidor no le llega solo el aviso se manda por WhatsApp.
export const mensaje = (c) => `https://wa.me/?text=${encodeURIComponent(`Canjeo: ${c.titulo}${c.fecha ? `, para el ${c.fecha.split('-').reverse().join('/')}` : ''}${c.nota ? `. ${c.nota}` : ''}`)}`;
