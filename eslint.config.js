// eslint.config.js — flat config (ESLint 9)
// Stack: Astro + React 19 + Svelte 5 + TypeScript strict + Tailwind v4
// Same conventions as clyse.dev.
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import astro from 'eslint-plugin-astro'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'

// --- Custom rules ------------------------------------------------------------

/**
 * no-stock-tailwind: bans default Tailwind palette classes, white / black and
 * arbitrary hex values. Components must only use theme tokens (bg-background,
 * text-foreground, border-border, …) so that every theme can restyle them.
 */
const STOCK_TW =
  /\b(?:bg|text|border(?:-[trblxyse])?|ring|from|to|via|outline|divide|placeholder|accent|caret|fill|stroke|shadow|decoration)-(?:(?:red|blue|green|gray|yellow|purple|pink|indigo|orange|slate|zinc|neutral|stone|amber|lime|emerald|teal|cyan|sky|violet|fuchsia|rose)-\d{2,3}\b|(?:white|black)\b(?!-)|\[#[0-9a-fA-F]{3,8}\])/

const noStockTailwind = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow stock Tailwind color classes — use theme tokens.' },
    schema: [],
    messages: {
      stock:
        'Stock Tailwind color "{{match}}" forbidden. Use theme tokens (bg-background, text-foreground, border-border, …). They are listed in registry/themes/kerf.css.',
    },
  },
  create(context) {
    const check = (node, value) => {
      if (typeof value !== 'string') return
      for (const m of value.matchAll(new RegExp(STOCK_TW.source, 'g'))) {
        context.report({ node, messageId: 'stock', data: { match: m[0] } })
      }
    }
    return {
      Literal(node) {
        check(node, node.value)
      },
      TemplateElement(node) {
        check(node, node.value?.cooked)
      },
    }
  },
}

/**
 * justify-eslint-disable: every `// eslint-disable*` comment needs a
 * justification comment (≥8 chars) on the line above or after it on the same line.
 */
const justifyEslintDisable = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Require a justification comment with every eslint-disable directive.' },
    schema: [],
    messages: {
      missing:
        'eslint-disable directive without justification. Add a "// why: …" comment on the line above (≥8 chars).',
    },
  },
  create(context) {
    return {
      Program() {
        const comments = context.sourceCode.getAllComments()
        for (const c of comments) {
          const text = c.value.trim()
          if (!/^eslint-disable(-next-line|-line)?\b/.test(text)) continue
          const line = c.loc.start.line
          const hasPrev = comments.some(
            (o) =>
              o !== c &&
              o.loc.end.line === line - 1 &&
              o.value.trim().length >= 8 &&
              !/^eslint-disable/.test(o.value.trim()),
          )
          const hasInline = comments.some(
            (o) =>
              o !== c &&
              o.loc.start.line === line &&
              o.range[0] > c.range[1] &&
              o.value.trim().length >= 8,
          )
          if (!hasPrev && !hasInline) {
            context.report({ loc: c.loc, messageId: 'missing' })
          }
        }
      },
    }
  },
}

const localPlugin = {
  rules: {
    'no-stock-tailwind': noStockTailwind,
    'justify-eslint-disable': justifyEslintDisable,
  },
}

const localRules = {
  'local/no-stock-tailwind': 'error',
  'local/justify-eslint-disable': 'warn',
}

// --- Config ------------------------------------------------------------------

export default [
  {
    ignores: ['dist/**', '.vercel/**', 'cli/dist/**', '.astro/**', 'node_modules/**', 'public/**', '*.config.{js,mjs,cjs,ts}'],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  // TypeScript + React
  {
    files: ['**/*.{ts,tsx,jsx}'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { react, 'react-hooks': reactHooks, local: localPlugin },
    settings: { react: { version: '19.2' } },
    rules: {
      // React 19 → auto-JSX runtime: importing `React` is not required.
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react/prop-types': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      ...localRules,
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },

  // Astro files
  ...astro.configs.recommended,
  {
    files: ['**/*.astro'],
    plugins: { local: localPlugin },
    rules: localRules,
  },

  // Svelte files
  ...svelte.configs.recommended,
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.svelte'] },
      globals: { ...globals.browser },
    },
    plugins: { local: localPlugin },
    rules: localRules,
  },

  // Tests — relaxed rules
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      'local/no-stock-tailwind': 'off',
    },
  },
]
