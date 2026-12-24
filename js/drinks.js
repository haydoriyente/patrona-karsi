// Buzlu içecekler: şeffaf bardak, kubbe kapak, pipet, buzlar. Üçü bir bakışta renginden ayrılır.
import { PAL, cel, rr, oval, poly, blob, lin } from './gfx.js';

const CUP = poly([[-15, -14], [15, -14], [11.5, 24], [-11.5, 24]]);
const TONES = {
  latte: { top: '#8a3f14', mid: '#d08038', low: '#ffe6bd', straw: '#ff6fae', drop: '#f6d9ae' },
  americano: { top: '#2a0f0a', mid: '#4a1c0c', low: '#a8481a', straw: '#2f7bff', drop: '#c87434' },
  matcha: { top: '#3fae1e', mid: '#7fd63a', low: '#f1ffd0', straw: '#fffaf2', drop: '#d9f2a8' }
};
export function icedCup(g, kind) {
  const T = TONES[kind];
  /* pipet, bardağın arkasından çıkar */
  g.save(); g.translate(4, -12); g.rotate(.2); cel(g, rr(-2.6, -24, 5.2, 28, 2.4), { fill: T.straw, shade: 'rgba(60,20,90,.28)', lw: 2.4, d: 1.6 }); g.restore();
  /* bardak ve katmanlı içecek */
  g.save(); g.clip(CUP);
  g.fillStyle = lin(g, 0, -12, 0, 24, [T.top, T.mid, T.low]); g.fillRect(-20, -9, 40, 40);
  g.fillStyle = 'rgba(235,248,255,.75)'; g.fillRect(-20, -16, 40, 7);
  /* süt bulutu: katmanlar birbirine karışır */
  if (kind !== 'americano') { g.fillStyle = T.low; g.globalAlpha = .8; g.fill(blob([[-16, 17], [-9, 9], [-5, 15], [0, 7], [5, 14], [9, 9], [16, 16], [16, 26], [-16, 26]], .9)); g.globalAlpha = .5; g.fillStyle = T.top; g.fill(blob([[-2, 0], [2, 4], [0, 14], [-3, 9]], 1)); g.globalAlpha = 1; }
  /* buzlar */
  for (const [x, y, a] of [[-7, -7, .3], [6, -8, -.35], [0, 1, .7], [-7, 8, -.2], [7, 7, .4]]) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(rr(-4.6, -4.6, 9.2, 9.2, 2.2)); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(rr(-4.6, -4.6, 9.2, 9.2, 2.2)); g.fillStyle = '#fff'; g.fillRect(-3.2, -3.2, 3, 1.6); g.restore();
  }
  g.fillStyle = 'rgba(60,20,90,.2)'; g.fill(poly([[6, -14], [16, -14], [12, 26], [4, 26]])); g.fillStyle = 'rgba(255,255,255,.65)'; g.fill(poly([[-11.5, -10], [-8.6, -10], [-7, 20], [-9, 20]]));
  g.restore();
  g.lineWidth = 3.2; g.lineJoin = 'round'; g.strokeStyle = PAL.ink; g.stroke(CUP);
  /* kubbe kapak */
  const dome = blob([[-15, -15], [-13, -23], [-5, -28], [5, -28], [13, -23], [15, -15]], .6);
  g.fillStyle = 'rgba(232,246,255,.55)'; g.fill(dome); g.lineWidth = 2.8; g.stroke(dome); g.fillStyle = '#fff'; g.fill(oval(-7, -22, 3.4, 1.7, -.5));
  cel(g, rr(-17.5, -17, 35, 5.4, 2.6), { fill: '#fffaf2', shade: '#cdbbe8', lw: 2.6, d: 2 });
  /* terleyen bardak */
  for (const [x, y, r] of [[-13.6, 2, 1.5], [13.2, 6, 1.7], [-12, 15, 1.2]]) { g.fillStyle = '#eafaff'; g.fill(oval(x, y, r, r * 1.35)); }
}
/* toplanan boyu: halkanın içine pipetiyle sığar */
const item = k => g => { g.translate(-1, 5); g.scale(.84, .84); icedCup(g, k); };
export const DRINKS = { latte: item('latte'), americano: item('americano'), matcha: item('matcha') };
