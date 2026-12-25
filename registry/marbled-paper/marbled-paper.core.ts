import type { ShaderOptions } from '../shader/shader.core'

export type MarbledPaperOptions = {
  /** Four colours, any CSS colour: ground, two body colours, vein. */
  colors?: string[]
  /** Number of stripes across the sheet. */
  bands?: number
  /** 1 is a slow drift. */
  speed?: number
  /** Strength of the swirl under the pointer. */
  swirl?: number
  /** Swirl the paper under the pointer. */
  interactive?: boolean
  /** Fraction of the device pixels to render. */
  resolution?: number
}

const FRAGMENT = `
uniform vec3 uColor0, uColor1, uColor2, uColor3;
uniform float uBands, uSwirl;
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
void main(){
  float T = uTime;
  vec2 uv=(gl_FragCoord.xy-.5*uResolution)/uResolution.y;
  vec3 M = vec3((uPointer.xy - 0.5 * uResolution) / uResolution.y, uPointer.z * uSwirl);
  vec2 p=uv;
  // pointer swirl, like a stylus dragged through the size
  vec2 d=p-M.xy; float r2=dot(d,d);
  p=M.xy+rot(d,M.z*exp(-r2*9.));
  // combed and folded several times
  for(int i=0;i<5;i++){
    float fi=float(i);
    p+=.22*vec2(sin(p.y*(2.6+fi*1.3)+T*.11+fi*1.9),sin(p.x*(2.2+fi*1.1)-T*.09+fi*2.3))/(1.+fi*.35);
  }
  // a fine comb pulled across: feathered chevrons
  p.x+=.035*sin(p.y*26.+T*.2);
  float v=p.x*uBands+sin(p.y*3.1+T*.05)*.6;
  float f=fract(v);
  float band=floor(mod(v,3.));
  vec3 col=band<.5?uColor0:band<1.5?uColor1:uColor2;
  // thin veins where bands meet
  float vein=smoothstep(.05,.0,f)+smoothstep(.95,1.,f);
  col=mix(col,uColor3,vein*.9);
  // fine paper tooth
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  col+= (n-.5)*.035;
  fragColor=vec4(col,1.);
}`

/** The Shader options behind MarbledPaper, shared by the React and Svelte versions. */
export function marbledPaperShader({
  colors = ['var(--background)', 'var(--foreground)', 'var(--muted-foreground)', 'var(--primary)'],
  bands = 7,
  speed = 1,
  swirl = 2.4,
  interactive = true,
  resolution = 1,
}: MarbledPaperOptions): ShaderOptions {
  const list = colors.length ? [...colors] : ['currentColor']
  while (list.length < 4) list.push(list[list.length - 1]!)
  return {
    fragment: FRAGMENT,
    colors: { uColor0: list[0]!, uColor1: list[1]!, uColor2: list[2]!, uColor3: list[3]! },
    uniforms: { uBands: bands, uSwirl: swirl },
    speed,
    still: 12,
    resolution,
    pointer: interactive,
    fallback: list[0],
  }
}
