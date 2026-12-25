# Kerf UI

Accessible components for React and Svelte, built from one source. The `kerf` CLI copies them into your project; the code is then yours.

```bash
npx @kerfui/cli@latest init
npx @kerfui/cli@latest add toolbar-dynamic
```

- Same behaviour, styles and themes in React 19 and Svelte 5
- One theme in the box, Kerf, light and dark, and one CSS file to write your own
- Tailwind CSS 4, with theme variables named as in shadcn/ui

Documentation and live previews: https://kerfui.com

This repository holds the free components and the CLI. The components marked Pro on the site are not part of it.

## Development

```bash
bun install
bun run test
```

| Command                                    | What it does                         |
| ------------------------------------------ | ------------------------------------ |
| `bun run registry:build`                   | Registry files in `public/r/`        |
| `bun run cli:build`                        | The `kerf` CLI in `cli/dist/`        |
| `bun run new <name> --category <category>` | Starts a component from the template |
| `bun run test`                             | Registry, scripts and CLI tests      |
| `bun run lint` / `bun run typecheck`       | Checks                               |

Components live in `registry/`, one folder each: the React version, the Svelte version, the styles and logic they share, the examples and the documentation page (`.mdx`), which the site renders.

## License

MIT. Third-party notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
