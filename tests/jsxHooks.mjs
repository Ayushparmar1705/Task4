import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { transformWithOxc } from 'vite'

/**
 * Node module loader hook that transpiles .jsx files on the fly using Vite's OXC transform.
 */
export async function load(url, context, nextLoad) {
  if (url.endsWith('.jsx')) {
    const filePath = fileURLToPath(url)
    const source = await fs.readFile(filePath, 'utf8')
    const result = await transformWithOxc(source, filePath, {
      lang: 'jsx',
      jsx: { runtime: 'automatic' },
    })
    return {
      format: 'module',
      shortCircuit: true,
      source: result.code,
    }
  }

  if (url.endsWith('.css')) {
    return {
      format: 'module',
      shortCircuit: true,
      source: '',
    }
  }

  return nextLoad(url, context)
}
