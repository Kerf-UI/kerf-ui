// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Inline, so a marked phrase can wrap over several lines and every line gets its
 * own stroke. `relative` keeps the text above a highlight drawn behind it.
 */
export const highlighterStyles = tv({ base: 'relative bg-transparent' })
