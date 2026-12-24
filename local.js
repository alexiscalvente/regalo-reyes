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
const lee = () => { try { return { rascados: [], canjes: {}, abierto: null, ...JSON.parse(localStorage.getItem(GUARDA)) }; } catch { return { rascados: [], canjes: {}, abierto: null }; } };
const graba = (e) => localStorage.setItem(GUARDA, JSON.stringify(e));
const diaES = (t) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const siguiente = () => { let t = Math.ceil(Date.now() / 900000) * 900000; const hoy = diaES(Date.now()); while (diaES(t) === hoy) t += 900000; return new Date(t).toISOString(); };
const estado = (e) => ({
  cupones: C.cupones.map((_, pos) => { const r = e.rascados.find((x) => x.pos === pos), c = r && C.cupones.find((x) => x.id === r.cupon); return c ? { pos, estado: 'disponible', ...c, ...e.canjes[c.id] } : { pos, estado: 'tapado' }; }),
  rasca: { puede: e.rascados.length < C.cupones.length && !e.rascados.some((x) => x.dia === diaES(Date.now())), quedan: C.cupones.length - e.rascados.length, siguiente: siguiente(), ahora: new Date().toISOString() },
});
const falla = (m, e) => { throw Object.assign(new Error(m), { datos: { error: m, ...estado(e) } }); };
export async function pide(ruta, cuerpo) {
  await carga(); const e = lee();
  if (ruta.startsWith('datos')) return { ...C.datos, ...estado(e), abierto: e.abierto, ...(ruta.includes('prueba') ? { todos: C.cupones, primerRasca: C.primerRasca } : {}) };
  if (ruta === 'abierto') { e.abierto ||= new Date().toISOString(); graba(e); return { ok: true }; }
  if (ruta === 'rascar') {
    if (!e.rascados.some((x) => x.pos === cuerpo.pos)) {
      const hoy = diaES(Date.now()); if (e.rascados.some((x) => x.dia === hoy)) falla('Hoy ya has rascado una. Mañana, otra.', e);
      const libres = C.cupones.map((c) => c.id).filter((c) => !e.rascados.some((x) => x.cupon === c)), primero = !e.rascados.length;
      // El primero repone el del día 23, que se quedó en el portátil: no gasta el de hoy.
      e.rascados.push({ pos: cuerpo.pos, cupon: primero ? C.primerRasca : libres[Math.floor(Math.random() * libres.length)], dia: primero ? '2026-12-23' : hoy }); graba(e);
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
