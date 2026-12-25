// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

/** The core writes `transform` on the root (and `will-change` only while it moves); nothing else changes. */
export const magneticStyles = tv({
  base: 'inline-block',
})
