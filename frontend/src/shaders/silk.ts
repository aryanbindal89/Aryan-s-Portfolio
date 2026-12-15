/** Flowing dark silk with crimson embroidery and a noise dissolve. Rendered in pixel space. */
export const silkVertex = /* glsl */ `
  uniform float uEdge;   // x (px) of the leading edge, held by the maiden's hand
  uniform float uWidth;  // cloth width in px
  uniform float uTime;
  uniform float uHeight;
  uniform float uSettle; // 0 = flowing, 1 = at rest
  varying vec2 vUv;
  varying float vFold;
  void main() {
    vUv = uv;
    vec3 p = position;
    float u = uv.x;               // 0 trailing edge … 1 leading edge
    float flow = 1.0 - uSettle;
    p.x = uEdge - (1.0 - u) * uWidth;
    // the leading edge ripples where it is pinched by the hand
    p.x += sin(uv.y * 9.0 + uTime * 4.0) * 26.0 * pow(u, 3.0) * flow;
    p.y = (uv.y - 0.5) * uHeight;
    p.y += sin(u * 7.0 - uTime * 2.4) * 22.0 * (1.0 - u) * flow;
    float fold = sin(u * 22.0 - uTime * 1.8 + sin(uv.y * 4.0 + uTime) * 1.6);
    fold += 0.5 * sin(u * 47.0 + uv.y * 3.0 - uTime * 2.7);
    vFold = fold * (0.35 + 0.65 * flow);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

export const silkFragment = /* glsl */ `
  uniform float uDissolve;
  uniform float uTime;
  varying vec2 vUv;
  varying float vFold;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
  }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }

  // seigaiha (wave) embroidery
  float seigaiha(vec2 p){
    p *= vec2(14.0, 9.0);
    vec2 cell = floor(p);
    vec2 f = fract(p) - vec2(0.5, 0.0);
    if (mod(cell.y, 2.0) > 0.5) f.x = fract(p.x + 0.5) - 0.5;
    float r = length(f);
    float rings = abs(fract(r * 4.0) - 0.5);
    return smoothstep(0.08, 0.0, rings) * step(r, 0.55);
  }

  void main() {
    vec3 base = vec3(0.035, 0.032, 0.04);
    float sheen = pow(max(vFold, 0.0), 6.0) * 0.28 + max(vFold, 0.0) * 0.05;
    vec3 col = base + vec3(0.85, 0.82, 0.9) * sheen;
    // embroidered crimson band along the leading edge + sparse pattern across the body
    float band = smoothstep(0.90, 0.92, vUv.x) * (1.0 - smoothstep(0.975, 0.985, vUv.x));
    float pattern = seigaiha(vUv) * (0.18 + 0.82 * band);
    col = mix(col, vec3(0.70, 0.08, 0.12), pattern * 0.85);
    col += vec3(0.9, 0.2, 0.2) * smoothstep(0.985, 1.0, vUv.x) * 0.5;

    // dissolve into embers
    float n = fbm(vUv * vec2(6.0, 9.0) + uTime * 0.05);
    float edge = n - uDissolve * 1.15;
    if (edge < 0.0) discard;
    float glow = smoothstep(0.08, 0.0, edge) * step(0.001, uDissolve);
    col = mix(col, vec3(1.0, 0.35, 0.18), glow);
    gl_FragColor = vec4(col, 1.0);
  }
`
