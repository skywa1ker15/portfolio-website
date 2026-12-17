/**
 * Shaders for the hero organism. Every particle's position is computed here
 * from a fixed random seed and a handful of uniforms, so the CPU does no
 * per-particle work at all.
 */

// 3D simplex noise, Ashima Arts / Stefan Gustavson (MIT).
const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uIntro;     // 0 scattered dust -> 1 formed organism
uniform float uMorph;     // 0 organism -> 1 data surface
uniform vec3 uOffset;     // where the organism sits in the frame
uniform float uBodyScale; // organism size relative to the frame
uniform vec3 uPointer;    // probe position, world space on the z = 0 plane
uniform float uProbe;     // 0..1, how strongly the organism senses the probe
uniform vec4 uPulse;      // xyz origin, w seconds since the pulse
uniform vec3 uLamp;       // lamp position
uniform float uScale;     // projection scale for point size, in drawing-buffer pixels
uniform float uFocus;     // focal distance from the camera

attribute vec4 aSeed;
attribute vec4 aLattice;  // xyz position on the data surface, w its height

varying vec3 vColor;
varying float vAlpha;
varying float vSoft;

${noise}

const float PI = 3.14159265;

mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }

void main() {
  float t = uTime;

  // --- the organism: a breathing, slowly turning body, denser at its skin
  float theta = aSeed.x * 2.0 * PI;
  float phi = acos(2.0 * aSeed.y - 1.0);
  vec3 dir = vec3(sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta));
  float r = pow(aSeed.z, 0.32);
  float breath = snoise(dir * 1.25 + vec3(0.0, t * 0.11, t * 0.05));
  r *= 1.0 + 0.24 * breath + 0.04 * sin(t * 0.7 + aSeed.w * 6.28);

  // A tenth of the body is spores: they drift off the surface and are replaced.
  float spore = step(0.94, aSeed.w);
  float drift = fract(aSeed.z * 7.0 + t * 0.035);
  r += spore * drift * 0.8;

  vec3 body = dir * r * vec3(1.45, 1.05, 1.1);
  // Differential rotation: the core turns faster than the skin, so it swirls.
  body = rotY(t * 0.06 + (1.0 - r) * 0.9 + breath * 0.25) * body;
  vec3 q = body * 1.6 + t * 0.12;
  body += 0.07 * vec3(snoise(q), snoise(q + 17.0), snoise(q + 31.0));

  // --- page-load: condense out of scattered dust
  vec3 dust = dir * (5.5 + aSeed.z * 7.0) + vec3(0.0, (aSeed.x - 0.5) * 4.0, -3.0);
  float form = clamp(uIntro * 1.5 - aSeed.w * 0.5, 0.0, 1.0);
  form = 1.0 - pow(1.0 - form, 3.0);
  vec3 organism = mix(dust, body * uBodyScale, form) + uOffset;

  // --- scroll: stream, particle by particle, into an ordered data surface
  vec3 lattice = aLattice.xyz;
  lattice.y += 0.04 * sin(lattice.x * 2.6 + t * 0.8) * cos(lattice.z * 3.0);
  float m = clamp(uMorph * 1.7 - aSeed.w * 0.7, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 pos = mix(organism, lattice, m);
  pos.y += sin(m * PI) * (aSeed.x - 0.5) * 1.2;   // arcs while in transit

  // --- the probe: the body parts around the pointer and curls back behind it
  vec3 toP = pos - uPointer;
  float dP = length(toP.xy);
  float sense = exp(-dP * dP / 0.42) * uProbe * (1.0 - m * 0.6);
  vec2 away = toP.xy / max(dP, 0.001);
  pos.xy += away * sense * 0.6 + vec2(-away.y, away.x) * sense * 0.45;
  pos.z += sense * 0.35;

  // --- a click sends a pressure ring through the body
  float age = uPulse.w;
  if (age < 3.0) {
    float d = distance(pos, uPulse.xyz);
    float front = age * 2.4;
    float ring = exp(-pow((d - front) * 2.6, 2.0)) * (1.0 - age / 3.0);
    pos += normalize(pos - uPulse.xyz + 0.0001) * ring * 0.32;
  }

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  // --- light: warm near the lamp, cold and fogged with distance
  float depth = -mv.z;
  // Lit by where the particle came from, so it stays warm while in flight.
  float lamp = clamp(1.75 - distance(organism, uLamp) * 0.36, 0.0, 1.0);
  // The site gradient, by distance from the lamp: violet, then pink, then amber.
  vec3 cold = vec3(0.4, 0.42, 0.66);
  vec3 violet = vec3(0.49, 0.42, 1.0);
  vec3 pink = vec3(1.0, 0.37, 0.66);
  vec3 hot = vec3(1.0, 0.8, 0.52);
  vec3 col = mix(cold, violet, smoothstep(0.05, 0.45, lamp));
  col = mix(col, pink, smoothstep(0.4, 0.85, lamp));
  col = mix(col, hot, pow(lamp, 5.0) * 0.75);

  // On the data surface, peaks carry the signal colour; the rest reads as bone.
  // Contour lines every 0.1 units of height, like an elevation plot.
  float band = abs(fract((aLattice.w + 4.0) * 10.0) - 0.5) * 2.0;
  float contour = smoothstep(0.78, 1.0, band);
  float peak = smoothstep(0.2, 0.38, aLattice.w);
  vec3 dataCol = mix(vec3(0.42, 0.42, 0.5), vec3(0.93, 0.91, 0.97), contour);
  dataCol = mix(dataCol, pink, peak);
  col = mix(col, dataCol, m);

  // Depth of field: out-of-focus particles grow soft and dim, like bokeh.
  // The data surface is drawn sharp: it is the in-focus, ordered state.
  float coc = abs(depth - uFocus) * 0.6 * (1.0 - m);
  float size = (0.013 + aSeed.y * aSeed.y * 0.022) * (1.0 + coc * 1.4) * (1.0 + spore * 0.5);
  size = mix(size, 0.022 + contour * 0.008 + peak * 0.01, m);
  gl_PointSize = max(size * uScale / depth, 1.0);

  float fog = smoothstep(4.5, 11.0, depth);
  vAlpha = (0.62 + lamp * 0.5) * (1.0 - fog * 0.85) / (1.0 + coc * coc * 4.0);
  // Several particles share each data point, so each one is dimmer there.
  vAlpha *= mix(1.0, 1.0 - drift, spore) * mix(1.0, 0.5 + contour * 0.35 + peak * 0.3, m);
  vAlpha *= smoothstep(0.0, 0.25, uIntro + aSeed.z * 0.2);
  vSoft = clamp(coc * 0.6, 0.0, 1.0);
  vColor = col;
}
`;

export const fragmentShader = /* glsl */ `
uniform float uFade;
varying vec3 vColor;
varying float vAlpha;
varying float vSoft;

void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  // Sharp points have a bright core; soft ones are flat discs, like a lens.
  float a = pow(1.0 - r, mix(2.4, 1.6, vSoft)) * (1.0 - vSoft * 0.55);
  // Premultiplied, with alpha no higher than the light itself: the canvas sits
  // over the page, so an opaque dim particle would punch a black hole in it.
  vec3 light = vColor * a * vAlpha * uFade;
  gl_FragColor = vec4(light, min(max(light.r, max(light.g, light.b)), 1.0));
}
`;
