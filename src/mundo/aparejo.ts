import { DataArrayTexture, DoubleSide, LinearMipmapLinearFilter, MeshStandardMaterial, RGBAFormat, RepeatWrapping, SRGBColorSpace, Texture, UnsignedByteType, Vector4, type WebGLRenderer } from 'three';

import ORTO from './orto.json';
import { TACTIL } from '../entrada';
import { baja } from '../baja';
import Apila from './apila.worker?worker&inline';

/** Capas fotográficas de Poly Haven (CC0), en el mismo orden que scripts/materiales.py. */
const CAPAS = 14;

export type Materiales = { grano: DataArrayTexture; relieve: DataArrayTexture; cielo: Texture; orto: Texture; lejos: Texture };

const GLSL_V = `
// Formato compacto de scripts/cocer.mjs: tipo de material, giro del suelo y, en los muros, sus metros a lo largo y a lo alto.
attribute float tipo;
attribute float giro;
attribute vec4 muro;
varying vec4 vAsp;
varying vec3 vMun;
varying vec3 vNor;
`;

const GLSL = `
precision highp sampler2DArray;
varying vec4 vAsp;
varying vec3 vMun;
varying vec3 vNor;
uniform sampler2DArray tGrano;
uniform sampler2DArray tRelieve;
uniform sampler2D tOrto;
uniform vec4 uOrto;
uniform sampler2D tLejos;
uniform vec4 uLejos;
uniform sampler2DArray tGrano2;
uniform sampler2DArray tRelieve2;
uniform float u2k;
// Capas que tienen versión de alta definición: revoco, mampostería, hormigón y enfoscado gris.
float fina(float c) { return c == 2. ? 0. : c == 3. ? 1. : c == 8. ? 2. : c == 0. ? 3. : -1.; }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y);
}
float nubes(vec2 p) { return ruido(p) * 0.5 + ruido(p * 2.1 + 7.) * 0.3 + ruido(p * 4.3 + 19.) * 0.2; }
#ifdef LIGERO
#define nubes(p) ruido((p) * 1.3)
#endif
uniform float uT;
// Piezas de w x h metros: xy dentro de la pieza, z cercanía a la junta (0 junta, 1 pieza), w número al azar.
vec4 pieza(vec2 p, vec2 t, float junta) {
  vec2 q = p / t, id = floor(q), f = (q - id) * t, b = min(f, t - f);
  float e = min(b.x, b.y), g = max(fwidth(p.x), fwidth(p.y));
  float k = smoothstep(junta * 0.5 - g * 0.5, junta * 0.5 + g * 0.8 + 0.002, e);
  return vec4(f, mix(k, 0.88, smoothstep(0.02, 0.09, g)), h21(id));
}
vec2 gira(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }
struct Sup { vec3 c; vec3 rel; float fuerza; float rug; float met; vec2 uv; };
vec3 grano(vec2 uv, float capa, float fuerza) {
  vec3 g; float k2 = u2k > 0.5 ? fina(capa) : -1.;
  if (k2 >= 0.) g = texture(tGrano2, vec3(uv, k2)).rgb; else g = texture(tGrano, vec3(uv, capa)).rgb;
  g = 2.5 * pow(g, vec3(2.2));
  return mix(vec3(1.), g, fuerza);
}
// Como grano() y relie(), con la derivada dada desde fuera: cada sillar lee un trozo distinto de la foto sin que se marque su canto.
vec3 granoSillar(vec2 uv, float capa, vec2 dx, vec2 dy) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return 2.5 * pow(k2 >= 0. ? textureGrad(tGrano2, vec3(uv, k2), dx, dy).rgb : textureGrad(tGrano, vec3(uv, capa), dx, dy).rgb, vec3(2.2));
}
vec3 relieSillar(vec2 uv, float capa, vec2 dx, vec2 dy) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return k2 >= 0. ? textureGrad(tRelieve2, vec3(uv, k2), dx, dy).rgb : textureGrad(tRelieve, vec3(uv, capa), dx, dy).rgb;
}
vec3 relie(vec2 uv, float capa) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return k2 >= 0. ? texture(tRelieve2, vec3(uv, k2)).rgb : texture(tRelieve, vec3(uv, capa)).rgb;
}
// Mezcla dos encuadres de la misma foto con una máscara lenta: así no se nota que se repite.
vec3 granoVario(vec2 uv, float capa, float fuerza) {
  float k = smoothstep(0.35, 0.65, ruido(uv * 0.63 + 3.));
  return mix(grano(uv, capa, fuerza), grano(uv.yx * vec2(0.83, -0.83) + 0.37, capa, fuerza), k);
}
// Piedra y madera de los monumentos: 43 labrada, 44 tablón, 49 sillarejo pequeño muy variado, 50 sillar variado y 52 sillar de tono parejo. a.w es la cota de la calle.
Sup monumento(vec3 c, vec4 a, vec3 w, vec3 n, float tipo) {
  Sup s; s.rel = vec3(0.5, 0.5, 0.9); s.fuerza = 0.; s.rug = 0.93; s.met = 0.; s.uv = a.xy;
  // Caras que el marco del paño ve de canto (huellas, intradoses, derrames): ahí manda la posición, para que el dibujo no se estire.
  vec3 dx = dFdx(w), dy = dFdy(w), fw = fwidth(w); vec2 ax = dFdx(a.xy), ay = dFdy(a.xy), lib = abs(n.y) > 0.7 ? w.xz : vec2(abs(n.x) > abs(n.z) ? w.z : w.x, w.y);
  bool canto = abs(ax.x * ay.y - ax.y * ay.x) < 0.3 * length(cross(dx, dy));
  float u = canto ? lib.x : a.x, v = a.y, fb = (canto ? max(max(fw.x, fw.z), fw.y) : max(fwidth(a.x), fwidth(a.y))) * 0.7; vec2 q = canto ? lib : a.xy; if (canto && abs(n.y) > 0.7) v = lib.y;
  if (tipo < 43.5) {
    // Piedra labrada de la portada: grano fino, tono vivo, líquenes en lo que mira al cielo y sombra bajo los vuelos.
    float m1 = 0.5 * (nubes(w.xy * 2.1) + nubes(w.zy * 2.1 + 5.)), m2 = 0.5 * (ruido(w.xy * 17.) + ruido(w.zy * 17. + 3.));
    s.c = c * (0.8 + 0.3 * m1 + 0.1 * m2) * grano(lib / 1.5, 8., 0.4);
    s.c *= 1. - 0.12 * smoothstep(0.62, 0.8, 0.5 * (ruido(w.xy * 42.) + ruido(w.zy * 42.))) * smoothstep(0.02, 0.004, fb);
    s.c = mix(s.c, s.c * vec3(0.66, 0.64, 0.6), smoothstep(0.45, 0.9, n.y) * (0.45 + 0.75 * m1)); s.c *= 1. - 0.16 * smoothstep(0.3, 0.9, -n.y);
    s.c *= mix(vec3(0.8, 0.76, 0.72), vec3(1.), smoothstep(0.05, 0.8, a.y - a.w + 0.5 * m1));
    return s;
  }
  if (tipo < 44.5) {
    // Tablón de madera: vetas a lo largo, alguna aguada más oscura y nudos sueltos.
    float t0 = floor(u * 5.) * 3.7, v1 = ruido(vec2(u * 62. + 1.6 * ruido(vec2(u * 6., v * 1.7)), v * 1.6 + t0)), v2 = ruido(vec2(u * 170., v * 4. + t0));
    vec2 nq = vec2(u * 5., v * 0.95 + t0), ni = floor(nq), nf = (fract(nq) - vec2(0.3 + 0.4 * h21(ni), 0.5)) * vec2(1., 3.2); float nudo = step(0.62, h21(ni + 8.)) * smoothstep(0.13, 0.05, length(nf));
    float cer = smoothstep(0.02, 0.004, fb);
    s.c = c * mix(1., 0.72 + 0.4 * v1 + 0.14 * v2, 0.35 + 0.65 * cer) * (0.88 + 0.22 * nubes(vec2(u * 3., v * 0.7) + t0));
    s.c = mix(s.c, s.c * vec3(0.5, 0.42, 0.36), nudo * 0.8);
    s.rel = vec3(0.5 + 0.22 * (v1 - 0.5) * cer, 0.5, 0.7); s.fuerza = 0.7; s.rug = 0.72;
    return s;
  }
  if (tipo > 54.5 && tipo < 55.5) {
    // 55: peña caliza al aire. Vetas, grietas oscuras, líquen blanco y ocre en rodales y musgo donde toca la tierra; va por posición para no estirarse en los costados.
    vec2 p1 = w.xz + vec2(w.y * 0.7, -w.y * 0.6), p2 = vec2(w.x - w.z, w.y * 1.4); float cer = smoothstep(0.03, 0.004, fb), n1 = nubes(p1 * 1.7), n2 = ruido(p1 * 9.) * 0.6 + ruido(p2 * 21.) * 0.4, n3 = ruido(p1 * 63.), gr = abs(ruido(p1 * 3.1 + 0.5 * ruido(p2 * 6.)) - 0.5);
    float gri = smoothstep(0.035, 0.006, gr) * smoothstep(0.35, 0.55, ruido(p2 * 1.9 + 4.)), lb = smoothstep(0.5, 0.62, nubes(p1 * 2.6 + 17.) * 0.6 + 0.4 * n2), lo = smoothstep(0.62, 0.7, ruido(p1 * 4.3 + 31.) * 0.65 + 0.35 * ruido(p1 * 27.));
    s.c = c * (0.62 + 0.45 * n1 + 0.22 * n2) * mix(1., 0.86 + 0.28 * n3, cer); s.c = mix(s.c, c * vec3(1.32, 1.34, 1.3) * (0.85 + 0.2 * n3), lb * 0.6); s.c = mix(s.c, c * vec3(1.25, 0.98, 0.5), lo * 0.45); s.c *= 1. - 0.62 * gri;
    float mu = smoothstep(0.5, 0.95, n.y) * smoothstep(0.55, 0.7, n2 * 0.5 + 0.5 * ruido(p1 * 2.2 + 9.)); s.c = mix(s.c, vec3(0.1, 0.12, 0.045), mu * 0.5); s.c *= mix(0.7, 1., smoothstep(-0.1, 0.55, n.y));
    s.rel = vec3(0.5 + (vec2(ruido(p1 * 11.), ruido(p2 * 11. + 5.)) - 0.5) * 0.5 + (vec2(ruido(p2 * 38.), ruido(p1 * 38. + 5.)) - 0.5) * 0.45 * cer, 0.85); s.fuerza = 1.; s.rug = 0.95;
    return s;
  }
  if (tipo > 53.5) {
    // 54: sillería vieja. Hiladas de alto muy distinto, piezas de esquinas comidas y juntas abiertas o tomadas a trozos; cada piedra con su color de la foto.
    vec2 z = q + vec2(0.02 * ruido(q * 1.3), 0.06 * ruido(q * vec2(0.45, 0.3) + 7.) + 0.014 * ruido(q * 2.7)); float H = 0.228, fi = floor(z.y / H), b0 = (fi + 0.46 * (h21(vec2(fi, 2.)) - 0.5)) * H, b1 = (fi + 1. + 0.46 * (h21(vec2(fi + 1., 2.)) - 0.5)) * H;
    if (z.y < b0) { fi -= 1.; b1 = b0; b0 = (fi + 0.46 * (h21(vec2(fi, 2.)) - 0.5)) * H; } else if (z.y > b1) { fi += 1.; b0 = b1; b1 = (fi + 1. + 0.46 * (h21(vec2(fi + 1., 2.)) - 0.5)) * H; }
    float A = 0.3 + 0.24 * h21(vec2(fi, 3.)), U = z.x / A + 9. * h21(vec2(fi, 7.)), k5 = floor(U), e0 = k5 + 0.76 * (h21(vec2(k5, fi)) - 0.5), e1 = k5 + 1. + 0.76 * (h21(vec2(k5 + 1., fi)) - 0.5);
    if (U < e0) { k5 -= 1.; e1 = e0; e0 = k5 + 0.76 * (h21(vec2(k5, fi)) - 0.5); } else if (U > e1) { k5 += 1.; e0 = e1; e1 = k5 + 1. + 0.76 * (h21(vec2(k5 + 1., fi)) - 0.5); }
    vec2 I = vec2(k5, fi); float xl = e0 * A - 9. * A * h21(vec2(fi, 7.)), xr = xl + (e1 - e0) * A;
    // De vez en cuando, un bloque de dos hiladas de alto o una pieza partida en dos lajas.
    { float pr = floor(fi * 0.5), an5 = 0.62 + 0.3 * h21(vec2(pr, 13.)), bx = floor(z.x / an5), lado = fi - pr * 2.; bool gr = h21(vec2(bx, pr + 31.)) > 0.76;
      if (gr) { float f2 = lado > 0.5 ? fi - 1. : fi + 1.; if (lado > 0.5) b0 = (f2 + 0.46 * (h21(vec2(f2, 2.)) - 0.5)) * H; else b1 = (f2 + 1. + 0.46 * (h21(vec2(f2 + 1., 2.)) - 0.5)) * H; xl = bx * an5; xr = xl + an5; I = vec2(bx, pr + 57.); }
      else { if (h21(vec2(bx - 1., pr + 31.)) > 0.76) xl = max(xl, bx * an5); if (h21(vec2(bx + 1., pr + 31.)) > 0.76) xr = min(xr, (bx + 1.) * an5); I.x += step(bx * an5 + 0.001, xl) * 0.37; if (b1 - b0 > 0.23 && h21(I + 6.6) > 0.72) { float mb = b0 + (b1 - b0) * (0.4 + 0.2 * h21(I + 2.2)); if (z.y < mb) b1 = mb; else { b0 = mb; I.y += 0.41; } } } }
    vec2 X = vec2(z.x - xl, z.y - b0), T5 = vec2(xr - xl, b1 - b0), B5 = min(X, T5 - X);
    float a1 = h21(I + 1.7), a2 = h21(I + 9.3), a3 = h21(I + 4.1), ce = smoothstep(0.13, 0.02, fb), rc = 0.02 + 0.035 * a3, bd = B5.x < rc && B5.y < rc ? rc - length(rc - B5) : min(B5.x, B5.y);
    float mella = 0.022 * (ruido(q * 9. + a1 * 9.) - 0.42) * smoothstep(0.07, 0., bd) + 0.008 * (ruido(q * 31.) - 0.5), ab = 0.004 + 0.008 * ruido(q * 1.7 + 5.), pie = smoothstep(ab - fb, ab + 0.012 + fb, bd + mella);
    // Paleta de la foto de dron: crema, rosada, ocre, gris azulada de líquen y alguna parda.
    vec3 t5 = mix(vec3(0.9, 0.89, 0.87), vec3(1.12, 1.1, 1.06), a1); t5 = mix(t5, vec3(1.06, 0.9, 0.82) * (0.9 + 0.2 * a1), step(a2, 0.2)); t5 = mix(t5, vec3(1.14, 0.95, 0.68) * (0.88 + 0.22 * a1), step(0.91, a2)); t5 = mix(t5, vec3(0.9, 0.97, 1.08) * (0.86 + 0.3 * a1), step(a3, 0.3)); t5 = mix(t5, vec3(0.74, 0.68, 0.64), step(0.955, a3));
    vec2 g5 = (a3 > 0.5 ? X : -X) + vec2(a1, a2) * 23.; float vet = ruido(vec2(g5.x * 2.2, g5.y * 13.)), pic = ruido(g5 * 34.);
    vec3 c5 = c * mix(vec3(1.), t5, 0.45 + 0.55 * ce) * (0.84 + 0.17 * nubes(g5 * 3.1) + 0.12 * vet) * mix(vec3(1.), granoVario(g5 / 1.1, 8., 0.75), ce); c5 *= 1. - 0.2 * ce * smoothstep(0.7, 0.86, pic);
    // Líquen claro en rodales, escurridos bajo la cornisa y humedad con verdín al pie.
    float lq = smoothstep(0.56, 0.74, nubes(q * 0.9 + 11.)) * smoothstep(0.42, 0.7, ruido(q * 8.) * 0.6 + 0.4 * ruido(q * 23.)); c5 = mix(c5, vec3(dot(c5, vec3(0.34))) * vec3(1.12, 1.16, 1.14), 0.5 * lq);
    float tom = smoothstep(0.3, 0.5, ruido(q * 0.8 + 21.)), hu = a.y - a.w; vec3 m5 = mix(c * vec3(0.5, 0.48, 0.45), c * vec3(1.02, 1.02, 1.02) * (0.85 + 0.25 * ruido(q * 29.)), tom * 0.85);
    s.c = mix(mix(c5, m5, 0.1), mix(m5, c5, pie), ce) * (0.88 + 0.24 * nubes(q * 0.33 + 3.)); s.c *= 1. - 0.2 * ce * pie * smoothstep(0.035, 0., B5.y - ab) * step(X.y, T5.y * 0.5);
    float mo5 = smoothstep(0.95, 0.05, hu - 0.55 * nubes(vec2(u * 0.6, v * 0.5)) - 0.12 * vet); s.c = mix(s.c, s.c * vec3(0.6, 0.61, 0.56), mo5); s.c *= mix(0.72, 1., smoothstep(-0.02, 0.2, hu)); s.c *= 1. - 0.16 * smoothstep(3.7, 4.4, hu - 0.5 * ruido(vec2(u * 3., 1.)));
    vec2 gg = vec2(X.x < T5.x * 0.5 ? -1. : 1., X.y < T5.y * 0.5 ? -1. : 1.) * smoothstep(vec2(0.03), vec2(0.006), B5) * ce, on = vec2(ruido(g5 * 7.) - 0.5, ruido(g5 * 7. + 9.) - 0.5) * 0.5 + vec2(ruido(g5 * 26.) - 0.5, ruido(g5 * 26. + 9.) - 0.5) * 0.3 * smoothstep(0.03, 0.006, fb);
    s.rel = vec3(0.5 + 0.17 * gg + on * pie + (vec2(a1, a2) - 0.5) * 0.12 * pie, 0.9); s.fuerza = 1.;
    return s;
  }
  // Hiladas de alto desigual, llagas a su aire y cada bloque con su tono: ocre, pardo o gris, con el mortero claro a la vista.
  vec3 K = tipo < 49.5 ? vec3(0.25, 0.4, 1.) : tipo < 50.5 ? vec3(0.4, 0.72, 0.85) : vec3(0.31, 0.52, 0.4);
  float dos = K.x * 2., par = floor(v / dos), alt = K.x * (0.82 + 0.36 * h21(vec2(par, 5.))), vv = v - par * dos, arriba = step(alt, vv);
  float fila = par * 2. + arriba, hf = arriba > 0.5 ? dos - alt : alt, y = arriba > 0.5 ? vv - alt : vv;
  float an = K.y * (0.78 + 0.44 * h21(vec2(fila, 3.))), uu = u / an + 7. * h21(vec2(fila, 7.)), k = floor(uu);
  float j0 = k + 0.62 * (h21(vec2(k, fila)) - 0.5), j1 = k + 1. + 0.62 * (h21(vec2(k + 1., fila)) - 0.5);
  if (uu < j0) { k -= 1.; j1 = j0; j0 = k + 0.62 * (h21(vec2(k, fila)) - 0.5); }
  else if (uu > j1) { k += 1.; j0 = j1; j1 = k + 1. + 0.62 * (h21(vec2(k + 1., fila)) - 0.5); }
  vec2 id = vec2(k, fila), xy = vec2((uu - j0) * an, y), tam = vec2((j1 - j0) * an, hf), bo = min(xy, tam - xy);
  float r1 = h21(id + 1.7), r2 = h21(id + 9.3), r3 = h21(id + 4.1), nit = smoothstep(0.13, 0.02, fb), e = min(bo.x, bo.y);
  float abre = (tipo < 49.5 ? 0.012 : 0.006) + 0.008 * ruido(q * 2.3 + 5.), dj = e + 0.02 * (ruido(q * 11.) - 0.5) * smoothstep(0.05, 0., e), pz = smoothstep(abre - fb, abre + 0.01 + fb, dj);
  vec3 to = mix(vec3(0.82, 0.8, 0.78), vec3(1.16, 1.13, 1.08), r1);
  to = mix(to, vec3(1.1, 1.22, 1.42) * (0.92 + 0.3 * r1), step(r2, 0.24)); to = mix(to, vec3(1.0, 0.82, 0.64) * (0.8 + 0.4 * r1), step(0.8, r2)); to = mix(to, vec3(0.66, 0.6, 0.55), step(0.93, r3));
  vec2 gq = (r3 > 0.5 ? xy : -xy) + vec2(r1, r2) * 23.;
  vec3 cl = c * mix(vec3(1.), to, K.z * (0.4 + 0.6 * nit)) * (0.87 + 0.15 * nubes(gq * 2.6) + 0.1 * ruido(vec2(gq.x * 2., gq.y * 15.))) * mix(vec3(1.), grano(gq / 1.3, 8., 0.6), nit);
  vec3 mo = c * (tipo < 51. ? vec3(1.12, 1.18, 1.3) : vec3(0.92, 0.95, 1.)) * (0.86 + 0.24 * ruido(q * 23.));
  s.c = mix(mix(cl, mo, 0.12), mix(mo, cl, pz), nit) * (0.9 + 0.2 * nubes(q * 0.31 + 3.)); s.c *= 1. - 0.22 * nit * pz * smoothstep(0.03, 0., tam.y - y - abre);
  vec2 g = vec2(xy.x < tam.x * 0.5 ? -1. : 1., y < hf * 0.5 ? -1. : 1.) * step(bo, vec2(0.024)) * nit;
  s.rel = vec3(0.5 + 0.34 * g + 0.2 * vec2(ruido(gq * 19.) - 0.5, ruido(gq * 19. + 9.) - 0.5) * smoothstep(0.03, 0.006, fb), 0.9); s.fuerza = 1.;
  float h = a.y - a.w; s.c *= mix(vec3(1.), vec3(0.72, 0.72, 0.7), smoothstep(1.5, 0.1, h - 0.8 * nubes(vec2(u * 0.7, v * 0.6))) * (0.5 + 0.5 * ruido(q * vec2(2.3, 3.1)))); s.c *= mix(0.76, 1., smoothstep(-0.02, 0.18, h));
  return s;
}
Sup superficie(vec3 c, vec4 a, vec3 w, vec3 n) {
  Sup s; s.c = c; s.rel = vec3(0.5, 0.5, 0.9); s.fuerza = 0.; s.rug = 0.9; s.met = 0.; s.uv = vec2(0.);
  float tipo = floor(a.z + 0.5);
  if (tipo > 40.5 && tipo != 51. && tipo != 53. && tipo != 57.) return monumento(c, a, w, n, tipo);
  if (tipo > 0.5) {
    float u = a.x, v = a.y, pie = a.w, L = 1e3;
    float esq = floor(tipo / 10.); tipo -= esq * 10.;
    // 37: revoco deteriorado de una casa en uso, con pocas calvas; el 7 a secas es el de las ruinas.
    bool leve = esq > 2.5 && tipo > 6.5, sucio = leve && esq > 4.5, // 57: revoco sucio y casi entero
       arido = esq > 4.5 && tipo == 3., bloque = esq > 4.5 && !arido && !leve; if (leve || bloque || arido) esq = 0.; // 53: revoco de árido grueso proyectado
    if (esq > 0.5) { L = a.w; pie = -999.; }
    vec2 q = vec2(u, v);
    float capa = 0., t = 2.4, f = 0.9, rel = 0.8;
    bool sillar = tipo == 1. && esq < 0.5 && !bloque; // 51: bloque de hormigón claro, 40 x 20 cm a rompejuntas
    if (tipo == 1.) { capa = 0.; t = 1.7; f = 1.; rel = 0.9; }
    else if (tipo == 2.) { capa = 3.; t = 2.3; f = 1.0; rel = 1.3; }
    else if (tipo == 4.) { capa = 4.; t = 1.9; f = 0.85; rel = 0.9; }
    else if (tipo == 5.) { capa = 5.; t = 2.6; rel = 0.8; }
    else if (tipo == 6.) { capa = 13.; t = 2.1; f = 0.95; rel = 1.1; }
    if (esq > 0.5) {
      float fila = floor(v / 0.34), ancho = mod(fila, 2.) < 1. ? 0.5 : 0.28;
      bool ini = mod(esq, 2.) > 0.5, fin = esq > 1.5;
      float d = min(ini ? u : 1e3, fin ? L - u : 1e3);
      if (d < ancho) {
        c = vec3(0.55, 0.42, 0.24) * (0.88 + 0.2 * h21(vec2(fila, step(L * 0.5, u))));
        if (fract(v / 0.34) < 0.07 || ancho - d < 0.025) c *= 0.7;
        capa = 0.; f = 1.; tipo = 1.;
      }
    }
    s.uv = q / t; s.fuerza = rel;
    bool revoco = tipo == 3. || tipo == 7. || tipo == 9.;
    // Reparto de sillares: hiladas de alto variable y piezas de ancho distinto. Va antes de leer la foto porque cada pieza lee su propio trozo.
    float fila = 0., hf = 1., y = 0., an = 1., x = 0.; vec2 id = vec2(0.), gx = vec2(0.), gy = vec2(0.), us = s.uv, vuelta = vec2(1.);
    if (sillar) {
      float par = floor(v / 0.72), alt = 0.3 + 0.12 * h21(vec2(par, 5.)), vv = v - par * 0.72, arriba = step(alt, vv);
      fila = par * 2. + arriba; hf = arriba > 0.5 ? 0.72 - alt : alt; y = arriba > 0.5 ? vv - alt : vv;
      an = 0.46 + 0.42 * h21(vec2(fila, 3.)); float uu = u + an * h21(vec2(fila, 7.)); id = vec2(floor(uu / an), fila); x = fract(uu / an) * an;
      // Trozo, vuelta y tamaño propios de cada pieza: los desconchones de la foto ya no caen en fila.
      float az = h21(id + 5.3), tam = 0.88 + 0.26 * h21(id + 2.9);
      vuelta = vec2(az > 0.5 ? 1. : -1., fract(az * 2.) > 0.5 ? 1. : -1.);
      gx = dFdx(s.uv) * tam; gy = dFdy(s.uv) * tam; us = s.uv * tam * vuelta + vec2(h21(id + 13.1), h21(id + 27.7));
    }
    vec3 g = sillar ? granoSillar(us, capa, gx, gy) : revoco ? granoVario(s.uv, capa, 0.5) : grano(s.uv, capa, f);
    // Los agujeros negros de la foto (un 0,5 % de ella) se quedan en picaduras del tono de la piedra.
    if (tipo == 1.) g = max(g, vec3(0.3));
    s.c = c * g;
    s.rel = sillar ? relieSillar(us, capa, gx, gy) : relie(s.uv, capa).rgb;
    if (sillar) s.rel.xy = 0.5 + (s.rel.xy - 0.5) * vuelta;
    if (revoco) {
      s.c *= 0.93 + 0.13 * nubes(q * 0.7);
      if (arido) {
        // Árido grueso proyectado: granos de uno a tres centímetros, claros y oscuros, que de lejos se funden en un moteado.
        float fb = max(fwidth(u), fwidth(v)), nit = smoothstep(0.03, 0.006, fb), g1 = ruido(q * 54.), g2 = ruido(q * 95. + 7.), e = 0.006;
        s.c *= mix(1., 0.7 + 0.42 * g1 + 0.24 * g2, nit) * (0.95 + 0.1 * ruido(q * 7.));
        s.c = mix(s.c, vec3(0.58, 0.46, 0.29), 0.45 * nit * step(0.86, h21(floor(q * 48.) + floor(3. * vec2(g1, g2)))));
        s.rel = vec3(0.5 + 1.1 * nit * vec2(ruido((q + vec2(e, 0.)) * 54.) - g1, ruido((q + vec2(0., e)) * 54.) - g1), 0.96); s.fuerza = 1.5;
      }
      if (tipo == 7.) {
        // Revoco viejo de cal: las piedras asoman una a una, en hiladas, entre la cal gastada; solo abajo y en algún corro se ha caído del todo.
        float alto = pie > -900. ? clamp((v - pie) / 4., 0., 1.) : 0.6;
        float k = nubes(q * vec2(0.9, 1.1) + 11.) + (sucio ? -0.08 - alto * 0.06 : leve ? 0.05 - alto * 0.16 : 0.13 - alto * 0.24);
        float borde = smoothstep(0.57, 0.6, k);
        vec3 piedra = vec3(0.47, 0.36, 0.23) * grano(q / 2.3, 3., 1.);
        vec3 cal = s.c * mix(1., 0.75, smoothstep(0.5, 0.57, k)) * grano(q / 3., 1., 0.8);
        float vv = v + 0.05 * ruido(vec2(u * 1.3, 3.)), hp = 0.17, fi = floor(vv / hp), ap = 0.24 + 0.14 * h21(vec2(fi, 3.)), uu = u + ap * h21(vec2(fi, 9.));
        vec2 ip = vec2(floor(uu / ap), fi), pp = vec2(fract(uu / ap) - 0.5, fract(vv / hp) - 0.5), r = vec2(h21(ip + 1.3), h21(ip + 6.1));
        pp = (pp - 0.14 * (r - 0.5)) / (vec2(0.34, 0.34) + 0.16 * r.yx);
        float fb = max(fwidth(u), fwidth(v)) * 6., gasto = nubes(q * vec2(0.5, 0.6) + 40.), dp = mix(length(pp), max(abs(pp.x), abs(pp.y)), 0.45) + 0.75 * (ruido(q * 15. + r * 9.) - 0.5);
        float sale = step(h21(ip + 17.7), (sucio ? 0.03 : 0.08) + (sucio ? 0.12 : 0.72) * smoothstep(0.38, 0.66, gasto) + (sucio ? 0. : 0.12 * (1. - alto)));
        float pz = sale * smoothstep(1.08 + fb, 0.94 - fb, dp), som = sale * smoothstep(1.36 + fb, 1.04, dp) * (1. - pz);
        vec3 una = mix(vec3(0.5, 0.38, 0.24), vec3(0.4, 0.35, 0.28), r.x) * (0.62 + 0.45 * r.y) * grano(q / 1.6 + r, 0., 1.);
        cal *= (0.93 + 0.12 * ruido(q * 17.)) * (1. - 0.22 * som);
        s.c = mix(mix(cal, una, pz), piedra, borde);
        s.rel = mix(vec3(s.rel.xy + 0.22 * pp * som, s.rel.z), relie(q / 2.3, 3.).rgb, borde);
        s.fuerza = mix(s.fuerza, 1.3, borde);
      }
      // Churretes verticales bajo aleros y alféizares.
      float ch = ruido(vec2(u * 5., v * 0.35)) * ruido(vec2(u * 1.3 + 5., v * 0.2));
      s.c *= 1. - 0.15 * smoothstep(0.35, 0.75, ch);
    }
    if (bloque) {
      float fila = floor(v / 0.2), uu = u / 0.4 + 0.5 * mod(fila, 2.), fb = max(fwidth(u), fwidth(v)) * 0.7, nit = smoothstep(0.12, 0.02, fb);
      vec2 f2 = vec2(fract(uu) * 0.4, fract(v / 0.2) * 0.2), bo = min(f2, vec2(0.4, 0.2) - f2);
      float lad = smoothstep(0.004 - fb, 0.011 + fb, min(bo.x, bo.y));
      vec3 cl = c * mix(vec3(1.), g, 0.35) * mix(1., 0.93 + 0.14 * h21(vec2(floor(uu), fila)), nit) * (0.93 + 0.12 * nubes(q * 0.6)) * (0.94 + 0.12 * ruido(q * 34.) * nit);
      s.c = mix(cl * 0.96, mix(c * 0.6, cl, lad), nit);
      s.rel = vec3(s.rel.xy + 0.3 * vec2(f2.x < 0.2 ? -1. : 1., f2.y < 0.1 ? -1. : 1.) * step(bo, vec2(0.014)) * nit, 0.9); s.fuerza = 0.8;
    }
    if (sillar) {
      // Tono propio de cada sillar y junta rehundida.
      vec2 bo = min(vec2(x, y), vec2(an, hf) - vec2(x, y));
      float irr = 0.004 * (ruido(q * 14.) - 0.5), fb = max(fwidth(u), fwidth(v)) * 0.7, dj = min(bo.x, bo.y) + irr, nit = smoothstep(0.12, 0.02, fb);
      float pz = smoothstep(0.005 - fb, 0.013 + fb, dj), r1 = h21(id + 1.7), r2 = h21(id + 9.3);
      vec3 to = mix(vec3(0.86, 0.8, 0.72), vec3(1.16, 1.1, 1.0), r1); to = mix(to, vec3(1.12, 0.86, 0.68), step(0.84, r2)); to = mix(to, vec3(0.8, 0.82, 0.84), step(r2, 0.1));
      vec3 cl = s.c * mix(vec3(1.), to, nit) * (0.84 + 0.3 * nubes(q * 2.2 + r1 * 20.));
      cl *= 1. - 0.16 * smoothstep(0.55, 0.75, ruido(q * 9. + r2 * 30.));
      s.c = mix(mix(cl, c * 0.62, 0.12), mix(c * 0.52, cl, pz), nit);
      vec2 g = vec2(x < an * 0.5 ? -1. : 1., y < hf * 0.5 ? -1. : 1.) * step(bo, vec2(0.016)) * nit;
      s.rel = vec3(s.rel.xy + 0.35 * g, 0.9); s.fuerza = 1.;
    }
    if (tipo == 9.) {
      // Hastial de tendido pardo rojizo, liso y muy manchado: cercos grandes, rojizos y negruzcos.
      s.c = mix(s.c, vec3(0.25, 0.14, 0.095) * grano(s.uv, capa, 0.6), 0.4 * smoothstep(0.46, 0.66, nubes(q * vec2(0.9, 0.6) + 23.)));
      s.c *= mix(0.78, 1.2, smoothstep(0.3, 0.62, nubes(q * vec2(1.6, 0.7) + 4.)));
    }
    if (tipo == 8.) {
      // Ladrillo cara vista: soga de 24 cm y tendel oscuro rehundido.
      float hil = 0.064, fila = floor(v / hil), uu = u + mod(fila, 2.) * 0.125;
      vec2 id = vec2(floor(uu / 0.25), fila), f2 = vec2(fract(uu / 0.25) * 0.25, fract(v / hil) * hil);
      float nit = smoothstep(0.02, 0.005, fwidth(v)), fb = max(fwidth(u), fwidth(v)) * 0.6;
      vec2 bo = min(f2, vec2(0.25, hil) - f2);
      float lad = smoothstep(0.002 - fb, 0.0065 + fb, min(bo.x, bo.y));
      vec3 cl = c * (0.86 + 0.26 * h21(id)) * mix(vec3(1.), grano(q / 1.1, 0., 1.), 0.6);
      vec3 mo = c.r > 0.25 && c.r > c.g * 2.5 ? vec3(0.62, 0.55, 0.46) : mix(c * 0.45, vec3(0.2, 0.18, 0.16), 0.4);
      s.c = mix(mix(cl, mo, 0.2), mix(mo, cl, lad), nit);
      vec2 g = vec2(f2.x < 0.0065 ? -1. : f2.x > 0.2435 ? 1. : 0., f2.y < 0.0065 ? -1. : f2.y > hil - 0.0065 ? 1. : 0.);
      s.rel = vec3(0.5 + 0.4 * g * nit, 0.82); s.fuerza = 1.;
    }
    if (pie > -900.) {
      float h = v - pie;
      float sucio = smoothstep(0.75, 0., h - 0.35 * nubes(vec2(u * 1.4, 0.)));
      s.c *= mix(vec3(1.), vec3(0.62, 0.57, 0.5), sucio * 0.75);
      s.c *= mix(0.72, 1., smoothstep(-0.02, 0.14, h));
    }
    s.rug = s.rel.b;
    return s;
  }
  if (tipo > -0.5) { s.c *= 0.95 + 0.08 * ruido(w.xz * 3. + w.y * 5.); return s; }
  int m = int(-tipo + 0.5);
  // Coordenadas sobre la propia cara: a lo largo (horizontal) y a favor de la pendiente.
  vec2 hz = length(n.xz) > 0.02 ? normalize(n.xz) : vec2(0., 1.);
  float ny = abs(n.y);
  vec2 plano = ny > 0.98 ? w.xz : vec2(dot(w.xz, vec2(-hz.y, hz.x)), ny > 0.05 && ny < 0.98 && m == 1 ? dot(w.xz, hz) / max(ny, 0.2) : w.y);
  if (ny > 0.7 && m != 1) plano = m == 2 && length(n.xz) > 0.02 ? vec2(dot(w.xz, vec2(-hz.y, hz.x)), dot(w.xz, hz)) : w.xz;
  float capa = 0., t = 2., f = 0.8, rel = 0.6;
  // En una pared de tierra la planta apenas cambia y el dibujo salía estirado en rayas: ahí se le suma la altura, según a dónde mire.
  bool talud = ny < 0.7;
  vec2 lad = !talud ? w.xz : abs(n.x) > abs(n.z) ? vec2(w.x - sign(n.x) * w.y, w.z) : vec2(w.x, w.z - sign(n.z) * w.y);
  float gir = a.y / 40., dis = distance(w, cameraPosition);
  if (m == 7) {
    // Adoquín de doble T a ras de calle: cada pieza con su tono y la junta con tierra.
    vec2 p = gira(w.xz, gir); float fila = floor(p.y / 0.1);
    p.x += mod(fila, 2.) * 0.1 + 0.014 * (abs(fract(p.y / 0.1) - 0.5) * 4. - 1.);
    vec4 z = pieza(p, vec2(0.2, 0.1), 0.007);
    s.uv = w.xz / 1.1;
    vec3 t1 = c * (0.76 + 0.42 * z.w) * mix(vec3(1.), vec3(1.08, 0.97, 0.9), h21(vec2(z.w, 3.)));
    t1 *= grano(s.uv, 8., 0.85) * (0.84 + 0.3 * nubes(w.xz * 0.5));
    s.c = mix(vec3(0.17, 0.145, 0.115), t1, z.z);
    vec2 g = (z.xy / vec2(0.2, 0.1) - 0.5) * 2.;
    s.rel = vec3(0.5 + 0.42 * sign(g) * smoothstep(0.82, 1., abs(g)), relie(s.uv, 8.).b);
    s.fuerza = 0.9 * smoothstep(30., 8., dis); s.uv = p; s.rug = 0.93; return s;
  }
  if (m == 18 || m == 19) {
    // Baldosa de la plaza (25 cm, con sus cuatro pastillas) y losa abujardada de la acera (60 x 40 cm).
    vec2 p = gira(w.xz, gir), t = m == 18 ? vec2(0.25) : vec2(0.6, 0.4);
    if (m == 19) p.x += mod(floor(p.y / t.y), 2.) * 0.3;
    vec4 z = pieza(p, t, m == 18 ? 0.006 : 0.011);
    s.uv = w.xz / (m == 18 ? 0.9 : 1.2);
    vec3 fo = grano(s.uv, 8., 0.9);
    float mota = h21(floor(w.xz * 240.));
    vec3 t1 = c * (0.86 + 0.24 * z.w) * fo * mix(1., 0.86 + 0.28 * mota, smoothstep(9., 2., dis));
    if (m == 18) { vec4 z2 = pieza(p, vec2(0.125), 0.004); t1 *= mix(1., 0.8 + 0.2 * z2.z, smoothstep(14., 5., dis)); }
    // Desgaste, cercos de agua y alguna pieza cambiada.
    float n1 = nubes(w.xz * 0.45 + 9.);
    t1 *= 0.82 + 0.34 * n1; t1 = mix(t1, t1 * vec3(0.72, 0.7, 0.66), smoothstep(0.6, 0.78, nubes(w.xz * 1.3 + 40.)) * 0.7);
    if (z.w > 0.965) t1 *= vec3(1.16, 1.12, 1.08);
    s.c = mix(c * vec3(0.3, 0.29, 0.27), t1, z.z);
    vec2 g = (z.xy / t - 0.5) * 2., bo = 1. - 0.02 / t;
    vec3 rr = relie(s.uv, 8.).rgb;
    s.rel = vec3(0.5 + (rr.xy - 0.5) * 0.8 + 0.4 * sign(g) * smoothstep(bo, vec2(1.), abs(g)), rr.b);
    s.fuerza = 0.75 * smoothstep(40., 8., dis); s.rug = 0.88; return s;
  }
  if (m == 20) {
    // Agua de arroyo y de pilón: fondo oscuro con manchas suaves y un rizado menudo que avanza despacio, sin girar.
    float f1 = nubes(w.xz * 0.9), f2 = ruido(w.xz * 3.1 + vec2(uT * 0.05, 0.));
    // El tono claro de los vértices marca el agua que rompe en las piedras: vetas finas que se deshacen, nunca un parche liso.
    float es = smoothstep(0.055, 0.24, c.r) * step(c.b, 0.6);
    float ve = smoothstep(0.5, 0.78, ruido(w.xz * 9. + vec2(uT * 0.45, -uT * 0.2)) * 0.55 + ruido(w.xz * 23. - vec2(uT * 0.3, uT * 0.5)) * 0.45);
    vec3 hondo = c.b > 0.6 ? c : min(c, vec3(0.03, 0.036, 0.029));
    s.c = hondo * (0.78 + 0.34 * f1 + 0.08 * f2) + vec3(0.3, 0.34, 0.32) * es * ve * 0.7;
    vec2 a1 = w.xz * 5.5 + vec2(uT * 0.32, uT * 0.12), a2 = w.xz * 9. + vec2(uT * 0.18, -uT * 0.3);
    vec2 riz = vec2(ruido(a1) + 0.5 * ruido(a2) - 0.75, ruido(a1 + 31.) + 0.5 * ruido(a2 + 17.) - 0.75);
    s.uv = w.xz; s.rel = vec3(0.5 + (0.05 + 0.11 * es) * riz * smoothstep(45., 6., dis), 0.05); s.fuerza = 1.; s.rug = 0.1; return s;
  }
  if (m == 21) {
    vec2 q = fract(plano / vec2(0.166)); float li = step(0.05, min(q.x, q.y));
    s.c = mix(vec3(0.16, 0.18, 0.22), c, li); s.rug = 0.12; s.met = 0.2; return s;
  }
  if (m == 24) {
    // Placa ondulada de fibrocemento: onda de 17,7 cm a favor de la pendiente, solapes cada 1,4 m, verdín y musgo.
    vec2 h = length(n.xz) > 0.02 ? normalize(n.xz) : vec2(0., 1.); float x = dot(w.xz, vec2(-h.y, h.x)), y = dot(w.xz, h) / max(ny, 0.3), fa = x / 0.177 * 6.2832, nit = smoothstep(0.12, 0.03, fwidth(x));
    float on = 0.5 + 0.5 * cos(fa), mu = smoothstep(0.6, 0.72, nubes(vec2(x * 1.6, y * 0.7) + 9.) + 0.12 * (0.5 - on));
    vec3 cl = c * grano(vec2(x, y) / 2.4, 8., 0.8) * (0.8 + 0.36 * nubes(vec2(x * 1.1, y * 0.35)));
    cl = mix(cl, vec3(0.13, 0.13, 0.045) * (0.7 + 0.6 * ruido(vec2(x, y) * 21.)), 0.75 * mu);
    s.c = cl * mix(1., 0.5 + 0.62 * on, nit) * (1. - 0.35 * nit * smoothstep(0.03, 0.008, abs(fract(y / 1.4) - 0.5) * 1.4));
    s.uv = vec2(x, y); s.rel = vec3(0.5 + 0.34 * sin(fa) * nit, 0.5, 0.9); s.fuerza = 1.; s.rug = 0.92; return s;
  }
  if (m == 1) { capa = 6.; t = 2.2; f = 0.95; rel = 1.6; s.c *= 0.8 + 0.4 * nubes(w.xz * 0.5); }
  else if (m == 2) { capa = 7.; t = 1.6; f = 0.75; rel = 0.7; }
  else if (m == 3) { s.rug = 0.42; s.met = 0.35; s.c *= 0.9 + 0.2 * ruido(w.xz * 6. + w.y * 9.); return s; }
  else if (m == 4) { s.rug = 0.06; s.met = 0.; s.c *= 0.7 + 0.6 * nubes(plano * 0.8); return s; }
  else if (m == 5) { capa = 0.; t = 2.4; }
  else if (m == 6) { vec2 h6 = ny > 0.6 ? w.xz : plano; // en las paredes, el dibujo sigue la cara
    capa = 8.; t = 3.; f = 0.7; rel = 0.5;
    float p = nubes(h6 * 0.16); s.c *= 0.86 + 0.26 * p; s.c *= 1. - 0.16 * smoothstep(0.56, 0.62, nubes(h6 * 0.55 + 31.));
    s.c *= grano(h6 / 4.6, 9., 0.32) * mix(1., 0.9, smoothstep(0.4, 0.75, ruido(h6 * 1.7)));
    s.c *= mix(vec3(1.), vec3(0.8, 0.77, 0.72), smoothstep(0.52, 0.75, nubes(h6 * 0.09 + 77.)));
    if (dis < 45.) {
      // Grietas finas, árido visto y parches de cemento, como en las losas reales.
      float nn = smoothstep(45., 18., dis), an = max(fwidth(h6.x), fwidth(h6.y));
#ifndef LIGERO
      // La grieta sigue el borde entre celdas irregulares: tramos casi rectos y quebrados, solo en algunas losas.
      float zona = smoothstep(0.54, 0.64, ruido(h6 * 0.21 + 61.));
      if (zona > 0.01 && dis < 26.) {
        vec2 pg = h6 * 0.38 + 0.05 * vec2(ruido(h6 * 5.), ruido(h6 * 5. + 31.)) + 0.1 * vec2(ruido(h6 * 1.3), ruido(h6 * 1.3 + 17.)), ig = floor(pg);
        float d1 = 9., d2 = 9.;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          vec2 q = ig + vec2(i, j); float dd = distance(pg, q + vec2(h21(q), h21(q + 57.)));
          if (dd < d1) { d2 = d1; d1 = dd; } else d2 = min(d2, dd);
        }
        s.c *= 1. - 0.45 * zona * smoothstep(26., 12., dis) * smoothstep(0.0035 + an * 0.6, 0.0005, (d2 - d1) * 0.5) * smoothstep(0.35, 0.6, ruido(h6 * 0.9 + 3.));
      }
#endif
      float par = step(0.8, h21(floor(h6 / vec2(2.3, 1.9) + 0.35 * ruido(h6 * 0.6))));
      s.c *= mix(1., 0.9, par * nn);
      s.c *= mix(1., 0.84 + 0.32 * h21(floor(h6 * 170.)), smoothstep(8., 1.5, dis));
      rel = 0.9;
    } }
  else if (m == 8) { capa = 9.; t = 3.; f = 0.7; rel = 0.6; s.c *= 0.88 + 0.22 * nubes(w.xz * 0.2); }
  else if (m == 9 || m == 22) {
    vec2 uo = (w.xz - uOrto.xy) / uOrto.zw;
    float enO = step(0., uo.x) * step(uo.x, 1.) * step(0., uo.y) * step(uo.y, 1.);
    float cerca = smoothstep(120., 15., distance(w, cameraPosition));
    vec3 o1 = textureGrad(tOrto, uo, dFdx(uo), dFdy(uo)).rgb;
    vec2 ul = (w.xz - uLejos.xy) / uLejos.zw;
    vec3 o = mix(texture(tLejos, ul).rgb, o1, enO);
    // De cerca la foto aérea solo da el tono general: sus manchas borrosas se cambian por grano nítido, y se templan blancos y amarillos.
    vec3 lisa = mix(textureLod(tLejos, ul, 1.).rgb, textureLod(tOrto, uo, 5.).rgb, enO);
    // De la foto, en la pared, solo el tono. Entra poco a poco con la cuesta: de golpe dejaba triángulos de otro color en los taludes.
    o = mix(o, lisa, cerca * smoothstep(0.72, 0.4, ny)); if (ny > 0.45) lad = w.xz;
    float hierba = o.g - max(o.r, o.b) * 0.97;
    o = mix(o, mix(o, lisa, 0.85), cerca);
    float lu = dot(o, vec3(0.3, 0.6, 0.1)); o *= mix(1., min(1., 0.36 / max(lu, 0.01)), cerca * 0.8);
    o = mix(o, vec3(lu * 1.02, lu, lu * 0.8) * min(1., 0.36 / max(lu, 0.01)), smoothstep(0.55, 0.75, 1. - o.b / max(o.r, 0.01)) * 0.7);
    // Azules y violetas de la foto aérea (sombras, coches, toldos): a gris tierra.
    o = mix(o, dot(o, vec3(0.3, 0.6, 0.1)) * vec3(1.08, 1., 0.86), smoothstep(-0.01, 0.03, o.b - min(o.r, o.g) * 0.97));
    // El tono propio no aclara más que la foto: los caminos de tierra salían como cintas claras de borde recto sobre el prado.
    float lo = dot(o, vec3(0.3, 0.6, 0.1)), pw = smoothstep(0.4, 0.62, c.b / max(c.r, 0.001));
    vec3 cb = (m == 22 ? vec3(0.216, 0.181, 0.144) : c); cb *= min(1., (lo * 1.1 + 0.03) / max(dot(cb, vec3(0.3, 0.6, 0.1)), 0.001)); cb = mix(o * 1.12, cb, 0.35);
    s.c = mix(o, mix(o * 1.12, cb, 0.14), cerca) * 0.95;
    // La foto dice cuánta hierba hay; el borde lo pone un ruido fino, para que salgan corros de hierba y calvas de tierra y no un difuminado.
    // Los corros siguen el sitio y no la cara: con lad cambiaban de golpe entre dos triángulos en cuesta y la hierba salía en picos rectos.
    vec2 lc = w.xz + w.y * vec2(0.7, 0.45);
    float n1 = nubes(lc * 0.9), n2 = nubes(lc * 3.1 + 9.);
    s.c *= mix(1., 0.86 + 0.14 * n1 + 0.14 * n2, cerca);
    // En proporción a la luz de la foto: el prado agostado o en sombra también es hierba.
    float verde = smoothstep(-0.12, 0.1, hierba / max(dot(o1, vec3(0.3, 0.6, 0.1)), 0.02));
    float corro = smoothstep(0.38, 0.62, verde * 0.62 + (n1 - 0.5) * 0.75 + (n2 - 0.5) * 0.65 + 0.19);
    verde = mix(verde, corro, cerca);
    float lz = dot(s.c, vec3(0.3, 0.6, 0.1));
    s.c = mix(s.c, lz * mix(vec3(1.16, 0.97, 0.72), vec3(0.52, 0.68, 0.38), verde), cerca * mix(0.7, 0.8, verde));
    s.uv = lad / 2.;
    float lej = smoothstep(90., 10., distance(w, cameraPosition));
    s.c *= mix(granoVario(s.uv, 11., 0.75 * lej), granoVario(s.uv, 12., 0.7 * lej), verde);
#ifndef LIGERO
    s.c *= mix(vec3(1.), granoVario(lad / 0.62 + 3.7, 12., 0.8), verde * smoothstep(16., 3., distance(w, cameraPosition)));
#endif
    s.rel = mix(texture(tRelieve, vec3(s.uv, 11.)).rgb, texture(tRelieve, vec3(s.uv, 12.)).rgb, verde);
    s.fuerza = 0.9 * lej; s.rug = 0.95;
    if (m == 22 && pw < 0.999) {
      // Talud de tierra: terrones con hierba donde la pendiente deja que agarre. Hacia el borde de la malla se funde con el prado, con su mismo verde.
      float man = nubes(w.xz * 0.16 + 5.), fino = nubes(w.xz * 0.7);
      float ve = smoothstep(0.34, 0.66, man * 0.5 + fino * 0.22 + (ny - 0.78) * 1.5 + 0.14);
      vec3 ti = c * (0.74 + 0.26 * fino) * vec3(0.98, 1.02, 1.06) * mix(0.92, 1.08, nubes(w.xz * 0.09 + 31.));
      vec3 hi = mix(vec3(0.075, 0.1, 0.05), vec3(0.115, 0.125, 0.068), nubes(w.xz * 0.33 + 12.));
      vec2 ut = lad / 1.9; vec3 ta = mix(ti * granoVario(ut, 11., 0.75 * lej), hi * granoVario(ut, 12., 0.8 * lej), ve);
      float q = smoothstep(0.25, 0.75, pw + (fino - 0.5) * 0.35 * (1. - abs(pw * 2. - 1.)));
      s.c = mix(ta, s.c, q); s.rel = mix(mix(relie(ut, 11.).rgb, relie(ut, 12.).rgb, ve), s.rel, q);
    }
    return s;
  }
  else if (m == 10) {
    // Hierba: la foto da la hebra y casi nada de color (su tierra naranja la hacía parecer una alfombra); el tono lo pone cada paño.
    s.uv = plano / 1.7; vec3 g = granoVario(s.uv, 12., 0.95); g = mix(dot(g, vec3(0.3, 0.59, 0.11)) * vec3(1.04, 1.02, 0.72), g, 0.3);
    s.c *= g * (0.9 + 0.2 * nubes(w.xz * 0.35)) * mix(vec3(1.), vec3(1.1, 1.03, 0.9), smoothstep(0.4, 0.75, nubes(w.xz * 0.6 + 5.)) * 0.6);
    s.rel = relie(s.uv, 12.).rgb; s.fuerza = 0.9; s.rug = s.rel.b; return s;
  }
  else if (m == 23) {
    // Tierra de labor: grano de tierra removida, con terrones más oscuros y sin hierba.
    float lb = smoothstep(120., 12., dis), n1 = nubes(w.xz * 0.45 + 3.), n2 = nubes(w.xz * 3.3 + 11.);
    s.uv = w.xz / 1.4; s.c = c * (0.84 + 0.2 * n1 + 0.14 * n2) * granoVario(s.uv, 11., 0.9 * lb);
    s.rel = relie(s.uv, 11.).rgb; s.fuerza = 1.2 * lb; s.rug = 0.97; return s;
  }
  else if (m == 15) { s.rug = 0.8; s.c *= 0.75 + 0.5 * nubes(w.xz * 3. + w.y * 2.); return s; }
  else if (m == 11) { capa = 8.; t = 1.3; f = 0.6; rel = 0.4; }
  else if (m == 12) { s.rug = 0.5; s.c *= 0.96 + 0.06 * ruido(w.xz * 3. + w.y); return s; }
  else if (m == 13) { s.rug = 0.95; s.c *= 0.88 + 0.2 * sin(plano.x * 55.); return s; }
  else if (m == 16 || m == 17) {
    // Lamas: perfil curvo y ranura oscura, sin gastar geometría.
    float paso = m == 16 ? 0.052 : 0.085, y = w.y / paso, f1 = fract(y), nit = smoothstep(0.7, 0.2, fwidth(y));
    s.c *= mix(0.9, (0.55 + 0.5 * smoothstep(0.02, 0.22, f1)) * (0.94 + 0.1 * f1), nit);
    s.c *= 0.95 + 0.07 * ruido(vec2(plano.x * 0.7, floor(y)));
    s.uv = vec2(plano.x, y); s.rel = vec3(0.5, 0.5 + 0.38 * (f1 - 0.45) * 1.4, 0.5); s.fuerza = nit; s.rug = 0.5; return s;
  }
  else if (m == 14) { capa = 8.; t = 0.9; f = 0.75; rel = 0.5; }
  s.uv = plano / t;
  s.c *= m == 1 || m == 2 || m == 7 ? grano(s.uv, capa, f) : max(granoVario(s.uv, capa, f), vec3(capa == 0. ? 0.44 : 0.));
  s.rel = relie(s.uv, capa).rgb;
  s.fuerza = rel; s.rug = s.rel.b;
  return s;
}
vec3 relieve(vec3 N, vec3 p, vec2 uv, vec3 t, float fuerza) {
  vec3 q0 = dFdx(p), q1 = dFdy(p); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  float det = max(dot(T, T), dot(B, B));
  if (det < 1e-12) return N;
  vec3 m = vec3((t.xy * 2. - 1.) * fuerza, 1.);
  float k = inversesqrt(det);
  return normalize(T * m.x * k + B * m.y * k + N);
}
Sup sup;
`;

const hueca = () => { const t = new DataArrayTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; };
/** Valores que comparten todos los materiales: reloj del agua y texturas de alta definición (se cargan al acercarse). */
export const comunes = { uT: { value: 0 }, u2k: { value: 0 }, tGrano2: { value: hueca() }, tRelieve2: { value: hueca() } };

/** Un único material para todo lo que sale de Malla. `capa` separa superficies casi coplanares. */
export function materialMuros(mats: Materiales, capa = 0) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comunes); s.uniforms.uCapa = { value: capa * 0.0012 };
    s.uniforms.tGrano = fotoInicial('tGrano', mats.grano);
    s.uniforms.tRelieve = fotoInicial('tRelieve', mats.relieve);
    s.uniforms.tOrto = fotoInicial('tOrto', mats.orto);
    s.uniforms.uOrto = { value: new Vector4(...(ORTO.casco as [number, number, number, number])) };
    s.uniforms.tLejos = fotoInicial('tLejos', mats.lejos);
    s.uniforms.uLejos = { value: new Vector4(...(ORTO.lejos as [number, number, number, number])) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uCapa;\n' + GLSL_V)
      // Adelanta la profundidad en proporción a la distancia. Con polygonOffset, el canto de los postes asomaba por delante de las señales.
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (uCapa > 0.) { vec4 ade = projectionMatrix * vec4(mvPosition.xyz * (1. - uCapa), 1.); gl_Position.z = ade.z / ade.w * gl_Position.w; }')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= vColor.rgb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAsp = tipo > 0.5 ? vec4(muro.xy / 400., tipo, muro.z < -32700. ? -999. : muro.z / 400.) : vec4(0., giro, tipo, 0.); vMun = (modelMatrix * vec4(position, 1.)).xyz; vNor = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\nsup = superficie(diffuseColor.rgb, vAsp, vMun, normalize(vNor)); diffuseColor.rgb = sup.c;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(sup.rug, 0.05, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sup.met;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (sup.fuerza > 0.) normal = relieve(normal, -vViewPosition, sup.uv, sup.rel, sup.fuerza);');
  };
  if (TACTIL) m.defines = { ...m.defines, LIGERO: '' };
  m.customProgramCacheKey = () => 'muros10o';
  return m;
}

// En el archivo único, `data-de` apunta a la copia ligera ya incrustada para no repetirla.
const incrustado = (id: string): string | undefined => { const e = document.getElementById(id); return e?.dataset.de ? incrustado(e.dataset.de) : e?.textContent || undefined; };
const ruta = (n: string) => incrustado('mat-' + n.replace(/\W/g, '-')) || `${import.meta.env.BASE_URL}mat/${n}${import.meta.env.MARCA}`;

async function imagen(n: string): Promise<HTMLImageElement> {
  const i = new Image(), u = URL.createObjectURL(new Blob([await baja(ruta(n))], { type: 'image/webp' }));
  try { i.src = u; await i.decode(); return i; } finally { URL.revokeObjectURL(u); }
}

/** Descomprime y apila las fotos en otro hilo, para que la página no se quede parada. */
function apilada(data: Uint8Array<ArrayBuffer>, talla: number, capas: number, anis: number) {
  const t = new DataArrayTexture(data, talla, talla, capas);
  t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = 1006;
  t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null as unknown as Uint8Array<ArrayBuffer>; t.onUpdate = null; };
  return t;
}
/** Todas las fotos de materiales en pequeño, en una sola hoja. */
function hoja(anis: number): Promise<[DataArrayTexture, DataArrayTexture]> {
  const T = 256, n = T * T * 4 * CAPAS;
  return new Promise((ok, mal) => {
    const w = new Apila(); w.onerror = (e) => { w.terminate(); mal(new Error(e.message)); };
    w.onmessage = ({ data }: MessageEvent<ArrayBuffer | string>) => { w.terminate(); if (typeof data === 'string') mal(new Error(data)); else ok([apilada(new Uint8Array(data, 0, n), T, CAPAS, anis), apilada(new Uint8Array(data, n, n), T, CAPAS, anis)]); };
    // La baja la página, que ya la tiene pedida desde el principio, y se la pasa al otro hilo.
    baja(ruta('ini/hoja.webp')).then((b) => { const u = URL.createObjectURL(new Blob([b])); setTimeout(() => URL.revokeObjectURL(u), 60000); w.postMessage({ talla: T, urls: [u], hoja: CAPAS * 2 }); }, mal);
  });
}
function pila(talla: number, letra: string, anis: number, capas = Array.from({ length: CAPAS }, (_, i) => i)): Promise<DataArrayTexture> {
  return new Promise((ok, mal) => {
    const w = new Apila();
    w.onerror = (e) => { w.terminate(); mal(new Error(e.message)); };
    w.onmessage = ({ data }: MessageEvent<ArrayBuffer | string>) => {
      w.terminate();
      if (typeof data === 'string') return mal(new Error(data));
      const t = new DataArrayTexture(new Uint8Array(data), talla, talla, capas.length);
      t.format = RGBAFormat; t.type = UnsignedByteType;
      t.wrapS = t.wrapT = RepeatWrapping;
      t.minFilter = LinearMipmapLinearFilter; t.magFilter = 1006;
      t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true;
      t.onUpdate = () => { t.image.data = null as unknown as Uint8Array<ArrayBuffer>; t.onUpdate = null; };
      ok(t);
    };
    w.postMessage({ talla, urls: capas.map((i) => new URL(ruta(`${talla}/${letra}${i}.webp`), location.href).href) });
  });
}

/** Fotos que comparten todos los materiales: se entra con las ligeras y las nítidas ocupan su sitio al llegar. */
const FOTOS: Record<string, { value: Texture }> = {};
/** Al preparar un material se usa la foto que haya puesta. Antes se volvía a poner la ligera del principio, ya vaciada de memoria, y paredes y suelos salían negros de repente. */
const fotoInicial = (k: string, t: Texture) => (FOTOS[k] ??= { value: t });
const foto = (k: string, t: Texture) => { if (FOTOS[k]) FOTOS[k].value = t; else FOTOS[k] = { value: t }; return FOTOS[k]; };
/** Subir fotos a la tarjeta gráfica cuesta un tirón: se hace de una en una y mientras la persona está parada (como mucho 20 s de espera). */
const parada = (quieto: () => boolean) => new Promise<void>((ok) => { const t0 = performance.now(); let n = 0; const mira = () => { n = quieto() ? n + 1 : 0; if (n >= 4 || performance.now() - t0 > 20000) ok(); else setTimeout(mira, 100); }; mira(); });
/** Con la tarjeta gráfica llena, una foto grande se queda vacía sin avisar y paredes y hierba salían negras. Se lee su nivel más pequeño: si no hay nada, se sigue con la ligera. */
function llego(gl: WebGLRenderer, t: Texture): boolean {
  const g = gl.getContext() as WebGL2RenderingContext, w = (gl.properties.get(t) as { __webglTexture?: WebGLTexture }).__webglTexture, im = t.image as { width: number; height: number; depth?: number };
  if (!w || g.isContextLost()) return false;
  const fb = g.createFramebuffer(), antes = gl.getRenderTarget(), px = new Uint8Array(4), nivel = Math.floor(Math.log2(Math.max(im.width, im.height))), pila = t instanceof DataArrayTexture; let bien = true;
  g.bindFramebuffer(g.FRAMEBUFFER, fb);
  for (let i = 0; i < (pila ? im.depth ?? 1 : 1) && bien; i++) {
    if (pila) g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, w, nivel, i); else g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, w, nivel);
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) break; // no se puede mirar: se da por buena
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); bien = px[0] + px[1] + px[2] > 6;
  }
  g.deleteFramebuffer(fb); gl.resetState(); gl.setRenderTarget(antes); return bien;
}
export async function cargarNitidas(gl: WebGLRenderer, quieto: () => boolean, pinta: () => void) {
  if (document.getElementById('datos-pueblo')) return;
  for (;;) try {
    const m = await plenas(TACTIL, gl);
    for (const [k, t] of [['tGrano', m.grano], ['tRelieve', m.relieve], ['tOrto', m.orto], ['tLejos', m.lejos]] as const) { await parada(quieto); gl.initTexture(t); if (!llego(gl, t)) { t.dispose(); continue; } const vieja = FOTOS[k]?.value; foto(k, t); vieja?.dispose(); pinta(); }
    m.cielo.dispose(); return;
  } catch { await new Promise((ok) => setTimeout(ok, 15000)); }
}

let fina: Promise<void> | null = null;
/** Santiago Mínguez y la plaza: revoco, piedra, hormigón y enfoscado a 2048 píxeles (1024 en el móvil). */
export function cargarFina(gl: WebGLRenderer, quieto: () => boolean) {
  if (fina || document.getElementById('datos-pueblo')) return;
  const talla = TACTIL ? 1024 : 2048;
  // Subir estas fotos a la tarjeta gráfica cuesta un tirón: se hace de una en una y mientras la persona está parada (como mucho 20 s de espera).
  const pausa = () => new Promise<void>((ok) => { const t0 = performance.now(); let n = 0; const mira = () => { n = quieto() ? n + 1 : 0; if (n >= 4 || performance.now() - t0 > 20000) ok(); else setTimeout(mira, 100); }; mira(); });
  fina = (async () => {
    const a = await pila(talla, 'c', 8, [2, 3, 8, 0]); await pausa(); gl.initTexture(a);
    const b = await pila(talla, 'n', 8, [2, 3, 8, 0]); await pausa(); gl.initTexture(b);
    if (!llego(gl, a) || !llego(gl, b)) { a.dispose(); b.dispose(); return; }
    comunes.tGrano2.value = a; comunes.tRelieve2.value = b; comunes.u2k.value = 1;
  })().catch(() => { /* sin alta definición se sigue con la normal */ });
}

/** Lo justo para entrar: la hoja de materiales y el terreno en pequeño. En el archivo de doble clic van ya las de siempre. */
export async function cargarMateriales(ligero: boolean): Promise<Materiales> {
  if (document.getElementById('datos-pueblo')) return plenas(ligero);
  const una = async (n: string, flip: boolean) => { const t = new Texture(await imagen(n)); t.colorSpace = SRGBColorSpace; t.flipY = flip; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [[grano, relieve], cielo, orto, lejos] = await Promise.all([hoja(4), una('512/cielo.webp', true), una('ini/orto.webp', false), una('ini/lejos.webp', false)]);
  return { grano, relieve, cielo, orto, lejos };
}

async function plenas(ligero: boolean, gl?: WebGLRenderer): Promise<Materiales> {
  const talla = ligero || document.getElementById('datos-pueblo') ? 512 : 1024, anis = ligero ? 4 : Math.min(8, gl?.capabilities.getMaxAnisotropy() ?? 8);
  const foto = async (n: string, flip: boolean) => {
    const t = new Texture(await imagen(`${talla}/${n}.webp`));
    t.colorSpace = SRGBColorSpace; t.flipY = flip; t.anisotropy = anis; t.needsUpdate = true;
    return t;
  };
  const [grano, relieve, cielo, orto, lejos] = await Promise.all([pila(talla, 'c', anis), pila(talla, 'n', anis), foto('cielo', true), foto('orto', false), foto('lejos', false)]);
  return { grano, relieve, cielo, orto, lejos };
}
