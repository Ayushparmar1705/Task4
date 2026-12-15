import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')

function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (/\.(jsx|js)$/.test(entry.name)) out.push(full)
  }
  return out
}

const files = walk(SRC_DIR)
const editableIds = new Map()
const sectionIds = new Map()
const errors = []

for (const file of files) {
  const rel = path.relative(ROOT, file)
  const content = fs.readFileSync(file, 'utf8')

  // 1. Check no dynamic data-editable={...}
  if (/data-editable=\{/.test(content)) {
    errors.push(`${rel}: found dynamic data-editable={...} expression`)
  }

  // 2. Collect literal data-editable="..."
  for (const match of content.matchAll(/data-editable="([^"]+)"/g)) {
    const id = match[1]
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      errors.push(`${rel}: invalid data-editable identifier "${id}"`)
    }
    if (editableIds.has(id)) {
      errors.push(`${rel}: duplicate data-editable="${id}" (also in ${editableIds.get(id)})`)
    } else {
      editableIds.set(id, rel)
    }
  }

  // 3. Collect literal data-section-id="..."
  for (const match of content.matchAll(/data-section-id="([^"]+)"/g)) {
    const sid = match[1]
    if (sectionIds.has(sid)) {
      errors.push(`${rel}: duplicate data-section-id="${sid}" (also in ${sectionIds.get(sid)})`)
    } else {
      sectionIds.set(sid, rel)
    }
  }

  // 4. Home sections must declare literal data-page-id="home" and data-section-id
  if (rel.includes(`sections${path.sep}home${path.sep}`)) {
    if (!/data-page-id="home"/.test(content)) {
      errors.push(`${rel}: missing literal data-page-id="home"`)
    }
    if (!/data-section-id="home-[a-z0-9-]+"/.test(content)) {
      errors.push(`${rel}: missing literal data-section-id="home-..."`)
    }
  }

  // 5. No hardcoded hex colors in components/pages/layouts
  if (
    rel.includes(`components${path.sep}`) ||
    rel.includes(`pages${path.sep}`) ||
    rel.includes(`layouts${path.sep}`)
  ) {
    const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g)
    if (hexMatches) {
      errors.push(`${rel}: hardcoded hex colors found (${hexMatches.join(', ')})`)
    }
  }

  // 6. Check img src extensions are .svg or .webp
  for (const match of content.matchAll(/<img[^>]*src="([^"]+)"/g)) {
    const src = match[1]
    if (!/\.(svg|webp)(\?.*)?$/i.test(src)) {
      errors.push(`${rel}: <img> src "${src}" must be .svg or .webp`)
    }
  }
}

console.log(`Audited ${files.length} source files.`)
console.log(`Found ${sectionIds.size} unique sections and ${editableIds.size} unique editable targets.`)

if (errors.length > 0) {
  console.error('Source audit FAILED:')
  for (const err of errors) console.error(' -', err)
  process.exit(1)
}

console.log('Source audit PASSED with 0 errors.')
