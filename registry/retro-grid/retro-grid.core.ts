// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.
// The perspective grid is a fragment shader on Kerf's shader engine, which shares one
// WebGL context between every shader on the page. A CSS grid stands in when WebGL 2 is missing.
import { createShader } from '../shader/shader.core'

const ANIMATION_DURATION_SECONDS = 15
const GRID_HEIGHT_RATIO = 3
const GRID_LINE_ALIGNMENT_OFFSET_PX = 0.5
const GRID_LINE_ANTIALIAS_MULTIPLIER = 0.9
const GRID_LINE_WIDTH_PX = 0.92
const GRID_START_OFFSET_RATIO = -0.5
const GRID_WIDTH_RATIO = 6
const GRID_X_OFFSET_RATIO = -2
const MAX_ANGLE = 89
const MIN_ANGLE = 1
const PERSPECTIVE_PX = 200
const FALLBACK_ANIMATION_NAME = 'kerf-retro-grid-scroll'
const FALLBACK_STYLES = `
@keyframes ${FALLBACK_ANIMATION_NAME} {
  from { transform: translateY(-50%); }
  to { transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  [data-kerf-retro-grid-scroll] {
    animation: none !important;
    transform: translateY(-50%) !important;
  }
}
`

export const FRAGMENT = `
uniform vec2 uViewport;
uniform vec2 uPlane;
uniform vec3 uColor;
uniform float uCell;

const float animationDurationSeconds = ${ANIMATION_DURATION_SECONDS.toFixed(1)};
const float gridHeightRatio = ${GRID_HEIGHT_RATIO.toFixed(1)};
const float gridStartOffsetRatio = ${GRID_START_OFFSET_RATIO.toFixed(1)};
const float gridWidthRatio = ${GRID_WIDTH_RATIO.toFixed(1)};
const float gridXOffsetRatio = ${GRID_X_OFFSET_RATIO.toFixed(1)};
const float gridLineAlignmentOffsetPx = ${GRID_LINE_ALIGNMENT_OFFSET_PX.toFixed(1)};
const float gridLineAntialiasMultiplier = ${GRID_LINE_ANTIALIAS_MULTIPLIER.toFixed(1)};
const float horizontalLodLevelOneEndPx = 5.6;
const float horizontalLodLevelOneStartPx = 2.8;
const float horizontalLodLevelTwoEndPx = 3.0;
const float horizontalLodLevelTwoStartPx = 1.4;
const float horizontalCompressionEndPx = 2.8;
const float horizontalCompressionStartPx = 1.2;
const float lineWidthPx = ${GRID_LINE_WIDTH_PX.toFixed(2)};
const float perspectivePx = ${PERSPECTIVE_PX.toFixed(1)};
const float gridTravelRatio = 0.5;
const float verticalCompressionEndPx = 2.6;
const float verticalCompressionStartPx = 1.0;
const float verticalEdgeCompressionEnd = 0.95;
const float verticalEdgeCompressionStart = 0.45;
const float verticalLodLevelEnd = 0.64;
const float verticalLodLevelStart = 0.22;
const float verticalTopCompressionEndCells = 6.0;
const float verticalTopCompressionStartCells = 2.0;

float renderGridLine(
  float wrappedCoord,
  float antiAliasWidth,
  float softnessBoost
) {
  return 1.0 - smoothstep(
    lineWidthPx,
    lineWidthPx + (antiAliasWidth * (1.5 + softnessBoost)),
    wrappedCoord
  );
}

void main() {
  vec2 box = uResolution / uPixelRatio;
  vec2 screen = vec2(
    (gl_FragCoord.x / uPixelRatio) - (box.x * 0.5),
    (box.y * 0.5) - (gl_FragCoord.y / uPixelRatio)
  );

  // The plane is spanned by x and (0, cos, sin), so its normal is (0, -sin, cos).
  // The ray needs no normalising: the hit point is the same at any length.
  vec3 rayOrigin = vec3(0.0, 0.0, perspectivePx);
  vec3 rayDirection = vec3(screen, -perspectivePx);
  vec3 planeYAxis = vec3(0.0, uPlane.x, uPlane.y);
  vec3 planeNormal = vec3(0.0, -uPlane.y, uPlane.x);
  float denominator = dot(rayDirection, planeNormal);

  if (abs(denominator) < 0.0001) {
    discard;
  }

  float distanceToPlane = dot(-rayOrigin, planeNormal) / denominator;

  if (distanceToPlane <= 0.0) {
    discard;
  }

  vec3 hitPoint = rayOrigin + (rayDirection * distanceToPlane);
  float localX = hitPoint.x;
  float localY = dot(hitPoint, planeYAxis);
  float gridWidth = uViewport.x * gridWidthRatio;
  float gridHeight = uViewport.y * gridHeightRatio;
  float gridScrollSpeed = (gridHeight * gridTravelRatio) / animationDurationSeconds;
  float patternOffsetY = uTime * gridScrollSpeed;
  float gridLeft = (-0.5 * box.x) + (gridXOffsetRatio * box.x);
  float gridTop = (-0.5 * box.y) + (gridStartOffsetRatio * gridHeight);
  vec2 planePosition = vec2(localX - gridLeft, localY - gridTop);

  if (
    planePosition.x < 0.0 ||
    planePosition.y < 0.0 ||
    planePosition.x > gridWidth ||
    planePosition.y > gridHeight
  ) {
    discard;
  }

  vec2 patternPosition = vec2(planePosition.x, planePosition.y - patternOffsetY);
  vec2 wrapped = mod(
    patternPosition + vec2(gridLineAlignmentOffsetPx),
    uCell
  );
  vec2 patternDerivative = max(fwidth(patternPosition), vec2(0.0001));
  vec2 antiAliasWidth = patternDerivative * gridLineAntialiasMultiplier;
  float horizontalCellSpanPx = uCell / patternDerivative.y;
  float horizontalCompression = 1.0 - smoothstep(
    horizontalCompressionStartPx,
    horizontalCompressionEndPx,
    horizontalCellSpanPx
  );
  float verticalCellSpanPx = uCell / patternDerivative.x;
  float sideDistance = abs((planePosition.x / gridWidth) * 2.0 - 1.0);
  float verticalEdgeCompression = smoothstep(
    verticalEdgeCompressionStart,
    verticalEdgeCompressionEnd,
    sideDistance
  );
  float verticalTopCompression = 1.0 - smoothstep(
    uCell * verticalTopCompressionStartCells,
    uCell * verticalTopCompressionEndCells,
    planePosition.y
  );
  float verticalCompression =
    (1.0 - smoothstep(
      verticalCompressionStartPx,
      verticalCompressionEndPx,
      verticalCellSpanPx
    )) * verticalEdgeCompression * verticalTopCompression;
  float horizontalSoftnessBoost = 1.0 + (horizontalCompression * 3.0);
  float verticalSoftnessBoost = 1.0 + (verticalCompression * 3.5);
  float verticalLod = smoothstep(
    verticalLodLevelStart,
    verticalLodLevelEnd,
    verticalCompression
  );
  float verticalLineFine = renderGridLine(
    wrapped.x,
    antiAliasWidth.x,
    verticalSoftnessBoost
  );
  float verticalWrappedLod = mod(
    patternPosition.x + gridLineAlignmentOffsetPx,
    uCell * 2.0
  );
  float verticalLineCoarse = renderGridLine(
    verticalWrappedLod,
    antiAliasWidth.x,
    verticalSoftnessBoost + verticalLod
  );
  float verticalLine = max(
    verticalLineFine * (1.0 - verticalLod),
    verticalLineCoarse * verticalLod
  );
  float horizontalLodLevelOne = 1.0 - smoothstep(
    horizontalLodLevelOneStartPx,
    horizontalLodLevelOneEndPx,
    horizontalCellSpanPx
  );
  float horizontalLodLevelTwo = 1.0 - smoothstep(
    horizontalLodLevelTwoStartPx,
    horizontalLodLevelTwoEndPx,
    horizontalCellSpanPx
  );
  float horizontalLineFine = renderGridLine(
    wrapped.y,
    antiAliasWidth.y,
    horizontalSoftnessBoost
  );
  float horizontalWrappedLodOne = mod(
    patternPosition.y + gridLineAlignmentOffsetPx,
    uCell * 2.0
  );
  float horizontalWrappedLodTwo = mod(
    patternPosition.y + gridLineAlignmentOffsetPx,
    uCell * 4.0
  );
  float horizontalLineCoarse = renderGridLine(
    horizontalWrappedLodOne,
    antiAliasWidth.y,
    horizontalSoftnessBoost + horizontalLodLevelOne
  );
  float horizontalLineExtraCoarse = renderGridLine(
    horizontalWrappedLodTwo,
    antiAliasWidth.y,
    horizontalSoftnessBoost + horizontalLodLevelOne + horizontalLodLevelTwo
  );
  float horizontalLineReduced = max(
    horizontalLineFine * (1.0 - horizontalLodLevelOne),
    horizontalLineCoarse * horizontalLodLevelOne
  );
  float horizontalLine = max(
    horizontalLineReduced * (1.0 - horizontalLodLevelTwo),
    horizontalLineExtraCoarse * horizontalLodLevelTwo
  );
  float line = max(verticalLine, horizontalLine);

  if (line <= 0.001) {
    discard;
  }

  fragColor = vec4(uColor * line, line);
}
`

export type RetroGridOptions = {
  /** Tilt of the grid plane in degrees, from 1 to 89. */
  angle: number
  /** Side of one grid cell, in pixels. */
  cellSize: number
  /** Colour of the lines. Any CSS colour: `var(--primary)`, `oklch(…)`. Its alpha is ignored: use `opacity`. */
  color: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function injectFallbackStyles() {
  if (document.getElementById('kerf-retro-grid')) return
  const style = document.createElement('style')
  style.id = 'kerf-retro-grid'
  style.textContent = FALLBACK_STYLES
  document.head.append(style)
}

/**
 * Draws the grid into a canvas appended to `root`. The animation stops while
 * the grid is off screen or the visitor asks for reduced motion. Without
 * WebGL 2 a CSS grid takes its place.
 */
export function createRetroGrid(root: HTMLElement, initial: RetroGridOptions) {
  let options = initial
  let fallback: HTMLElement | null = null

  const styleFallback = () => {
    if (!fallback) return
    const rotation = fallback.firstElementChild as HTMLElement
    const grid = rotation.firstElementChild as HTMLElement
    const cell = Math.max(options.cellSize, 1)
    rotation.style.transform = `rotateX(${clamp(options.angle, MIN_ANGLE, MAX_ANGLE)}deg)`
    grid.style.backgroundImage = `linear-gradient(to right, ${options.color} 1px, transparent 0), linear-gradient(to bottom, ${options.color} 1px, transparent 0)`
    grid.style.backgroundSize = `${cell}px ${cell}px`
  }

  const showFallback = () => {
    if (fallback) return
    injectFallbackStyles()
    fallback = document.createElement('div')
    fallback.style.cssText = `position:absolute;inset:0;perspective:${PERSPECTIVE_PX}px`
    const rotation = document.createElement('div')
    rotation.style.cssText = 'position:absolute;inset:0'
    const grid = document.createElement('div')
    grid.dataset.kerfRetroGridScroll = ''
    grid.style.cssText = `position:absolute;top:0;left:0;margin-left:-200%;height:300vh;width:600vw;transform-origin:100% 0 0;background-repeat:repeat;transform:translateY(-50%);animation:${FALLBACK_ANIMATION_NAME} ${ANIMATION_DURATION_SECONDS}s linear infinite`
    rotation.append(grid)
    fallback.append(rotation)
    root.prepend(fallback)
    styleFallback()
  }

  // The plane's tilt as (cos, sin), worked out here once instead of per pixel.
  const uniformsFor = (next: RetroGridOptions) => {
    const angle = (clamp(next.angle, MIN_ANGLE, MAX_ANGLE) * Math.PI) / 180
    return {
      uCell: Math.max(next.cellSize, 1),
      uPlane: [Math.cos(angle), Math.sin(angle)],
      uViewport: [window.innerWidth, window.innerHeight],
    }
  }
  const optionsFor = (next: RetroGridOptions) => ({
    fragment: FRAGMENT,
    uniforms: uniformsFor(next),
    colors: { uColor: next.color },
    overlay: true,
    still: 0,
    onError: (reason: 'webgl' | 'compile' | 'image' | 'lost') => {
      if (reason === 'webgl' || reason === 'compile') showFallback()
    },
  })

  const shader = createShader(root, optionsFor(options))
  // The grid's size follows the window, not only its own box.
  const refit = () => shader.update(optionsFor(options))
  window.addEventListener('resize', refit)

  return {
    update(next: RetroGridOptions) {
      const previous = options
      if (
        next.color === previous.color &&
        next.angle === previous.angle &&
        next.cellSize === previous.cellSize
      )
        return
      options = next
      shader.update(optionsFor(next))
      styleFallback()
    },
    destroy() {
      window.removeEventListener('resize', refit)
      shader.destroy()
      fallback?.remove()
    },
  }
}
