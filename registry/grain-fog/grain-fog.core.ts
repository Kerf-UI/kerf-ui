import type { ShaderOptions } from '../shader/shader.core'

export type GrainFogOptions = {
  /** 1 is a slow drift. */
  speed?: number
  /** From 0 to 1: how thick the fog is. */
  density?: number
  /** Film grain strength, from 0 to 0.2. */
  grain?: number
  /** Fog colour, any CSS colour. */
  color?: string
  /** Background colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. Fog is soft, so 0.5 is plenty. */
  resolution?: number
}

const FRAGMENT = `
uniform float uDensity, uGrain;
uniform vec3 uFog, uBg;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.07 + 5.0; a *= 0.5; }
  return v;
}
void main(){
  float t = uTime;
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  // five sheets of fog at different depths; each one slides toward the camera,
  // growing and fading in and out so the loop never pops
  float acc = 0.0;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float z = fract(fi / 5.0 + t * 0.012);
    float scale = mix(3.2, 0.7, z);
    vec2 q = p * scale + vec2(fi * 7.3 + t * 0.04 * (1.0 + z), fi * 3.1 - t * 0.01);
    float f = fbm(q + 0.6 * vec2(fbm(q * 0.7 + t * 0.02), 0.0));
    float a = smoothstep(0.38, 0.85, f) * sin(3.14159 * z) * 0.55 * uDensity;
    acc += (1.0 - acc) * a;
  }
  // heavier near the ground, thin at the top
  acc *= mix(1.25, 0.35, smoothstep(0.0, 1.0, uv.y));
  vec3 c = mix(uBg, uFog, clamp(acc, 0.0, 1.0));
  c += (hash(gl_FragCoord.xy + floor(t * 24.0) * 3.17) - 0.5) * uGrain;
  fragColor = vec4(c, 1.0);
}`

/** The Shader options behind GrainFog, shared by the React and Svelte versions. */
export function grainFogShader({
  speed = 1,
  density = 0.7,
  grain = 0.07,
  color = 'var(--foreground)',
  background = 'var(--background)',
  resolution = 0.5,
}: GrainFogOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uFog: color, uBg: background },
    uniforms: { uDensity: density, uGrain: grain },
    speed,
    still: 30,
    resolution,
    fallback: `radial-gradient(120% 70% at 30% 100%, color-mix(in srgb, ${color} 33%, transparent), transparent 70%), radial-gradient(90% 60% at 80% 90%, color-mix(in srgb, ${color} 20%, transparent), transparent 70%), ${background}`,
  }
}
