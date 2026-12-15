// Bundles src/ into main.mjs, the one file the Marketplace installs, after embedding the Chrome extension (embed.mjs).
// ws is CommonJS and loads Node's modules with require(), which an ES module doesn't have, so the banner gives it one
// that hands back only the modules ws loads; anything else throws, as a missing module would (ws's optional native
// helpers, which it does without).
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { isBuiltin } from 'node:module'
import { join } from 'node:path'
import { build } from 'esbuild'

execFileSync(process.execPath, ['scripts/embed.mjs'], { stdio: 'inherit' })
// The Node modules ws requires, read from its own files.
const ws = 'node_modules/ws/lib'
const modules = [
  ...new Set(
    readdirSync(ws)
      .filter((name) => name.endsWith('.js'))
      .flatMap((name) => [...readFileSync(join(ws, name), 'utf8').matchAll(/\brequire\(\s*'([^']+)'\s*\)/g)].map((m) => m[1].replace(/^node:/, '')))
      .filter((name) => isBuiltin(name)),
  ),
].sort()
const banner = [
  "// Kothar's Browser extension (MIT). Source: https://github.com/billwang7599/kothar-browser",
  ...modules.map((name) => `import * as __node_${name} from 'node:${name}';`),
  `const __node = { ${modules.map((name) => `${name}: __node_${name}`).join(', ')} };`,
  "const require = (name) => { const found = __node[name.replace(/^node:/, '')]; if (!found) throw new Error(`Cannot find module '${name}'`); return found.default ?? found };",
].join('\n')
await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  outfile: 'main.mjs',
  banner: { js: banner },
  logLevel: 'warning',
})
