// La montagne du World Rush : un colosse de voxels en 3D (WebGL), avec un biome entre chaque village.
// Même angle de vue que le reste du jeu. Si l'ordinateur n'a pas de WebGL, makeMountain() rend l'ancienne montagne 2D.
import { BIOMES } from './data.js';
import { rng } from './battle.js';
import { climate } from './climate.js';
import { Mountain, THEMES, foeSprite, guideSprite, still } from './render.js';

const N = 130, C = (N - 1) / 2, RAD = 61, TOP = 134, A = 2.9, U = 1.9, LOW = -34, TURNS = 3.3; // cases, rayon, sommet, taille d'une case et d'un étage, bas des falaises, tours du sentier
// la hauteur de chaque sorte de décor, comme dans prop()
const tall = (b, q, s) => [q < 0.7 ? 6 + 3 * s : 1, q < 0.25 ? 15 + 5 * s : 8 + 4 * s, q < 0.22 ? 10.5 : 5.6, q < 0.45 ? 5 + 3 * s : q < 0.9 ? 12 : 9.6, q < 0.55 ? 6 + 7 * s : q < 0.8 ? 3 : 6.6, q < 0.6 ? 2 + 2 * s : 6 + 4 * s, q < 0.75 ? 8 + 5 * s : 5 + 4 * s, 5 + 12 * q][b];
const mix = (a, b, q) => a.map((x, i) => x + (b[i] - x) * q), base = (q) => Math.max(0, 1 - q) ** 1.22 * TOP;
const SPURS = [[0.9, 0.52, 7, 40], [2.5, 0.44, 8, 34], [3.9, 0.56, 8, 38], [5.2, 0.4, 7, 36], [1.7, 0.27, 5, 30], [4.6, 0.22, 5, 26], [0.2, 0.74, 7, 22], [3.2, 0.78, 6, 20]]; // pics secondaires : angle, éloignement, largeur, hauteur
const VS = `attribute vec3 pos;attribute vec3 c;attribute vec2 n;uniform vec4 v;uniform vec4 o;uniform mediump float t;uniform float lift;varying vec3 vc;varying vec4 k;varying vec3 wp;
void main(){vec3 p=pos;p.z+=lift;if(n.y>=20.)p.z+=sin(t*3.4-p.x*1.5)*.45;float rx=p.x*o.z-p.y*o.w,ry=p.x*o.w+p.y*o.z,s=rx+ry;float X=v.x+(rx-ry)*${A.toFixed(2)}*o.x,Y=v.y+(s*${(A / 2).toFixed(3)}-(p.z-22.)*${U.toFixed(2)})*o.x;gl_Position=vec4(X/v.z*2.-1.,1.-Y/v.w*2.,-(s+p.z-40.)/300.,1.);
vec2 d=n.x==1.?vec2(1.,0.):n.x==2.?vec2(0.,1.):n.x==3.?vec2(-1.,0.):vec2(0.,-1.);float a=d.x*o.z-d.y*o.w,b=d.x*o.w+d.y*o.z;float l=n.x==0.?1.:.6+.26*max(0.,a*.75-b*.55);vc=c;wp=pos;k=vec4(l,n.y,p.z,s);}`;
// fine : de près, chaque bloc montre son grain, ses joints et ses strates. De loin, tout reste uni et calme
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vc;varying vec4 k;varying vec3 wp;uniform mediump float t;uniform float me,fine;uniform vec4 th[4];uniform float amt,cov,day;uniform vec4 sc[3];uniform vec3 sT[3],sS[3];
float hs(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x*7.13);}
void main(){vec3 c=vc;float f=k.y,top=step(.95,k.x);if(f>=20.){c=(f-20.<=me?vec3(1.,.81,.25):vec3(.88,.27,.18))*(.9+.1*sin(t*3.4-k.w*.6));}else if(f>=10.){c=f-10.<=me?vec3(.96,.78,.36):c;}
if(top<.5&&f<.5)c*=mod(floor(k.z/2.6),2.)<1.?1.:.965;
if(amt>0.){float ice=step(62.,k.z);vec3 T=top>.5?mix(th[0].rgb,th[2].rgb,ice):mix(th[1].rgb,th[3].rgb,ice);float edge=k.z-cov+9.*sin(wp.x*.33+wp.y*.21)+7.*hs(floor(wp.xy*.5)),on=1.-smoothstep(-5.,3.,edge);T=mix(T,vec3(.93,.98,1.),(1.-smoothstep(0.,16.,abs(edge+9.)))*step(cov,300.)*.75);c=mix(c,T,on*amt*(f>=10.?.3:f==5.?0.:f>.5?.35:1.));}
if(sc[0].y>0.&&f!=5.&&f<20.){float R=length(wp.xy),q=1.-R/${(RAD * 0.94).toFixed(2)},a=atan(wp.y,wp.x)-.4,W=${(TURNS * 2 * Math.PI).toFixed(4)},tt=(a+6.28319*floor((q*W-a)/6.28319+.5))/W;for(int i=0;i<3;i++){vec4 z=sc[i];if(z.y<=0.)continue;float m=.006*sin(wp.x*.7+wp.z*.5)+.008*(hs(floor(wp.xy*.5))-.5),on=smoothstep(z.x-.012,z.x+.004,tt+m)*(1.-smoothstep(z.y-.004,z.y+.012,tt+m));on*=.35+.65*step(.24,hs(floor(wp.xy*.5)+7.));c=mix(c,top>.5?sT[i]:sS[i],on*z.z*(f>=10.?.3:f>.5?.4:1.));}}
if(fine>0.&&(f<.5||f==5.||f>=10.)&&f<20.){vec2 q=top>.5?wp.xy:vec2(wp.x+wp.y,wp.z*.55);float a=hs(floor(q*4.)+61.),b=hs(floor(q*vec2(1.5,2.))+17.);c*=1.+fine*((a-.5)*.13+(b-.5)*.1);if(top>.5){vec2 e=abs(fract(wp.xy)-.5);c*=1.-fine*.1*step(.44,max(e.x,e.y));if(a>.93)c*=1.+fine*.16;}else{c*=1.-fine*.12*step(.86,fract(wp.z*.5));if(b>.86)c*=1.+fine*.16;}}
float l=k.x;if(f==1.){l=1.05+.18*sin(t*2.6+k.z*.35+k.w*.2);}if(f==2.){l=.86+.2*step(.5,fract(k.z*.16+t*.9));}if(f==3.){l=l*.75+.42+.1*sin(t*1.7+k.z*.2);}if(f==4.){l=1.15;}if(f==5.){l=l*.72+.3;}
c*=l;float back=clamp(-k.w/110.,0.,.42);c*=mix(vec3(.9,.93,1.02),vec3(1.05,1.03,.98),day);c=mix(c,mix(vec3(.09,.13,.27),vec3(.46,.62,.8),day),back*(1.-.35*day));c=mix(c,mix(vec3(.10,.15,.32),vec3(.62,.78,.9),day),clamp((4.-k.z)/32.,0.,1.)*.85);gl_FragColor=vec4(c,1.);}`;

// un dessin planté dans le décor : il fait face à la caméra, mais la montagne passe devant lui
const VB = 'attribute vec2 q;uniform vec4 a;uniform vec4 b;varying vec2 uv;void main(){uv=vec2(q.x,1.-q.y);gl_Position=vec4((a.x+(q.x-.5)*b.x)/a.z*2.-1.,1.-(a.y-q.y*b.y)/a.w*2.,mix(b.z,b.w,q.y),1.);}';
const FB = 'precision mediump float;varying vec2 uv;uniform sampler2D s;void main(){vec4 c=texture2D(s,uv);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb/c.a,1.);}';

// la taille du joueur suit exactement celle du décor. De très loin seulement, il garde une taille lisible
const scaled = (z, unit) => ((z * unit) ** 4 + 0.5 ** 4) ** 0.25, QUEEN = 0.64;
// un arbre planté entre le sentier et la caméra cacherait le joueur : on ne garde que ce qui reste sous ses pieds à l'écran
const VIEW = 6, HOUSES = [[-2.6, -1.6], [2.4, -2], [-1.8, 2.5], [2.6, 1.8]];
export class Colossus {
  constructor(view, seed = 11) {
    this.v = view; this.angle = 0.6; this.zoom = 1; this.want = 1; this.near = 1; this.px = this.py = 0; const cv = (this.cv = document.createElement('canvas')); const gl = (this.gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false })); if (!gl) throw new Error('WebGL absent');
    const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }; const prog = (vs, fs, names, at) => { const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, fs)); names.forEach((n, i) => gl.bindAttribLocation(P, at + i, n)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error('WebGL refusé'); return P; };
    const Q = (this.Q = prog(VB, FB, ['q'], 3)); this.qa = gl.getUniformLocation(Q, 'a'); this.qb = gl.getUniformLocation(Q, 'b'); this.tex = new Map(); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 0, 0);
    const P = (this.P = prog(VS, FS, ['pos', 'c', 'n'], 0)); gl.useProgram(P); this.u = {}; for (const n of ['v', 'o', 't', 'me', 'th', 'amt', 'cov', 'fine', 'lift', 'sc', 'sT', 'sS', 'day']) this.u[n] = gl.getUniformLocation(P, n);
    this.build(seed); this.seed = seed; this.rock = this.pack(); this.data = []; this.crystals(); this.gems = this.pack(); this.keep = null; gl.enable(gl.DEPTH_TEST);
    this.clouds = Array.from({ length: 26 }, (_, i) => { const h = 8 + ((i * 0.618) % 1) * 104; return { a: i * 2.4, r: 12 + RAD * (1 - h / TOP) * 1.08, h, w: 34 + (i * 13) % 46 }; });
    this.fogs = Array.from({ length: 46 }, (_, i) => { const h = TOP * (0.02 + 0.8 * ((i * 0.618) % 1)); return { a: i * 2.4, r: 8 + RAD * (1 - h / TOP) * 1.05, h, w: 46 + (i * 7) % 40, n: i % 3, v: 0.5 + (i % 5) * 0.2 }; });
    // la brume d'un event : un anneau de nuages au pied de la montagne. Il tourne avec elle
    this.mist = Array.from({ length: 78 }, (_, i) => { const q = (i * 0.618) % 1; return { a: i * 2.4, r: RAD * (0.84 + 0.62 * q), h: 22 - 40 * q + ((i * 0.377) % 1) * 8, w: 62 + (i * 17) % 58, n: i % 3, v: 0.6 + (i % 4) * 0.25 }; });
  }
  // range les cubes préparés dans la mémoire de la carte graphique, puis les dessine
  pack() { const { gl } = this, buf = gl.createBuffer(), n = this.data.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.data), gl.STATIC_DRAW); this.data = null; return { buf, n }; }
  render({ buf, n }) { const { gl } = this; gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [l, s, o] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 32, o); } gl.drawArrays(gl.TRIANGLES, 0, n); }
  quad(a, b, c, d, col, n, f) { const D = this.data; for (const p of [a, b, c, a, c, d]) D.push(p[0], p[1], p[2], col[0] / 255, col[1] / 255, col[2] / 255, n, f); }
  // plante un dessin de `k` pixels par pixel au point (wx, wy), à la hauteur h
  plant(sp, wx, wy, h, k) { const { gl, v } = this, [X, Y, s] = this.proj(wx, wy, h), w = sp.width * k, H = sp.height * k, z = (e) => -(s + h + e + 3 - 40) / 300; let T = this.tex.get(sp); gl.useProgram(this.Q); if (!T) { T = gl.createTexture(); this.tex.set(sp, T); gl.bindTexture(gl.TEXTURE_2D, T); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sp); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); } else gl.bindTexture(gl.TEXTURE_2D, T); gl.uniform4f(this.qa, X, Y, v.LW, v.LH); gl.uniform4f(this.qb, w, H, z(0), z(H / U / this.zoom)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(this.P); }
  // tourne la montagne pour que ce point du sentier soit devant
  facing(t) {
    const [x, y, h] = this.spot(t), a = Math.PI / 4 - Math.atan2(y, x) - 0.45; if (this.stands && t > 0.86) return a; const m = (this.views ||= new Map()); if (m.has(t)) return m.get(t);
    let best = a, low = Infinity; for (let i = 0; i < 45; i++) { const d = Math.ceil(i / 2) * 0.14 * (i % 2 ? 1 : -1), s = this.hidden(x + C, y + C, h, a + d) * 10 + Math.abs(d); if (s < low) { low = s; best = a + d; } } m.set(t, best); return best;
  }
  // parcourt les cases entre le joueur et la caméra. low : la hauteur à ne pas dépasser pour qu'on le voie en entier
  along(t, f) { const [x, y, h] = this.spot(t), a = this.facing(t), c = Math.cos(a), s = Math.sin(a), dx = (c + s) / 2, dy = (c - s) / 2, L = Math.hypot(dx, dy); for (let m = 1.5; m < 60; m += 0.5) for (const w of [-1.5, -0.75, 0, 0.75, 1.5]) { const i = Math.round(x + C + dx * m - (dy / L) * w), j = Math.round(y + C + dy * m + (dx / L) * w); if (this.H[i]?.[j] != null) f(i, j, h + 0.6 + (A / 2 / U) * m); } }
  // ce qui passe devant quelqu'un debout en (i, j), vu sous l'angle a : la roche et les maisons des villages. 0 : rien ne le cache
  hidden(i, j, h, a) {
    const c = Math.cos(a), s = Math.sin(a), dx = (c + s) / 2, dy = (c - s) / 2, L = Math.hypot(dx, dy); let bad = 0;
    for (let m = 1.5; m < 60; m++) for (const w of [-1.2, 0, 1.2]) { const I = i + dx * m - (dy / L) * w, J = j + dy * m + (dx / L) * w, roof = this.towns.some(([p, q]) => HOUSES.some(([u, v]) => Math.abs(p + u - I) < 1.4 && Math.abs(q + v - J) < 1.4)) ? 6 : 0, n = this.H[Math.round(I)]?.[Math.round(J)]; if (n != null) bad += Math.max(0, Math.min(6, n + roof - h - 0.8 - (A / 2 / U) * m)); }
    return bad;
  }
  // où se tient le joueur. Quand le château est là, les derniers niveaux se jouent sur son grand escalier : le sentier est sous les murs
  spot(t) { const q = (t - 0.86) / 0.14; if (this.stands && q > 0) { const k = Math.min(1, q); return [-16 + k * 8.5, 0, this.court - 12.6 * (1 - k)]; } const [i, j] = this.pathAt(t), town = this.towns.find(([a, b]) => Math.hypot(a - i, b - j) < 2.2); if (!town) return this.seat(t);
    // dans un village, il attend devant les maisons, dans le passage qui donne sur le vide
    const m = (this.doors ||= new Map()); if (m.has(town)) return m.get(town); const [a, b, h] = town, w = Math.atan2(b - C, a - C) + 0.45, view = Math.PI / 4 - w;
    const cost = ([u, v]) => Math.min(...[-0.56, -0.28, 0, 0.28, 0.56].map((d) => this.hidden(a + u, b + v, h, view + d) * 10 + Math.abs(d))) - (u * Math.cos(w) + v * Math.sin(w)) / 4;
    const [u, v] = [[3.7, -0.1], [0.4, 3.7], [-3.7, 0.4], [0, -3.7]].sort((p, q) => cost(p) - cost(q))[0], at = [a + u - C, b + v - C, h]; m.set(town, at); return at;
  }
  // la case du sentier où il s'arrête : la sienne, ou la plus proche d'où on le voit bien si un pan de roche le cache de partout
  seat(t) {
    const m = (this.seats ||= new Map()); if (m.has(t)) return m.get(t); let best = null, low = Infinity;
    for (let k = 0; k < 15; k++) { const [i, j] = this.pathAt(t + Math.ceil(k / 2) * 0.0025 * (k % 2 ? 1 : -1)), h = this.H[i][j], a = Math.PI / 4 - Math.atan2(j - C, i - C) - 0.45, s = Math.min(...[-0.7, -0.35, 0, 0.35, 0.7].map((d) => this.hidden(i, j, h, a + d))) + k * 0.4; if (s < low) { low = s; best = [i - C, j - C, h]; } }
    m.set(t, best); return best;
  }
  face(t) { this.angle = this.facing(t); }
  box(x, y, w, h0, h1, col, f = 0, side = col, wy = w) { const a = x - w / 2, b = x + w / 2, c = y - wy / 2, d = y + wy / 2; this.quad([a, c, h1], [b, c, h1], [b, d, h1], [a, d, h1], col, 0, f); this.quad([b, c, h1], [b, d, h1], [b, d, h0], [b, c, h0], side, 1, f); this.quad([b, d, h1], [a, d, h1], [a, d, h0], [b, d, h0], side, 2, f); this.quad([a, d, h1], [a, c, h1], [a, c, h0], [a, d, h0], side, 3, f); this.quad([a, c, h1], [b, c, h1], [b, c, h0], [a, c, h0], side, 4, f); }
  build(seed) {
    const r = rng(seed), H = (this.H = []), B = [], K = [], F = []; this.data = []; for (let i = 0; i < 7; i++) r();
    for (let i = 0; i < N; i++) { H[i] = []; B[i] = []; K[i] = []; F[i] = []; for (let j = 0; j < N; j++) { // des blocs de 2 cases : moins de détails, donc une image plus calme quand elle tourne
      const I = i & ~1, J = j & ~1, dx = I + 0.5 - C, dy = J + 0.5 - C, a = Math.atan2(dy, dx), n0 = r(), n = i === I && j === J ? n0 : K[I][J], ridge = 0.05 * Math.sin(a * 3 + seed) + 0.045 * Math.sin(a * 7 + 1.4) + 0.03 * Math.sin(a * 13 + Math.hypot(dx, dy) * 0.12) + 0.03 * Math.sin(dx * 0.31) * Math.cos(dy * 0.27), q = (Math.hypot(dx, dy) / RAD) * (1 + ridge); let h = base(q);
      for (const [sa, sq, w, sh] of SPURS) { const X = Math.cos(sa + seed) * sq * RAD, Y = Math.sin(sa + seed) * sq * RAD, d = Math.hypot(dx - X, dy - Y) / w; if (d < 1.4) h += sh * Math.max(0, 1 - d / 1.4) ** 1.3; }
      h = h * 0.35 + Math.round(h / 7) * 7 * 0.65 + (n - 0.5) * 1.4; H[i][j] = q > 1 ? null : Math.max(1, h); K[i][j] = n; F[i][j] = 0; const wob = Math.sin(a * 4 + seed) * 0.022 + Math.sin(a * 9) * 0.014 + (n - 0.5) * 0.02; B[i][j] = Math.max(0, Math.min(7, Math.floor((1 - Math.hypot(dx, dy) / RAD / 0.94 + wob) * 8)));
      if ([0.7, 2.9, 4.4].some((w) => Math.abs(((a - w - seed * 0.7 - Math.sin(q * 8) * 0.06) % 6.283 + 9.42) % 6.283 - 3.1416) < 0.03 + 0.012 / (q + 0.1)) && q < 0.98) F[i][j] = [2, 2, 2, 0, 1, 0, 2, 3][B[i][j]]; // cascades, coulées de lave, veines de cristal
    } }
    // le sentier monte en spirale ; chaque village a sa terrasse
    this.path = []; this.steps = []; this.idx = new Map(); const flat = new Map(); for (let k = 0; k <= 1600; k++) { const t = k / 1600, R = RAD * 0.94 * (1 - t), th = t * Math.PI * 2 * TURNS + 0.4, x = C + R * Math.cos(th), y = C + R * Math.sin(th), i = Math.round(x), j = Math.round(y), h = base((R / RAD) * 1.02); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (H[i + a]?.[j + b] != null) { flat.set((i + a) * N + j + b, 1); H[i + a][j + b] = h; F[i + a][j + b] = 0; } const key = i * N + j; if (!this.idx.has(key) && H[i]?.[j] != null) { this.idx.set(key, t); this.path.push([i, j]); } this.steps.push(this.path.at(-1)); }
    this.towns = []; for (let k = 1; k < 10; k++) { const [i, j] = this.pathAt(k / 10), h = H[i][j]; this.towns.push([i, j, h]); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.hypot(a, b) < 4.4 && H[i + a]?.[j + b] != null) { H[i + a][j + b] = h; F[i + a][j + b] = 0; flat.set((i + a) * N + j + b, 1); } }
    // à chaque niveau, la roche qui passerait encore devant le joueur est rabotée juste sous sa ligne de vue
    for (let l = 0; l < 50; l++) this.along(l / 50, (i, j, low) => { if (!flat.has(i * N + j) && H[i][j] > low) H[i][j] = low; });
    const tone = (c, n) => c.map((x) => Math.min(255, x * (0.95 + n * 0.1)));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const h = H[i][j]; if (h == null) continue; const b = BIOMES[B[i][j]], x = i - C, y = j - C, n = K[i][j], pi = this.idx.get(i * N + j), f = F[i][j]; let col = tone(n > 0.7 ? mix(b.top, b.high, 0.6) : b.top, n), sd = tone(b.side, n);
      if (f === 1) { col = [255, 150, 46]; sd = [255, 104, 30]; } else if (f === 2) { col = [120, 206, 240]; sd = [160, 226, 250]; } else if (f === 3) { col = [255, 190, 255]; sd = [226, 140, 250]; } if (b.id === 'canyon' && !f) sd = Math.floor(h / 6) % 2 ? sd : tone([206, 112, 66], n); if (pi != null) col = b.path;
      const a = x - 0.5, c = x + 0.5, d = y - 0.5, e = y + 0.5, fl = pi != null ? 10 + pi : f; this.quad([a, d, h], [c, d, h], [c, e, h], [a, e, h], col, 0, fl);
      for (const [di, dj, q, p1, p2] of [[1, 0, 1, [c, d], [c, e]], [0, 1, 2, [c, e], [a, e]], [-1, 0, 3, [a, e], [a, d]], [0, -1, 4, [a, d], [c, d]]]) { const nh = H[i + di]?.[j + dj] ?? LOW; if (nh < h - 0.05) this.quad([...p1, h], [...p2, h], [...p2, nh], [...p1, nh], sd, q, f); }
      const steep = Math.max(...[[1, 0], [0, 1], [-1, 0], [0, -1]].map(([p, q]) => Math.abs((H[i + p]?.[j + q] ?? 0) - h))); if (!(i % 2) && !(j % 2) && !f && steep < 9 && ![0, 1, N, N + 1].some((k) => flat.has(i * N + j + k)) && r() < [0.3, 0.62, 0.2, 0.18, 0.22, 0.14, 0.32, 0.34][B[i][j]]) { const q = r(), s = r(); if (!this.masks(i, j, h + tall(B[i][j], q, s))) this.prop(B[i][j], x + 0.5, y + 0.5, h, q, s); } }
    for (const [n, [i, j, h]] of this.towns.entries()) { const x = i - C, y = j - C; this.box(x, y, 0.5, h, h + 13, [232, 236, 255], 4); for (let c = 0; c < 6; c++) this.box(x + 0.65 + c * 0.8, y, 0.8, h + 9 + (c === 5 ? 0.6 : 0), h + 12.6 - (c === 5 ? 0.6 : 0), [224, 68, 46], 20 + (n + 1) / 10, [224, 68, 46], 0.45); for (const [a, b, c] of [[-2.6, -1.6, [214, 88, 62]], [2.4, -2, [78, 126, 214]], [-1.8, 2.5, [232, 170, 60]], [2.6, 1.8, [92, 168, 104]]]) { this.box(x + a, y + b, 1.9, h, h + 3.4, [236, 216, 178], 0, [204, 172, 128]); this.box(x + a, y + b, 0.7, h + 0.8, h + 2.2, [255, 224, 130], 4); this.box(x + a, y + b, 1.98, h + 1, h + 2.2, [255, 214, 110], 4); this.box(x + a, y + b, 1.94, h + 2.2, h + 3.4, [204, 172, 128]); this.box(x + a, y + b, 2.6, h + 3.4, h + 4.6, c); this.box(x + a, y + b, 1.6, h + 4.6, h + 5.8, c); this.box(x + a, y + b, 0.7, h + 5.8, h + 6.8, c); } }
    Object.assign(this, { B, F, flat });
    this.top = H[Math.round(C)][Math.round(C)]; this.court = this.top - 9;
  }
  // la couronne du sommet : des cristaux géants
  crystals() {
    const { top } = this; for (const [a, b, w, k] of [[-3.4, -2.2, 2, 22], [3, -3, 2.2, 26], [-1, -4.6, 2.6, 38], [4.8, 1, 1.6, 15], [-5, 1.6, 1.6, 14]]) this.spike(a, b, w, top - 14, top - 4 + k * 0.7, [226, 176, 255], [168, 120, 240], 3);
  }
  // le château d'Hivernale, face au point de vue de sa cinématique (−x devant : le dernier village est de l'autre côté). Il dort sous le sommet et sort de la roche quand la Longue Nuit arrive
  castle() {
    this.data = []; const G = this.court, W = [226, 240, 255], S = [204, 226, 255], D = [120, 158, 220], R = [52, 92, 178], R2 = [34, 62, 134], L = [150, 236, 255];
    const B = (x, y, w, a, b, c, d = c, wy = w) => this.box(-x, -y, w, G + a, G + b, c, 5, d, wy), glow = (x, y, w, a, b, wy = w) => this.box(-x, -y, w, G + a, G + b, L, 4, L, wy);
    const teeth = (x, y, w, wy, h) => { for (let i = -w / 2 + 0.5; i <= w / 2 - 0.4; i += 1.8) for (const e of [-1, 1]) B(x + i, y + e * (wy / 2 - 0.35), 0.9, h, h + 1.5, W, S, 0.7); for (let i = -wy / 2 + 0.5; i <= wy / 2 - 0.4; i += 1.8) for (const e of [-1, 1]) B(x + e * (w / 2 - 0.35), y + i, 0.7, h, h + 1.5, W, S, 0.9); };
    // une tour : le fût, un balcon, un toit pointu en paliers et sa flèche de glace. n : le nombre de paliers
    const tower = (x, y, w, a, b, n) => { B(x, y, w, a, b, W, S); B(x, y, w + 0.5, b - 5.4, b - 4.6, W, D); B(x, y, w + 1.1, b, b + 1.6, W, D); for (let i = 0; i < n; i++) B(x, y, (w + 0.5) * (1 - i / n), b + 1.6 + i * 2.6, b + 4.2 + i * 2.6, i % 2 ? R : R2, i % 2 ? R : R2); const t = b + 1.6 + n * 2.6; B(x, y, 0.5, t, t + 4, [255, 255, 255], L); for (let q = b - 9; q > 1; q -= 7) { glow(x + w / 2, y, 0.12, q, q + 2.6, 0.8); glow(x, y, w + 0.12, q, q + 2.6, 0.7); } };
    // le rempart et son escalier, pris dans la roche
    B(0, 0, 18, -70, 0, W, D); B(0, 0, 18.6, -3, -2, W, S); teeth(0, 0, 18, 18, 0); for (let i = 0; i < 9; i++) B(9.4 + i * 0.8, 0, 0.9, -40, -0.6 - i * 1.5, W, S, 6 + i * 0.35); B(8.7, 0, 1.4, 0, 1.6, W, W, 4.6);
    for (const y of [-8.4, 8.4]) { tower(8.2, y, 3.6, -60, 11, 4); tower(-8, y, 4, -60, 19, 5); } for (const y of [-5.4, 5.4]) for (let i = 0; i < 3; i++) this.spike(-9.6 - i * 0.7, y + (i - 1) * 1.3, 1, G - 14, G - 4 - i * 2, W, L, 3);
    // la grande salle, ses tours et le donjon
    B(-3.4, 0, 8.4, 0, 19, W, S, 12.4); teeth(-3.4, 0, 8.4, 12.4, 19); B(-3.4, 0, 8.7, 13.4, 14.2, W, D, 12.7); for (const y of [-4.6, 4.6]) { glow(0.85, y, 0.12, 4, 11, 1.2); tower(-0.6, y * 1.42, 3.2, 0, 25, 5); }
    tower(-4.6, 0, 6, 0, 35, 7); for (const y of [-2.6, 2.6]) tower(-2.6, y, 1.8, 19, 33, 4);
    // la niche sombre et le trône : un dossier en éventail de cristaux, sur trois marches
    this.box(-0.9, 0, 0.3, G, G + 12.5, [16, 30, 74], 5, [16, 30, 74], 6.4); this.box(-0.95, 0, 0.3, G + 12.5, G + 14.4, [16, 30, 74], 5, [16, 30, 74], 4); for (const y of [-3.5, 3.5]) B(1.2, y, 0.9, 0, 13.5, W, W);
    for (const [w, h] of [[6.4, 0.9], [5, 1.8], [3.8, 2.7]]) B(3.4, 0, w * 0.8, 0, h, W, S, w); for (const [y, h, w] of [[0, 14, 1.3], [-1.3, 11, 1], [1.3, 11, 1], [-2.4, 7.6, 0.8], [2.4, 7.6, 0.8]]) this.spike(Math.abs(y) * 0.12 - 2, y, w, G + 2.7, G + 2.7 + h, [96, 156, 236], [52, 104, 200], 5);
    for (const y of [-1.7, 1.7]) B(3.4, y, 2, 2.7, 5, [140, 206, 250], [92, 160, 232], 0.6); for (const y of [-6, 6]) { B(6.6, y * 0.72, 0.5, 0, 3.4, D); this.box(-6.6, y * 0.72, 0.9, G + 3.4, G + 4.8, L, 1); }
    return this.pack();
  }
  // les petits détails, seulement autour du sentier et vus de près : herbes, pierres, clôtures, lanternes, fanions des niveaux, vie des villages
  detail() {
    const r = rng(this.seed * 7 + 3), { H, B, F, flat } = this, close = new Set(); this.data = []; for (let i = 0; i < 5; i++) r();
    for (const [i, j] of this.path) for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) if (a * a + b * b < 40) close.add((i + a) * N + j + b);
    for (const id of close) { const i = Math.floor(id / N), j = id % N, h = H[i]?.[j]; if (h == null || F[i][j]) continue; if (this.idx.has(id)) { for (let n = 0; n < 2; n++) if (r() < 0.5) { const w = 0.14 + r() * 0.2; this.box(i - C + r() * 0.8 - 0.4, j - C + r() * 0.8 - 0.4, w, h, h + 0.12, mix(BIOMES[B[i][j]].path, r() < 0.5 ? [255, 255, 255] : [60, 44, 40], 0.22)); } continue; } for (let n = flat.has(id) ? 1 : 2; n--;) if (r() < 0.5) this.bit(B[i][j], i - C + r() * 0.8 - 0.4, j - C + r() * 0.8 - 0.4, h, r(), r()); }
    const town = (i, j) => this.towns.some(([a, b]) => Math.hypot(a - i, b - j) < 5.5), out = (k, d) => { const [i, j] = this.steps[k], x = i - C, y = j - C, q = Math.hypot(x, y) || 1; return [x + (x / q) * d, y + (y / q) * d, H[i][j], B[i][j], i, j]; };
    for (let k = 6; k < 1540; k += 2) { const [x, y, h, b, i, j] = out(k, 1.32); if (town(i, j)) continue; const wood = b === 6 ? [150, 116, 92] : b === 3 ? [178, 112, 70] : [132, 92, 58], part = Math.floor(k / 26);
      if ([0, 1, 5, 6].includes(b) && part % 2) { if (!(k % 6)) this.box(x, y, 0.2, h, h + 1.5, wood); this.box(x, y, 0.42, h + 0.95, h + 1.18, mix(wood, [255, 236, 200], 0.2)); }
      if (!(k % 52)) { this.box(x, y, 0.5, h, h + 0.35, [120, 122, 138]); this.box(x, y, 0.18, h, h + 3, [74, 54, 46]); this.box(x, y, 0.62, h + 3, h + 3.2, [58, 42, 40]); this.box(x, y, 0.44, h + 3.2, h + 4, [255, 214, 116], 1); this.box(x, y, 0.62, h + 4, h + 4.25, [58, 42, 40]); }
      if (k % 52 === 26 && b !== 0) for (const [q, w] of [[0, 0.7], [0.5, 0.45]]) this.box(x + q, y - q, w, h, h + w, [150, 152, 170], 0, [104, 106, 124]); }
    // un fanion par niveau, du côté de la montagne : doré quand il est derrière toi
    for (let n = 1; n < 50; n++) { if (!(n % 5)) continue; const [x, y, h] = out(n * 32, -1.35), t = n / 50; this.box(x, y, 0.75, h, h + 0.4, [156, 158, 176], 0, [110, 112, 130]); this.box(x, y, 0.16, h, h + 4.2, [226, 214, 196]); for (let q = 0; q < 3; q++) this.box(x + 0.25 + q * 0.32, y, 0.32, h + 2.7 + q * 0.18, h + 4 - q * 0.18, [224, 68, 46], 20 + t, [224, 68, 46], 0.14); }
    for (const [i, j, h] of this.towns) { const x = i - C, y = j - C; for (const [a, b, c] of [[-2.6, -1.6, [214, 88, 62]], [2.4, -2, [78, 126, 214]], [-1.8, 2.5, [232, 170, 60]], [2.6, 1.8, [92, 168, 104]]]) { const X = x + a, Y = y + b;
      for (const [p, q, w, d] of [[0.97, 0, 0.08, 0.62], [0, 0.97, 0.62, 0.08], [-0.97, 0, 0.08, 0.62], [0, -0.97, 0.62, 0.08]]) { this.box(X + p, Y + q, w, h, h + 1.9, [96, 60, 40], 0, [96, 60, 40], d); } this.box(X, Y, 2.12, h, h + 0.35, [132, 122, 130]); this.box(X, Y, 2.74, h + 3.4, h + 3.6, c.map((v) => v * 0.7)); this.box(X + 0.75, Y - 0.6, 0.42, h + 4, h + 6.4, [150, 120, 116]); this.box(X + 0.75, Y - 0.6, 0.54, h + 6.4, h + 6.7, [104, 82, 84]);
      this.box(X - 1.3, Y + 0.75, 0.5, h, h + 0.8, [176, 124, 72]); this.box(X - 1.3, Y + 0.75, 0.3, h + 0.8, h + 1.1, [120, 190, 90]); this.box(X + 1.25, Y + 0.9, 0.4, h, h + 1, [160, 104, 60]); }
      this.box(x + 0.9, y + 0.9, 1, h, h + 1, [150, 152, 168], 0, [112, 114, 130]); this.box(x + 0.9, y + 0.9, 0.66, h + 1, h + 1.05, [90, 170, 230], 4); for (const q of [-0.42, 0.42]) this.box(x + 0.9 + q, y + 0.9, 0.12, h + 1, h + 2.6, [110, 74, 48]); this.box(x + 0.9, y + 0.9, 1.2, h + 2.6, h + 3, [198, 82, 60]); this.box(x - 0.9, y + 0.6, 0.6, h, h + 0.3, [80, 60, 54]); this.box(x - 0.9, y + 0.6, 0.34, h + 0.3, h + 0.9, [255, 170, 60], 1); this.box(x - 0.9, y + 0.6, 0.16, h + 0.9, h + 1.3, [255, 230, 140], 1); }
    return this.pack();
  }
  // un petit objet du biome b. q : lequel, s : sa taille
  bit(b, x, y, h, q, s) {
    const B = (w, k, c, dx = 0, dy = 0, z = 0, f = 0) => this.box(x + dx, y + dy, w, h + z, h + z + k, c, f, c.map((v) => v * 0.8)), tuft = (c) => { B(0.12, 0.6 + s * 0.5, c); B(0.12, 0.45 + s * 0.3, mix(c, [255, 255, 200], 0.2), 0.17, 0.08); B(0.12, 0.4, mix(c, [10, 30, 20], 0.2), -0.14, 0.12); }, stone = (c) => { B(0.3 + s * 0.35, 0.3 + s * 0.4, c); if (s > 0.6) B(0.28, 0.25, mix(c, [255, 255, 255], 0.2), 0.4, 0.15); }, cap = (c) => { B(0.13, 0.5 + s * 0.4, [240, 226, 210]); B(0.46, 0.28, c, 0, 0, 0.5 + s * 0.4); B(0.2, 0.14, [255, 246, 226], 0, 0, 0.78 + s * 0.4); };
    if (b === 0) q < 0.55 ? tuft([92, 172, 70]) : q < 0.85 ? (B(0.09, 0.6, [70, 140, 60]), B(0.26, 0.22, [[255, 150, 190], [255, 214, 90], [250, 250, 255], [190, 150, 255]][Math.floor(s * 4)], 0, 0, 0.6)) : stone([156, 160, 172]);
    else if (b === 1) q < 0.5 ? tuft([54, 128, 70]) : q < 0.68 ? cap([206, 70, 56]) : q < 0.8 ? (B(1.1, 0.42, [110, 76, 50]), B(0.3, 0.44, [206, 164, 112], 0.42)) : stone([110, 122, 116]);
    else if (b === 2) q < 0.6 ? cap(s < 0.4 ? [226, 84, 118] : s < 0.75 ? [92, 160, 236] : [180, 120, 226]) : q < 0.85 ? tuft([118, 112, 160]) : B(0.24, 0.2, [150, 240, 220], 0, 0, 0.1, 1);
    else if (b === 3) q < 0.45 ? stone([226, 146, 92]) : q < 0.8 ? tuft([206, 176, 92]) : q < 0.9 ? (B(0.3, 0.9 + s * 0.6, [104, 166, 84]), B(0.2, 0.14, [255, 150, 190], 0, 0, 0.9 + s * 0.6)) : (B(0.42, 0.34, [240, 230, 210]), B(0.12, 0.7, [240, 230, 210], 0.35), B(0.12, 0.6, [240, 230, 210], 0.55, 0.1));
    else if (b === 4) q < 0.6 ? stone([84, 70, 86]) : q < 0.85 ? B(0.22 + s * 0.2, 0.16, [255, 140, 46], 0, 0, 0, 1) : this.spike(x, y, 0.4, h, h + 1.2 + s, [104, 88, 118], [60, 48, 72]);
    else if (b === 5) q < 0.75 ? stone([158, 164, 184]) : q < 0.9 ? tuft([132, 148, 120]) : (B(0.5, 0.3, [150, 156, 176]), B(0.36, 0.28, [170, 176, 196], 0, 0, 0.3), B(0.22, 0.24, [190, 196, 214], 0, 0, 0.58));
    else if (b === 6) q < 0.6 ? (B(0.6 + s * 0.4, 0.22, [250, 253, 255]), B(0.34 + s * 0.2, 0.2, [255, 255, 255], 0, 0, 0.22)) : q < 0.8 ? this.spike(x, y, 0.32, h, h + 1 + s, [206, 240, 255], [130, 196, 240], 3) : stone([170, 186, 214]);
    else q < 0.6 ? this.spike(x, y, 0.3 + s * 0.2, h, h + 1 + s * 1.6, [240, 200, 255], [180, 120, 236], 3) : q < 0.8 ? B(0.16, 0.16, [255, 246, 200], 0, 0, 0.5 + s, 1) : stone([186, 170, 236]);
  }
  spike(x, y, w, h0, h1, a, b, f = 0) { const L = h1 - h0; this.box(x, y, w, h0, h0 + L * 0.55, a, f, b); this.box(x, y, w * 0.68, h0 + L * 0.55, h0 + L * 0.82, a, f, b); this.box(x, y, w * 0.34, h0 + L * 0.82, h1, [255, 255, 255], f, a); }
  // ce sommet, à la case (i, j), passe-t-il devant quelqu'un sur le sentier quand la caméra lui fait face ?
  masks(i, j, top) {
    const R = Math.hypot(i - C, j - C); for (let a = -VIEW; a <= VIEW; a++) for (let b = -VIEW; b <= VIEW; b++) { if (!this.idx.has((i + a) * N + j + b)) continue; const r = Math.hypot(i + a - C, j + b - C), d = Math.hypot(a, b); if (R > r - 0.5 && top > this.H[i + a][j + b] + (A / U) * 0.7 * Math.max(0, d - 1.6)) return true; }
    return false;
  }
  prop(b, x, y, h, q, s) {
    const T = (w, k, c, d) => { this.box(x, y, 0.4, h, h + 2 * k, [104, 70, 44]); this.box(x, y, w, h + 1.6 * k, h + 4 * k, c, 0, d); this.box(x, y, w * 0.66, h + 4 * k, h + 6 * k, c, 0, d); this.box(x, y, w * 0.3, h + 6 * k, h + 7.4 * k, c, 0, d); };
    // le sapin enneigé : des branches sombres, et une dalle de neige sur chaque étage
    const fir = (w, k) => { const N1 = [78, 122, 128], N2 = [46, 82, 98], S = [248, 252, 255], S2 = [196, 216, 238]; this.box(x, y, 0.4, h, h + 2 * k, [104, 70, 44]); this.box(x, y, w * 0.9, h, h + 0.3, S, 0, S2); [[1, 1.6, 3.4], [0.72, 3.8, 5.3], [0.42, 5.7, 7]].forEach(([q2, a, c]) => { this.box(x, y, w * q2, h + a * k, h + (c - 0.5) * k, N1, 0, N2); this.box(x, y, w * q2 * 1.08, h + (c - 0.5) * k, h + c * k, S, 0, S2); }); this.box(x, y, 0.22, h + 7 * k, h + 8 * k, S, 0, S2); };
    if (b === 0) q < 0.7 ? T(1.7, 0.8 + s * 0.4, [84, 168, 72], [58, 128, 60]) : this.box(x, y, 0.8, h, h + 0.9, s < 0.33 ? [255, 150, 190] : s < 0.66 ? [255, 214, 90] : [250, 250, 255]);
    if (b === 1) T(q < 0.25 ? 2.8 : 1.9, q < 0.25 ? 2 + s * 0.7 : 1.1 + s * 0.5, [44, 112, 66], [26, 76, 50]);
    if (b === 2) { const k = q < 0.22 ? 1.5 : 0.8, c = s < 0.5 ? [214, 74, 104] : [82, 150, 226]; this.box(x, y, 0.7 * k, h, h + 4 * k, [236, 222, 208], 0, [190, 170, 176]); this.box(x, y, 2.6 * k, h + 4 * k, h + 5.6 * k, c, 0, c.map((v) => v * 0.75)); this.box(x, y, 1.7 * k, h + 5.6 * k, h + 6.8 * k, c, 0, c.map((v) => v * 0.8)); this.box(x + 0.5 * k, y + 0.5 * k, 0.6 * k, h + 6 * k, h + 7 * k, [255, 246, 226]); }
    if (b === 3) { if (q < 0.45) { this.box(x, y, 0.8, h, h + 5 + s * 3, [98, 156, 78], 0, [66, 118, 62]); this.box(x + 0.7, y, 0.5, h + 2, h + 4.4, [98, 156, 78]); } else if (q < 0.9) for (let i = 0; i < 4; i++) this.box(x, y, 2.3 - (i % 2) * 0.5, h + i * 3, h + i * 3 + 3, [232, 150, 90], 0, i % 2 ? [196, 98, 58] : [168, 76, 48]); else { this.box(x - 1.6, y, 1.4, h, h + 9, [226, 142, 84], 0, [176, 84, 52]); this.box(x + 1.6, y, 1.4, h, h + 9, [226, 142, 84], 0, [176, 84, 52]); this.box(x, y, 1.9, h + 7, h + 9.6, [236, 160, 100], 0, [196, 98, 58]); } }
    if (b === 4) q < 0.55 ? this.spike(x, y, 1.5, h, h + 6 + s * 7, [96, 82, 108], [52, 42, 64]) : q < 0.8 ? (this.box(x, y, 1.6, h, h + 1.4, [255, 150, 50], 1), this.box(x, y, 0.7, h + 1.4, h + 3, [255, 220, 120], 1)) : (this.box(x, y, 3.4, h, h + 3, [84, 70, 82], 0, [54, 42, 54]), this.box(x, y, 2.4, h + 3, h + 6, [98, 80, 90], 0, [60, 46, 58]), this.box(x, y, 1.3, h + 6, h + 6.6, [255, 150, 50], 1));
    if (b === 5) q < 0.6 ? this.box(x, y, 1.6 + s, h, h + 2 + s * 2, [158, 164, 184], 0, [104, 110, 130]) : this.box(x, y, 1, h, h + 6 + s * 4, [168, 174, 194], 0, [110, 116, 138]);
    if (b === 6) q < 0.75 ? fir(1.9, 1 + s * 0.6) : this.spike(x, y, 1.1, h, h + 5 + s * 4, [186, 232, 255], [110, 180, 236], 3);
    if (b === 7) this.spike(x, y, 1 + s, h, h + 5 + q * 12, s < 0.5 ? [242, 186, 255] : [190, 178, 255], s < 0.5 ? [196, 118, 236] : [124, 112, 226], 3);
  }
  // t : l'avancée dans les niveaux, de 0 à 1. Chaque biome de la montagne porte ainsi les niveaux qui s'y jouent
  pathAt(t) { return this.steps[Math.max(0, Math.min(1600, Math.round(t * 1600)))]; }
  proj(wx, wy, h) { const rx = wx * this.cs - wy * this.sn, ry = wx * this.sn + wy * this.cs, z = this.zoom; return [this.X0 + (rx - ry) * A * z, this.Y0 + ((rx + ry) * A * 0.5 - (h - 22) * U) * z, rx + ry]; }
  seen(i, j, h) { const dx = (this.cs + this.sn) / 2, dy = (this.cs - this.sn) / 2; for (let m = 2; m < 90; m++) { const n = this.H[Math.round(i + dx * m)]?.[Math.round(j + dy * m)]; if (n != null && n > h + 2.5 + (A / 2 / U) * m) return false; } return true; }
  // molette : on zoome là où se trouve la souris
  wheel(d, x, y) { const was = this.want; this.want = Math.max(1, Math.min(3.2, this.want * Math.exp(-d * 0.0014))); const q = this.want / was; this.gx = (this.gx ?? 0) + (x - (this.ax ?? x) - (this.gx ?? 0)) * (1 - q); this.gy = (this.gy ?? 0) + (y - (this.ay ?? y) - (this.gy ?? 0)) * (1 - q); if (this.want === 1) this.gx = this.gy = 0; }
  pinch(q, x0, y0, x, y) { this.wheel(-Math.log(q) / 0.0014, x0, y0); if (this.want > 1) { this.gx += x - x0; this.gy += y - y0; } }
  draw(t, s) {
    this.stands = s.boss === 'hivernale' && s.keep == null; const { v, gl, u } = this, g = v.g, th = s.theme, T = THEMES[th]; v.fit(330); if (!this.drag && !s.hold && !still.matches) { const e = Math.min(60, t - (this.lt || t)); this.angle += e * 0.000045; } this.lt = t; this.cs = Math.cos(this.angle); this.sn = Math.sin(this.angle);
    const k = still.matches ? 1 : 0.18; this.near += (this.want - this.near) * k; this.px += ((this.gx || 0) - this.px) * k; this.py += ((this.gy || 0) - this.py) * k; const fit = Math.min(1.5, (v.LW * (s.w ?? 1)) / 500), own = s.cam ? Math.exp(Math.log(s.cam.zoom / fit) * s.cam.k) : s.quiet ? 1 : this.near; const z = (this.zoom = fit * own), fine = Math.max(0, Math.min(1, (z - 1.3) / 1.2)); if (s.cam && !this.bits) this.bits = this.detail(); this.ax = v.LW * (s.x ?? 0.5); this.ay = v.LH * (s.y ?? 0.6); this.X0 = this.ax + (s.quiet ? 0 : this.px); this.Y0 = this.ay + (s.quiet ? 0 : this.py);
    if (s.cam) { const c = s.cam; this.X0 = this.Y0 = 0; const [X, Y] = c.h != null ? this.proj(0, 0, c.h) : (([i, j, h], n) => this.proj(i * n, j * n, h))(this.spot(s.t), (1 + Math.cos(c.turn || 0)) / 2); this.X0 = this.ax + (c.x * v.LW - X - this.ax) * c.k; this.Y0 = this.ay + (c.y * v.LH - Y - this.ay) * c.k; } // cam : la caméra vient se centrer sur toi, de k = 0 à 1. turn : la montagne a été tournée à la main, la caméra glisse alors vers son cœur. h : elle vise plutôt le cœur de la montagne, à cette hauteur
    // cov : la part de la montagne déjà prise par la glace, de 0 à 1, du pied au sommet
    v.air = climate('mont'); const cov = s.cov ?? 1, late = cov < 1 ? null : th; v.sky(t, late, 1, this.angle * 160); if (s.vacant && th && !late) { g.fillStyle = `rgba(8,16,40,${Math.min(1, cov * 1.1)})`; g.fillRect(0, 0, v.LW, v.LH); } v.halo(this.X0, this.Y0 - 120 * z, 210 * z, late ? (th === 'givre' ? '125,211,252' : '252,211,77') : '150,130,255', 0.2);
    const cl = this.clouds.map((c) => [c, this.proj(Math.cos(c.a + t * 0.00004) * c.r, Math.sin(c.a + t * 0.00004) * c.r, c.h)]), cloud = ([c, p], a) => { a *= 1 - fine; if (a < 0.01) return; const w = c.w * z, X = p[0] - w / 2, Y = p[1], q = Math.max(1, Math.round(z)); g.fillStyle = `rgba(228,234,255,${a})`; v.R(X, Y, w, 4 * q); v.R(X + w * 0.12, Y - 3 * q, w * 0.62, 3 * q); v.R(X + w * 0.3, Y - 5 * q, w * 0.3, 2 * q); }; const time = still.matches ? 0 : t, round = (L, k) => L.map((c) => { const q = c.a + time * k * c.v; return [c, this.proj(Math.cos(q) * c.r, Math.sin(q) * c.r, c.h)]; });
    // la brume monte avec la glace dans la cinématique (cov). Le reste du temps, elle reste au pied. hint : l'event approche, elle est plus légère
    const fg = T && s.cov != null ? round(this.fogs, 0.00007) : [], fog = th || s.hint, low = fog ? round(this.mist, 0.00005) : [], thin = (th ? 1 : 0.6) * (s.cov == null ? 1 : Math.min(1, cov * 3));
    const front = [], puff = (kind, n, X, Y, w, a, d) => { v.puff(kind, n, X, Y, w, a); if (a >= 0.02) front.push([kind, n, X, Y, w, a, d]); }; // ce qui est dessiné après la montagne, et sa profondeur : les personnages passent derrière
    for (const [c, p] of low) if (p[2] < 0) v.puff(fog, c.n, p[0], p[1], c.w * z * 1.5, 0.6 * thin);
    for (const c of cl) if (c[1][2] < 0) cloud(c, 0.14); const here = (c) => (s.cov == null ? 1 : Math.max(0, Math.min(1, (cov * (TOP + 30) - c.h) / 14)) * (c.h > cov * TOP - 30 ? 1.7 : 1)); for (const [c, p] of fg) if (p[2] < 0) v.puff(th, c.n, p[0], p[1], c.w * z * 1.4, 0.6 * here(c));
    const slip = (this.angle - (this.was ?? this.angle)) * RAD * 1.6 * A * z; this.was = this.angle; this.slip = Math.abs(slip) < v.LW ? (this.slip || 0) + slip : this.slip || 0; // la mer de nuages glisse quand la montagne tourne : devant dans un sens, derrière dans l'autre
    const sea = (y, a, n, put, way) => { const d = (still.matches ? 0 : t / 70), off = way * this.slip; for (let i = 0; i < n; i++) { const X = ((((i * 97 + off + d * (0.5 + (i % 3) * 0.3)) % (v.LW + 220)) + v.LW + 220) % (v.LW + 220)) - 110, Y = y + ((i * 37) % 26), w = 150 + ((i * 41) % 90), D = th ? 0 : v.air.day; put('nuit', i, X, Y, w, a * (1 - D), 99); put('jour', i, X, Y, w, a * D * 1.15, 99); } }; const Yb = this.Y0 + 60 * z; sea(Yb - 24 * z, 0.4, 9, v.puff.bind(v), 1);
    if (s.boss === 'hivernale') { const [X, Y] = this.proj(0, 0, this.court + 24), k = s.keep ?? 1; v.halo(X, Y, 95 * z, '125,211,252', 0.5 * k); v.halo(X, Y, 48 * z, '226,244,255', 0.35 * k); } // la lueur derrière le château
    // la montagne
    // dessinée deux fois plus grande puis réduite en douceur : les petits cubes ne scintillent plus
    const W2 = v.LW * 2, H2 = v.LH * 2; if (this.cv.width !== W2 || this.cv.height !== H2) { this.cv.width = W2; this.cv.height = H2; gl.viewport(0, 0, W2, H2); }
    const col = (c) => [c[0] / 255, c[1] / 255, c[2] / 255, 1]; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform4f(u.v, this.X0, this.Y0, v.LW, v.LH); gl.uniform4f(u.o, z, 0, this.cs, this.sn); gl.uniform1f(u.t, still.matches ? 0 : (t / 1000) % 1000); gl.uniform1f(u.me, s.t); gl.uniform1f(u.amt, T ? T.amt * 0.8 : 0); gl.uniform1f(u.cov, s.cov == null ? 9999 : s.cov * (TOP + 34) - 12); if (T) gl.uniform4fv(u.th, [...col(T.top), ...col(T.side), ...col(T.ice), ...col(T.iceSide)]); { const L = s.scars || [], pad = (f) => [0, 1, 2].flatMap((i) => (L[i] ? f(L[i], THEMES[L[i].type]) : [0, 0, 0])), n = (k) => k.map((x) => x / 255); gl.uniform4fv(u.sc, [0, 1, 2].flatMap((i) => (L[i] ? [L[i].a, L[i].b, 0.86, 0] : [0, 0, 0, 0]))); gl.uniform3fv(u.sT, pad((z, T) => n(T.top))); gl.uniform3fv(u.sS, pad((z, T) => n(T.side))); } gl.uniform1f(u.fine, fine); gl.uniform1f(u.day, T ? 0 : v.air.day * (1 - 0.4 * v.air.rain)); gl.uniform1f(u.lift, 0); this.render(this.rock); const up = s.boss === 'hivernale' ? s.keep ?? 1 : 0; gl.uniform1f(u.lift, -44 * up); if (up < 1) this.render(this.gems);
    if (up > 0) { this.keep ||= this.castle(); gl.uniform1f(u.lift, (up - 1) * 78); this.render(this.keep); if (up < 0.9 && !s.vacant) this.plant(foeSprite('hivernale'), -4.8, 0, this.court + 2.7 + (up - 1) * 78, QUEEN * z), (this.vis ??= {}).queen = 1; } gl.uniform1f(u.lift, 0); if (this.bits && z > 1.1) this.render(this.bits); const big = scaled(z, s.unit || 0.42); g.imageSmoothingEnabled = true; g.drawImage(this.cv, 0, 0, v.LW, v.LH); g.imageSmoothingEnabled = false;
    const chips = [], at = (i, j, h) => this.proj(i - C, j - C, h); this.vis ??= {}; const fade = (k, on) => { const o = this.vis[k] ?? (on ? 1 : 0); return (this.vis[k] = o + ((on ? 1 : 0) - o) * (still.matches ? 1 : 0.12)); }; // les étiquettes s'effacent en douceur
    if (s.towns && own > 1.35 && !(s.cam && s.cam.k < 0.5)) for (const [n, [i, j, h]] of this.towns.entries()) { const q = fade(n, this.seen(i, j, h + 6)), [X, Y] = at(i, j, h); if (q > 0.03) chips.push([X, Y - 27 * z, s.towns[n], s.t >= (n + 1) / 10 ? '#ffcf40' : '#8f86bd', { size: 15, alpha: q }]); }
    // les personnages sont dessinés sur le calque fin : ils grandissent et glissent avec la montagne, au demi-pixel près, et leurs pixels restent nets
    const veiled = []; if (up >= 0.9 && !s.vacant) { const q = fade('queen', -(this.cs + this.sn) > 0.45), [X, Y] = this.proj(-4.8, 0, this.court + 2.7 + (up - 1) * 78); if (q > 0.03) v.crisp(foeSprite('hivernale'), X, Y, QUEEN * z, q), veiled.push([X, Y, 24 * z, 4.8 * -(this.cs + this.sn)]); }
    if (s.me) { const [x, y, h] = this.spot(s.t), [X, Y] = this.proj(x, y, h), q = fade('me', this.stands && s.t > 0.86 ? (x * (this.cs + this.sn) + y * (this.cs - this.sn)) > 0 : this.seen(Math.round(x + C), Math.round(y + C), h + 3)); if (q > 0.03) { v.halo(X, Y - 6 * big, 14 + 12 * big, '253,230,138', 0.4 * q); v.crisp(guideSprite(s.flame), X, Y + 1 - (still.matches ? 0 : Math.abs(Math.sin(t / 220)) * 2 * big), big, q); veiled.push([X, Y, 20 * big, x * (this.cs + this.sn) + y * (this.cs - this.sn)]); chips.push([X, Y - 20 * big, s.me, '#ef4444', { size: 15, bold: true, alpha: q }]); } }
    if (s.boss === 'hivernale') { const [X, Y] = this.proj(0, 0, this.court + 66); if (!s.bossDim && (s.keep == null || s.keep === 1)) v.halo(...this.proj(-4.8, 0, this.court + 8).slice(0, 2), 20 * z, '190,236,255', 0.32); chips.push([X, Y, s.bossName, T.color, { size: 14, bold: true }]); }
    else if (s.boss) { const [i, j] = this.path.at(-1), [X, Y] = at(i, j, this.H[i][j]), b = still.matches ? 0 : Math.sin(t / 420) * 1.5; v.halo(X, Y - 14, 60, th === 'givre' ? '125,211,252' : '252,211,77', 0.6); v.sprite(foeSprite(s.boss), X, Y + 3 + b, 1.7 * Math.min(1.6, own), { alpha: s.bossDim ? 0.55 : 1 }); chips.push([X, Y - 48 * Math.min(1.6, own), s.bossName, T.color, { size: 14, bold: true }]); }
    for (const [c, p] of low) if (p[2] >= 0) puff(fog, c.n, p[0], p[1], c.w * z * 1.5, 0.5 * thin, p[2]);
    if (T) { if (late) { g.fillStyle = T.veil; g.fillRect(0, 0, v.LW, v.LH); } for (const [c, p] of fg) if (p[2] >= 0) puff(th, c.n, p[0], p[1], c.w * z * 1.4, 0.32 * here(c), p[2]); } for (const c of cl) if (c[1][2] >= 0) cloud(c, 0.13); sea(this.Y0 + 150 * z, 0.75 - 0.5 * fine, 12, puff, -1); for (const [X, Y, r, d] of veiled) v.veil(X, Y, r, front.filter((p) => p[6] > d)); if (!th && v.air.rays > 0.02) v.rays(t, 0.16 * v.air.rays); v.weather(t, cov > 0.15 ? th : null); if (!s.quiet) for (const c of chips) v.chip(...c);
  }
}
export function makeMountain(view, seed) { try { return new Colossus(view, seed); } catch (e) { console.warn(e); return new Mountain(view, seed); } }
