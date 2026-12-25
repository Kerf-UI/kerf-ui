# kerf

The CLI of [Kerf UI](https://kerfui.com): accessible components for React 19 and Svelte 5, copied into your project as source you own.

```bash
npx @kerfui/cli@latest init
npx @kerfui/cli@latest add stretch-switch toolbar-dynamic
```

It reads your framework from `package.json` and your package manager from the lockfile, so the same commands work with npm, pnpm, yarn and bun, in React and Svelte projects.

| Command                 | What it does                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `kerf init`             | Writes `kerf.json`, copies the Kerf theme (light and dark) and the Tailwind mapping, imports them, installs `tailwind-variants` |
| `kerf add <component…>` | Copies each component into its own folder and installs the packages it needs                                                    |
| `kerf add --all`        | Every component                                                                                                                 |
| `kerf list`             | The components and themes                                                                                                       |

Options: `--yes` takes the defaults, `--overwrite` replaces files you changed, `--theme <name>` picks the theme for `init`, `--no-install` prints the install command instead of running it, `--cwd <path>` runs in another folder.

Needs Node 18.3 or later and Tailwind CSS 4. Documentation: https://kerfui.com/docs/installation

MIT
