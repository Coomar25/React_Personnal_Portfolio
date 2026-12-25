const noise = `
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.1; a *= .5; } return s; }
`;

// A full-screen backdrop: vertical gradient, drifting cloud bands and paper grain.
export const sky = {
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`,
    fragmentShader: `
uniform vec3 uTop, uHorizon; uniform float uTime, uAspect; varying vec2 vUv;
${noise}
void main(){
  vec3 c = mix(uHorizon, uTop, smoothstep(.12, .95, vUv.y));
  float band = fbm(vec3(vUv.x * uAspect * 1.3 + uTime * .008, vUv.y * 7., uTime * .01));
  c = mix(c, uHorizon, smoothstep(.5, .72, band) * .3);
  c += (hash(vec3(gl_FragCoord.xy, 1.)) - .5) * .022;
  gl_FragColor = vec4(c, 1.);
}`,
};

export const moon = {
    vertexShader: `varying vec3 vP, vN; void main(){ vP = position; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
uniform vec3 uColor, uShade; varying vec3 vP, vN;
${noise}
void main(){
  float seas = smoothstep(.42, .66, fbm(vP * 2.3 + 4.));
  float craters = smoothstep(.55, .75, fbm(vP * 7.));
  float limb = smoothstep(0., .5, vN.z);
  float lit = .5 + .5 * dot(normalize(vN), normalize(vec3(-.5, .55, .7)));
  vec3 c = mix(uColor, uShade, seas * .3 + craters * .12 + (1. - limb) * .22 + (1. - lit) * .4);
  gl_FragColor = vec4(c, 1.);
}`,
};

// Faceted peaks. Colour comes from the page tone, distance fades into the sky.
export const terrain = {
    vertexShader: `varying vec3 vW; varying float vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `
uniform vec3 uRock, uLit, uFog; varying vec3 vW; varying float vD;
void main(){
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
  float light = max(dot(n, normalize(vec3(-.65, .5, .35))), 0.);
  float snow = smoothstep(4.5, 10., vW.y) * smoothstep(.2, .6, n.y);
  vec3 c = mix(uRock, uLit, light * light * .4 + snow * light * .6);
  float fog = smoothstep(10., 88., vD) * .92;
  fog = max(fog, (1. - smoothstep(-1.5, 3.5, vW.y)) * smoothstep(12., 45., vD) * .95);
  gl_FragColor = vec4(mix(c, uFog, fog), 1.);
}`,
};

const flap = `
  vec3 p = position * iSeed.w;
  float beat = sin(uTime * (7. + iSeed.y * 4.) + iSeed.x * 40.);
  float glide = smoothstep(-.4, .5, sin(uTime * .7 + iSeed.z * 20.));
  p.y += abs(position.x) * iSeed.w * (beat * .75 * glide + .12);
`;
const crowFragment = `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.); }`;

// Birds circling a point.
export const flock = {
    vertexShader: `
attribute vec4 iSeed; uniform float uTime, uRadius, uSize; uniform vec3 uCenter;
void main(){
  ${flap}
  p *= uSize;
  float a = iSeed.x * 6.2831 + uTime * (.1 + iSeed.y * .12);
  float r = uRadius * (.55 + iSeed.z * .75);
  float bank = .35; p.y += p.x * bank;
  vec3 tangent = vec3(-sin(a), 0., cos(a)), outward = vec3(cos(a), 0., sin(a));
  vec3 w = uCenter + outward * (r + p.x) + tangent * p.z;
  w.y += p.y + (iSeed.y - .5) * uRadius * .8 + sin(a * 2. + iSeed.z * 6.) * uRadius * .12;
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`,
    fragmentShader: crowFragment,
};

// Birds that sweep past the camera when the page changes.
export const burst = {
    vertexShader: `
attribute vec4 iSeed; uniform float uTime, uBurst; uniform vec2 uSpan;
void main(){
  ${flap}
  float t = uBurst * 1.7 - iSeed.x * .7;
  float a = .35 + iSeed.y * .3;
  vec3 q = vec3(p.x * cos(1.35) + p.z * sin(1.35), p.y, -p.x * sin(1.35) + p.z * cos(1.35));
  float depth = 2.2 + iSeed.z * 5.;
  vec2 path = vec2(mix(-1.5, 1.5, t), (iSeed.y - .5) * 1.7 + t * a - a * .5) * uSpan * depth;
  gl_Position = projectionMatrix * vec4(vec3(path, -depth) + q, 1.);
}`,
    fragmentShader: crowFragment,
};

export const flag = {
    vertexShader: `
uniform float uTime, uSeed, uWind; varying vec2 vUv; varying float vFold;
void main(){
  vUv = uv; vec3 p = position;
  float loose = 1. - uv.y;
  float w = sin(uv.x * 4. + uTime * 2.1 + uSeed) + .5 * sin(uv.y * 6. - uTime * 3.3 + uSeed * 2.);
  p.z += w * loose * .16 * uWind; p.x += sin(uTime * 1.3 + uSeed) * loose * .05 * uWind; p.y += loose * abs(w) * .03;
  vFold = cos(uv.x * 4. + uTime * 2.1 + uSeed) * loose;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`,
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying float vFold;
void main(){ vec4 c = texture2D(uMap, vUv); if (c.a < .5) discard; gl_FragColor = vec4(c.rgb * (.93 + vFold * .14), 1.); }`,
};
