// Ilustraciones en SVG. Luz desde arriba a la izquierda.
const REYES = {
  melchor: { nombre: 'Melchor', piel: '#f0c3a0', sombra: '#d99f7b', barba: '#fbf7ef', barbaS: '#dcd5c8', manto: '#7a3fa0', mantoS: '#5a2a7b', oro: '#ffd166', oroS: '#e0a02e', gema: '#e4405f', corona: 'M50 74 42 20 71 46 100 10l29 36 29-26-8 54q-50 14-100 0Z' },
  gaspar: { nombre: 'Gaspar', piel: '#efb791', sombra: '#d4926a', barba: '#b5541f', barbaS: '#8d3c12', manto: '#1f8a70', mantoS: '#12604f', oro: '#ffc34d', oroS: '#d98e1f', gema: '#3f7be0', corona: 'M50 74 46 34q14-20 27 2 6-34 27-34t27 34q13-22 27-2l-4 40q-50 14-100 0Z' },
  baltasar: { nombre: 'Baltasar', piel: '#80492b', sombra: '#5f321b', barba: '#241713', barbaS: '#120a08', manto: '#e2572b', mantoS: '#b23c17', oro: '#ffe08a', oroS: '#e0ac3f', gema: '#1fa37f', corona: 'M50 74 40 28l24 14 12-26 24 20 24-20 12 26 24-14-10 46q-50 14-100 0Z' },
};
export const nombres = Object.keys(REYES);
export const nombreRey = (k) => REYES[k].nombre;
let n = 0;
export function rey(k, humor = 'feliz') {
  const r = REYES[k], id = 'r' + n++;
  const boca = humor === 'risa'
    ? '<path d="M84 141q16 5 32 0-2 21-16 21t-16-21Z" fill="#5b1420"/><path d="M91 157q9-7 18 0-4 5-9 5t-9-5Z" fill="#f0788a"/>'
    : humor === 'duda' ? '<path d="M90 147q12-6 22 1" stroke="#5b1420" stroke-width="5" fill="none" stroke-linecap="round"/>'
    : '<path d="M86 142q14 14 28 0" stroke="#5b1420" stroke-width="5" fill="none" stroke-linecap="round"/>';
  const cejas = humor === 'duda' ? 'M68 87q9-8 20-2M112 80q11-10 21 0' : 'M67 89q10-9 21-3M112 86q11-6 21 3';
  return `<svg class="rey" viewBox="0 0 200 250" aria-hidden="true"><defs><clipPath id="${id}"><path d="M4 250c2-64 38-86 96-86s94 22 96 86Z"/></clipPath><clipPath id="${id}c"><path d="${r.corona}"/></clipPath></defs>
  <path d="M4 250c2-64 38-86 96-86s94 22 96 86Z" fill="${r.manto}"/><path clip-path="url(#${id})" d="M128 150q34 40 30 110h60V150Z" fill="${r.mantoS}"/>
  <path d="M34 186q66-44 132 0 10 14-2 26-64 34-128 0-12-12-2-26Z" fill="#fffaf0"/><g fill="#3a2a2a"><path d="m46 192 4 10-7-1ZM66 208l4 10-7-1ZM134 210l4 9-7 1ZM154 193l4 9-7 1Z"/></g>
  <g class="cabeza"><circle cx="53" cy="114" r="10" fill="${r.piel}"/><circle cx="147" cy="114" r="10" fill="${r.sombra}"/>
  <path d="M55 68h90v48c0 34-20 52-45 52s-45-18-45-52Z" fill="${r.piel}"/><path d="M127 68h18v48c0 28-14 45-32 50 14-18 18-50 14-98Z" fill="${r.sombra}"/>
  <path d="M53 104c-4 58 14 98 47 104 33-6 51-46 47-104-6 18-16 24-25 24-12-10-32-10-44 0-9 0-19-6-25-24Z" fill="${r.barba}"/><path d="M147 104c4 58-14 98-47 104 22-14 34-44 30-77 7-3 13-11 17-27Z" fill="${r.barbaS}"/>
  ${boca}<path d="M100 127c-10-8-26-5-32 8 12 5 25 3 32-3 7 6 20 8 32 3-6-13-22-16-32-8Z" fill="${r.barba}" stroke="${r.barbaS}" stroke-width="2"/>
  <path d="M97 98q-8 20-3 24 6 4 12 0" fill="${r.sombra}"/>
  <g class="ojos" fill="#241713"><ellipse cx="79" cy="103" rx="5.5" ry="7"/><ellipse cx="121" cy="103" rx="5.5" ry="7"/><circle cx="81" cy="100" r="2" fill="#fff"/><circle cx="123" cy="100" r="2" fill="#fff"/></g>
  <path d="${cejas}" stroke="${k === 'melchor' ? '#cfc7b8' : r.barbaS}" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#e4405f" opacity=".28"><circle cx="67" cy="118" r="8"/><circle cx="133" cy="118" r="8"/></g>
  <path d="${r.corona}" fill="${r.oro}"/><path clip-path="url(#${id}c)" d="M122 0q18 40 12 90h40V0Z" fill="${r.oroS}"/><path clip-path="url(#${id}c)" d="M44 60q56 16 112 0v30H44Z" fill="${r.oroS}" opacity=".55"/>
  <circle cx="100" cy="70" r="7" fill="${r.gema}"/><circle cx="98" cy="68" r="2" fill="#fff" opacity=".8"/><circle cx="72" cy="67" r="4.5" fill="#fffaf0"/><circle cx="128" cy="67" r="4.5" fill="#fffaf0"/></g></svg>`;
}
export const trio = (h = {}) => `<div class="trio">${['gaspar', 'melchor', 'baltasar'].map((k) => `<div class="t-${k}">${rey(k, h[k])}</div>`).join('')}</div>`;

export const cielo = (c) => `<svg class="dunas" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60q90-66 200-26t200-34v260H0Z" fill="${c.claro}" opacity=".28"/><path d="M0 116q120-60 230-16t170-24v184H0Z" fill="${c.claro}" opacity=".45"/><path d="M0 180q150-54 260-14t140-8v102H0Z" fill="${c.claro}"/></svg>
  <svg class="estrella" viewBox="0 0 150 120" aria-hidden="true"><defs><linearGradient id="cola" x1="1" y1="0" x2="0" y2="1"><stop stop-color="${c.acento}" stop-opacity="0"/><stop offset="1" stop-color="${c.acento}"/></linearGradient></defs><path d="M150 4Q92 26 52 74l16 14Q104 50 150 34Z" fill="url(#cola)"/><path d="m46 42 10 27 29 1-23 18 8 28-24-16-24 16 8-28L7 70l29-1Z" fill="${c.acento}"/><g fill="#fffaf0"><circle class="titila" cx="14" cy="24" r="2.5"/><circle cx="96" cy="100" r="2"/><circle class="titila" cx="76" cy="14" r="1.8"/></g></svg>`;

const I = {
  coche: '<path d="M6 40q0-9 9-11l7-13q2-4 7-4h14q5 0 8 4l8 12q9 1 9 11v9H6Z" fill="var(--a)"/><path d="m27 28 4-9h8v9ZM43 19h4l6 9H43Z" fill="var(--c)"/><circle cx="20" cy="49" r="7" fill="var(--t)"/><circle cx="52" cy="49" r="7" fill="var(--t)"/><circle cx="20" cy="49" r="3" fill="var(--c)"/><circle cx="52" cy="49" r="3" fill="var(--c)"/>',
  avion: '<path d="M64 10c-5-5-12 0-16 4L37 24 12 17l-5 5 20 12-9 10-9-2-4 4 11 6 6 11 4-4-2-9 10-9 12 20 5-5-7-25 10-11c4-4 9-11 5-15Z" fill="var(--a)"/>',
  palmera: '<path d="M8 60q28-18 56 0Z" fill="var(--c)"/><path d="M33 58q-2-20 4-34h5q-5 18-2 34Z" fill="var(--t)"/><path d="M39 24Q22 8 8 26q15-7 31-2ZM39 24Q32 4 14 8q15 4 25 16ZM39 24Q46 4 62 12q-15 2-23 12ZM39 24q20-8 26 12-10-11-26-12Z" fill="var(--a)"/>',
  casa: '<path d="M14 32h44v28H14Z" fill="var(--c)"/><path d="M6 35 36 9l30 26-5 5-25-20-25 20Z" fill="var(--a)"/><path d="M30 42h13v18H30Z" fill="var(--t)"/>',
  copa: '<path d="M20 8h32q3 30-13 33v15h11v6H22v-6h11V41Q17 38 20 8Z" fill="var(--c)"/><path d="M20 20h32q0 18-16 18T20 20Z" fill="var(--a)"/>',
  reloj: '<path d="M26 4h20l3 16H23ZM23 52h26l-3 16H26Z" fill="var(--t)"/><circle cx="36" cy="36" r="21" fill="var(--a)"/><circle cx="36" cy="36" r="15" fill="var(--c)"/><path d="M36 27v10l7 4" stroke="var(--t)" stroke-width="4" fill="none" stroke-linecap="round"/>',
  barco: '<path d="M34 6v36H10Z" fill="var(--c)"/><path d="M39 14v28h21Z" fill="var(--a)"/><path d="M5 46h62q-5 16-15 16H20Q9 62 5 46Z" fill="var(--t)"/>',
  corona: '<path d="M12 56 6 20l18 13L36 10l12 23 18-13-6 36Z" fill="var(--a)"/><circle cx="36" cy="45" r="5" fill="var(--c)"/><path d="M12 58h48v6H12Z" fill="var(--t)"/>',
  mando: '<path d="M20 20h32q12 0 15 22 2 16-6 16-6 0-12-12H23Q17 58 11 58q-8 0-6-16 3-22 15-22Z" fill="var(--a)"/><path d="M19 30h5v5h5v5h-5v5h-5v-5h-5v-5h5Z" fill="var(--c)"/><circle cx="49" cy="32" r="4" fill="var(--c)"/><circle cx="55" cy="40" r="4" fill="var(--t)"/>',
  cama: '<path d="M6 16h6v26h54v20h-6v-8H12v8H6Z" fill="var(--t)"/><path d="M14 30q0-6 6-6h8q6 0 6 6v10H14Z" fill="var(--c)"/><path d="M36 40V26h20q10 0 10 14Z" fill="var(--a)"/>',
  olla: '<path d="M12 32h48v18q0 12-12 12H24q-12 0-12-12Z" fill="var(--a)"/><path d="M4 34h8v6H4ZM60 34h8v6h-8Z" fill="var(--t)"/><path d="M12 27q2-11 24-11t24 11Z" fill="var(--c)"/><circle cx="36" cy="12" r="5" fill="var(--t)"/>',
  dinero: '<path d="M4 20h54v34H4Z" fill="var(--c)"/><path d="M12 28h54v34H12Z" fill="var(--a)"/><circle cx="39" cy="45" r="10" fill="var(--c)"/><path d="M44 40q-9-4-9 5t9 5M32 43h9M32 47h9" stroke="var(--t)" stroke-width="2.5" fill="none"/>',
  balon: '<circle cx="36" cy="36" r="27" fill="var(--c)"/><path d="m36 24 11 8-4 13H29l-4-13ZM36 9l8 5-8 6-8-6ZM62 31l-2 11-8-5 2-9ZM10 31l8-3 2 9-8 5ZM50 58l-9 5-1-9 8-4ZM22 58l2-8 8 4-1 9Z" fill="var(--t)"/>',
  maleta: '<path d="M26 10h20v12h-6v-6h-8v6h-6Z" fill="var(--t)"/><path d="M8 20h56v40H8Z" fill="var(--a)"/><path d="M18 20h6v40h-6ZM48 20h6v40h-6Z" fill="var(--c)"/>',
  pasta: '<path d="M14 36q2-22 22-22t22 22Z" fill="var(--c)"/><path d="M19 34q4-13 12-9 6-9 12-1 9-1 10 10M26 35q2-7 9-4 6-3 11 4" fill="none" stroke="var(--t)" stroke-width="3" stroke-linecap="round"/><path d="M6 36h60q-2 22-20 24v4H26v-4Q8 58 6 36Z" fill="var(--a)"/><path d="M50 4v10M55 4v10M60 4v10M50 14h10M55 14v20" stroke="var(--t)" stroke-width="3" fill="none"/>',
  sushi: '<rect x="6" y="30" width="29" height="28" rx="7" fill="var(--a)"/><ellipse cx="20.500" cy="31" rx="14.500" ry="9" fill="var(--c)"/><ellipse cx="20.500" cy="31" rx="6" ry="3.500" fill="var(--t)"/><rect x="38" y="42" width="29" height="16" rx="8" fill="var(--c)"/><path d="M36 44q2-13 17-13t16 13q-16-5-33 0Z" fill="var(--t)"/><path d="m22 16 44-10M24 21l43-8" stroke="var(--a)" stroke-width="3" stroke-linecap="round"/>',
  cafe: '<path d="M20 34a16 16 0 0 1 32 0Z" fill="var(--t)"/><path d="M36 6v7M15 14l5 5M57 14l-5 5" stroke="var(--t)" stroke-width="4" stroke-linecap="round"/><path d="M12 34h42v12q0 16-16 16H28q-16 0-16-16Z" fill="var(--a)"/><path d="M54 39h3q8 0 8 7t-8 7h-4" fill="none" stroke="var(--a)" stroke-width="5"/><path d="M12 34h42v6H12Z" fill="var(--c)"/>',
  bolos: '<path d="M44 4q9 0 8 10-1 6 1 10 7 10 7 22 0 11-6 20H34q-6-9-6-20 0-12 7-22 2-4 1-10-1-10 8-10Z" fill="var(--c)"/><path d="M36 17h16l1 6H35Z" fill="var(--t)"/><circle cx="22" cy="48" r="18" fill="var(--a)"/><circle cx="18" cy="40" r="2.600" fill="var(--c)"/><circle cx="26" cy="39" r="2.600" fill="var(--c)"/><circle cx="23" cy="47" r="2.600" fill="var(--c)"/>',
  cine: '<path d="M14 28h44l-6 38H20Z" fill="var(--c)"/><path d="M23 28h9l1 38h-7ZM40 28h9l-3 38h-7Z" fill="var(--t)"/><path d="M12 29q-4-9 5-12 1-9 11-8 8-8 16 0 10-1 11 8 9 3 5 12Z" fill="var(--a)"/>',
  tostada: '<path d="M8 22Q8 8 24 8h24q16 0 16 14 0 6-6 9v29q0 4-4 4H18q-4 0-4-4V31q-6-3-6-9Z" fill="var(--a)"/><path d="M15 22q0-7 10-7h22q10 0 10 7 0 4-6 5v30H21V27q-6-1-6-5Z" fill="var(--c)"/><path d="M36 48q-13-9-9-15 5-5 9 1 4-6 9-1 4 6-9 15Z" fill="var(--t)"/>',
  movil: '<rect x="17" y="4" width="38" height="64" rx="8" fill="var(--a)"/><rect x="22" y="11" width="28" height="48" rx="3" fill="var(--c)"/><path d="M38 21v19a6 6 0 1 1-5-6M38 21q2 7 8 7" fill="none" stroke="var(--t)" stroke-width="5" stroke-linecap="round"/>',
  manos: '<path d="M4 60q4-15 22-15h28q12 0 14 15Z" fill="var(--c)"/><circle cx="59" cy="37" r="9" fill="var(--c)"/><path d="M14 8q12 4 15 16l3 14q1 6-5 6-5 0-6-6l-2-8q-9-4-11-12ZM37 8q9 5 11 16l1 14q0 6-5 6t-6-6l-1-9q-7-5-8-11Z" fill="var(--a)"/><path d="M4 60h64v6H4Z" fill="var(--t)"/>',
  candado: '<path d="M22 32V22a14 14 0 0 1 28 0v10" fill="none" stroke="var(--t)" stroke-width="7"/><rect x="13" y="31" width="46" height="34" rx="8" fill="var(--a)"/><circle cx="36" cy="45" r="5" fill="var(--c)"/><path d="M33.500 46h5l1.500 10h-8Z" fill="var(--c)"/>',
  anillo: '<circle cx="36" cy="46" r="17" fill="none" stroke="var(--a)" stroke-width="7"/><path d="M24 9h24l8 9-20 17L16 18Z" fill="var(--c)"/><path d="M16 18h40L36 35Z" fill="var(--t)"/><path d="m28 18 8 17 8-17Z" fill="var(--c)"/>',
  hotel: '<path d="M14 14h44v50H14Z" fill="var(--a)"/><path d="M22 23h8v8h-8ZM42 23h8v8h-8ZM22 37h8v8h-8ZM42 37h8v8h-8ZM31 50h10v14H31Z" fill="var(--c)"/><path d="M10 64h52v4H10Z" fill="var(--t)"/><path d="m36 1 2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8Z" fill="var(--t)"/>',
  carbon: '<path d="m8 54 6-16 14-6 12 8 4 18-12 6H16Z" fill="#2b2326"/><path d="m34 58 4-16 14-6 12 10 2 12-10 6H40Z" fill="#3d3338"/><path d="m22 34 4-14 14-6 12 8 2 14-12 6-12-2Z" fill="#4c4147"/><path d="m26 20 14-6 4 8-10 4ZM14 38l14-6 2 7-10 4ZM38 42l14-6 3 7-10 4Z" fill="#7d7076"/>',
  misterio: '<path d="M10 30h52v32H10Z" fill="var(--a)"/><path d="M6 20h60v13H6Z" fill="var(--a)"/><path d="M30 20h12v42H30Z" fill="var(--c)"/><path d="M36 20Q14 18 20 8t16 12Q46-2 52 8T36 20Z" fill="var(--t)"/>',
};
export const icono = (k) => I[k] || I.misterio;

const FRUTA = ['#d3283f', '#3f9d4f', '#f28c28', '#ffd166', '#d3283f', '#3f9d4f'];
const P = (r, g) => { const a = (g - 90) * Math.PI / 180; return [400 + r * Math.cos(a), 400 + r * Math.sin(a)]; };
const masa = () => `<circle cx="400" cy="400" r="396" fill="#a85a22"/><circle cx="396" cy="394" r="386" fill="#d98a3d"/><circle cx="392" cy="386" r="368" fill="#eba75a"/>
  ${Array.from({ length: 24 }, (_, i) => { const g = i * 15 + 7, [x, y] = P(358, g), c = FRUTA[i % 6];
    return i % 4 === 3 ? `<g transform="translate(${x} ${y}) rotate(${g})" fill="#fffaf0"><circle cx="-14" r="7"/><circle cy="-7" r="8"/><circle cx="13" cy="3" r="7"/><circle cx="-2" cy="9" r="5"/></g>`
      : `<g transform="translate(${x} ${y}) rotate(${g + (i % 3) * 18 - 18})"><rect x="-27" y="-10" width="54" height="24" rx="12" fill="#a85a22" opacity=".55"/><rect x="-27" y="-14" width="54" height="24" rx="12" fill="${c}"/><rect x="-19" y="-10" width="28" height="6" rx="3" fill="#fff" opacity=".5"/></g>`; }).join('')}`;

export function ruleta(premios, c) {
  const paso = 360 / premios.length, letra = premios.length > 6 ? 26 : 31, salto = letra + 3, alto = letra > 26 ? 138 : 130, colores = [c.base, '#fffaf0', c.acento, '#fffaf0'];
  return `<svg viewBox="0 0 800 800" aria-hidden="true">${masa()}<circle cx="400" cy="400" r="318" fill="#a85a22"/>
  ${premios.map((p, i) => { const [x1, y1] = P(310, i * paso - paso / 2), [x2, y2] = P(310, i * paso + paso / 2), f = p.misterio ? c.hondo : colores[i % 4], osc = f === c.base || f === c.hondo;
    const v = osc ? `--a:${c.acento};--c:#fffaf0;--t:${c.claro}` : f === c.acento ? `--a:${c.hondo};--c:#fffaf0;--t:${c.base}` : `--a:${c.base};--c:${c.claro};--t:${c.hondo}`;
    return `<path d="M400 400 ${x1} ${y1}A310 310 0 0 1 ${x2} ${y2}Z" fill="${f}"/><g transform="rotate(${i * paso} 400 400)" style="${v}">${p.texto.split('\n').map((t, j) => `<text x="400" y="${alto + j * salto}" text-anchor="middle" fill="${osc ? '#fffaf0' : c.hondo}" font-size="${letra}">${t}</text>`).join('')}<g transform="translate(360 ${alto + (p.texto.split('\n').length - 1) * salto + 14}) scale(${p.texto.split('\n').length > 2 ? .95 : 1.12})">${icono(p.icono)}</g></g>`; }).join('')}
  <circle cx="400" cy="406" r="84" fill="#000" opacity=".18"/><circle cx="400" cy="400" r="82" fill="#d98a3d"/><circle cx="396" cy="395" r="72" fill="#fffaf0"/><g transform="translate(346 344) scale(1.5)" style="--a:${c.acento};--c:${c.base};--t:${c.base}">${I.corona}</g></svg>`;
}
export const rosconCarga = () => `<svg viewBox="0 0 800 800" aria-hidden="true"><defs><mask id="mc"><circle id="arco" cx="400" cy="400" r="320" fill="none" stroke="#fff" stroke-width="170" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 400 400)"/></mask></defs>
  <circle cx="400" cy="400" r="320" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="150"/><g mask="url(#mc)">${masa()}</g></svg><i></i>`;

export function caja(c) {
  const cinta = `<path d="M136 128h28v152h-28Z" fill="#fffaf0"/><path d="M153 128h11v152h-11Z" fill="#e5d8c4"/>`;
  const lazo = `<path d="M150 84Q88 20 62 48t20 48q34 14 68-12Z" fill="#fffaf0"/><path d="M150 84Q212 20 238 48t-20 48q-34 14-68-12Z" fill="#fffaf0"/><path d="M140 82Q98 46 80 58t10 26q22 6 50-2ZM160 82q42-36 60-24t-10 26q-22 6-50-2Z" fill="#dccab0"/><rect x="134" y="66" width="32" height="32" rx="11" fill="#fffaf0"/><path d="M155 66h1q10 0 10 11v10q0 11-10 11h-1Z" fill="#dccab0"/>`;
  return `<svg class="caja" viewBox="0 0 300 310" aria-hidden="true"><defs><linearGradient id="luz" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff3c4"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient><clipPath id="arr"><rect id="ra" x="-50" y="-50" width="400" height="230"/></clipPath><clipPath id="aba"><rect id="rb" x="-50" y="180" width="400" height="200"/></clipPath></defs>
  <ellipse cx="156" cy="284" rx="124" ry="16" fill="#000" opacity=".22"/><path class="rayo" d="M50 130 0-40h300l-50 170Z" fill="url(#luz)"/>
  <path d="M42 130h216v150H42Z" fill="${c.acento}"/><path d="M196 130h62v150h-62Z" fill="#000" opacity=".1"/><path d="M42 130h216v14H42Z" fill="#000" opacity=".16"/>
  <g clip-path="url(#aba)"><g class="cinta-b">${cinta}</g></g>
  <g class="tapa"><path d="M30 96h240v38H30Z" fill="${c.acento}"/><path d="M30 96h240v8H30Z" fill="#fff" opacity=".35"/><path d="M200 96h70v38h-70Z" fill="#000" opacity=".1"/></g>
  <g class="cinta-a"><g clip-path="url(#arr)">${cinta}<path d="M136 96h28v40h-28Z" fill="#fffaf0"/><path d="M153 96h11v40h-11Z" fill="#e5d8c4"/></g>${lazo}</g></svg>`;
}

export function camiseta({ tipo, nombre, numero, color, borde }) {
  const cuerpo = tipo === 'futbol'
    ? 'M96 26 38 52 8 116l42 22 16-22v158h168V116l16 22 42-22-30-64-58-26q-54 44-108 0Z' : 'M88 20q8 74-32 104v150h188V124q-40-30-32-104h-30q-32 74-64 0Z';
  const cuello = tipo === 'futbol' ? 'M96 26q54 44 108 0' : 'M118 20q32 74 64 0M88 20q8 74-32 104M212 20q-8 74 32 104';
  const t = String(nombre).replace(/[&<>]/g, ''), n = String(numero).replace(/[&<>]/g, '');
  return `<svg class="camiseta" viewBox="0 0 300 290" role="img" aria-label="Camiseta de ${tipo === 'futbol' ? 'fútbol' : 'baloncesto'} con ${t.replace(/"/g, '')} y el número ${n.replace(/"/g, '')}"><defs><clipPath id="cam"><path d="${cuerpo}"/></clipPath></defs><path d="${cuerpo}" fill="${color}"/>
  <g clip-path="url(#cam)"><path d="M206 0h94v290h-78q16-130-16-290Z" fill="#000" opacity=".18"/><path d="M0 258h300v7H0Z" fill="${borde}"/></g><path d="${cuello}" fill="none" stroke="${borde}" stroke-width="7" stroke-linejoin="round"/>
  <text x="150" y="136" text-anchor="middle" fill="${borde}" font-size="${Math.min(27, 230 / Math.max(t.length, 1))}">${t}</text><text x="150" y="236" text-anchor="middle" fill="#fffaf0" stroke="${borde}" stroke-width="3" paint-order="stroke" font-size="104">${n}</text></svg>`;
}

// Ruleta de "una casilla por minuto": rayas finísimas en vez de premios.
export const ruletaFina = (c) => `<svg viewBox="0 0 800 800" aria-hidden="true">${masa()}<circle cx="400" cy="400" r="318" fill="#a85a22"/><circle cx="400" cy="400" r="310" fill="#fffaf0"/>
  ${Array.from({ length: 90 }, (_, i) => { const [x1, y1] = P(310, i * 4), [x2, y2] = P(310, i * 4 + 2); return `<path d="M400 400 ${x1} ${y1}A310 310 0 0 1 ${x2} ${y2}Z" fill="${[c.base, c.hondo, c.acento][i % 3]}"/>`; }).join('')}
  <circle cx="400" cy="400" r="150" fill="#d98a3d"/><circle cx="396" cy="395" r="138" fill="#fffaf0"/><g transform="translate(306 300) scale(2.6)" style="--a:${c.acento};--c:${c.base};--t:${c.base}">${I.corona}</g></svg>`;
