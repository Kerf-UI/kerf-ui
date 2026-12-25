// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

export const transitionPanelStyles = tv({ base: 'relative' })

export type TransitionPreset = 'slide' | 'slide-up' | 'fade-blur' | 'scale'

export const transitionPresets: TransitionPreset[] = ['slide', 'slide-up', 'fade-blur', 'scale']
