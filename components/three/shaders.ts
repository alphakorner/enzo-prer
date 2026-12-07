/** Shaders GLSL sur mesure — Enzo Prer */

// Simplex noise 3D (Ashima Arts / Stefan Gustavson, licence MIT)
export const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

/* ---------------- Particules : nuage → nom ENZO PRER → tunnel vidéo → anneau portail ---------------- */
export const particlesVert = /* glsl */ `
uniform float uTime, uText, uTunnel, uRing, uScatter, uVel, uSize, uPR, uScroll;
uniform vec3 uPointer;
attribute vec3 aText;
attribute vec3 aTunnel;
attribute vec3 aRing;
attribute float aRand;
varying float vAlpha;
varying float vMix;
${NOISE}
void main(){
  float t = uTime;
  // 1. Nuage vivant
  vec3 cloud = position + vec3(
    snoise(position*.18 + vec3(t*.06,0.,0.)),
    snoise(position*.18 + vec3(0.,t*.05,7.)),
    snoise(position*.18 + vec3(3.,0.,t*.04))) * .9;
  // 2. Nom ENZO PRER (arrivée décalée par particule = construction organique)
  float kt = smoothstep(0., 1., clamp(uText*1.7 - aRand*.7, 0., 1.));
  vec3 txt = aText + vec3(snoise(aText*2. + t*.4), snoise(aText*2.+9.+t*.4), 0.) * .035;
  vec3 p = mix(cloud, txt, kt);
  // 3. Tunnel de profondeur (galerie vidéo) : les points filent vers la caméra
  float z = mod(aTunnel.z + t*2.2 + uScroll*26., 46.) - 38.;
  vec3 tun = vec3(aTunnel.xy, z);
  float kn = smoothstep(0., 1., clamp(uTunnel*1.5 - aRand*.5, 0., 1.));
  p = mix(p, tun, kn);
  // 4. Anneau / portail (musique → avant-première)
  float a = aRing.x + t*.12*(aRand>.5?1.:-1.);
  vec3 ring = vec3(cos(a)*aRing.y, sin(a)*aRing.y, aRing.z + sin(a*3.+t)*.15);
  float kr = smoothstep(0., 1., clamp(uRing*1.5 - aRand*.5, 0., 1.));
  p = mix(p, ring, kr);
  // Dispersion cinématique (transition) + distorsion à la vitesse de scroll
  p += normalize(p + .001) * uScatter * (2. + aRand*6.);
  p.y += uVel * (aRand - .5) * 1.6;
  // Répulsion au doigt / à la souris
  vec2 d = p.xy - uPointer.xy;
  float f = smoothstep(1.6, 0., length(d));
  p.xy += normalize(d + .0001) * f * .75 * (1. - kn);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float streak = 1. + kn * smoothstep(-20., -1., z) * 2.5;
  gl_PointSize = uSize * uPR * (.55 + aRand) * streak / -mv.z;
  vAlpha = smoothstep(-40., -6., mv.z) * (.35 + .65*aRand) * (1. - kn*smoothstep(-2., 2., z));
  vMix = aRand;
}`;

export const particlesFrag = /* glsl */ `
uniform vec3 uColorA, uColorB;
varying float vAlpha;
varying float vMix;
void main(){
  vec2 c = gl_PointCoord - .5;
  float d = length(c);
  float a = smoothstep(.5, .0, d);
  vec3 col = mix(uColorA, uColorB, vMix) + smoothstep(.18, .0, d) * .6;
  gl_FragColor = vec4(col, a * vAlpha);
}`;

/* ---------------- Blob volumétrique : matière liquide iridescente ---------------- */
export const blobVert = /* glsl */ `
uniform float uTime, uAmp, uFreq, uVel;
uniform vec3 uPointer;
varying vec3 vN;
varying vec3 vView;
varying float vDisp;
${NOISE}
void main(){
  vec3 n = normal;
  float d = snoise(n*uFreq + vec3(uTime*.25)) * uAmp
          + snoise(n*uFreq*1.8 - vec3(uTime*.3)) * uAmp*.18;
  // bosse vers le pointeur
  vec3 pd = normalize(vec3(uPointer.xy, 1.2));
  d += pow(max(dot(n, pd), 0.), 6.) * .22;
  // étirement à la vitesse de scroll
  vec3 p = position + n * d;
  p.y *= 1. + abs(uVel) * .35;
  vDisp = d;
  vec4 wp = modelMatrix * vec4(p, 1.);
  vN = normalize(normalMatrix * n);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

export const blobFrag = /* glsl */ `
uniform vec3 uColorA, uColorB, uLight;
uniform float uTime, uOpacity;
varying vec3 vN;
varying vec3 vView;
varying float vDisp;
void main(){
  vec3 n = normalize(vN);
  float fres = pow(1. - max(dot(n, vec3(0.,0.,1.)), 0.), 2.4);
  // environnement studio simulé (réflexion sur 3 boîtes lumineuses)
  vec3 r = reflect(-vView, n);
  float env = smoothstep(.55, .95, r.y) * .9 + smoothstep(.7, 1., r.x) * .55 + smoothstep(.75, 1., -r.x) * .35;
  // iridescence film fin, limitée à la palette de marque (orange / or / bleu)
  vec3 gold = vec3(1., .70, .28);
  vec3 irid = mix(mix(uColorA, gold, .5 + .5*cos(6.2831*(fres*.6 + vDisp*.9) + uTime*.2)), uColorB, .5 + .5*sin(6.2831*(fres*.5 - vDisp*.7) + uTime*.15));
  vec3 base = mix(uColorA, uColorB, smoothstep(-.3, .4, vDisp + n.y*.25));
  vec3 L = normalize(uLight);
  float diff = max(dot(n, L), 0.);
  float spec = pow(max(dot(reflect(-L, n), vView), 0.), 48.);
  vec3 col = base * (.25 + diff*.85) + env * .55 + spec * 1.2 + irid * fres * .55;
  col += fres * mix(uColorB, vec3(1.), .4) * .5;
  col = col / (1. + col * .28); // compression douce des hautes lumières (pas de blanc brûlé)
  // silhouette adoucie : bord fondu au lieu d'un contour crénelé
  float edge = smoothstep(.0, .28, n.z);
  gl_FragColor = vec4(col, uOpacity * edge);
}`;
