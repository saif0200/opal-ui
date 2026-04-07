import { mkdir, readFile, writeFile, rm } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import { registry, type RegistryItem } from "../src/registry/index.ts"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, "..")
const OUT_DIR = join(ROOT, "public", "r")

const REGISTRY_ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json"
const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json"

async function buildItem(item: RegistryItem) {
  const files = await Promise.all(
    item.files.map(async (file) => {
      const absolutePath = join(ROOT, file.path)
      const content = await readFile(absolutePath, "utf8")
      return {
        path: file.target,
        content,
        type: file.type,
        target: file.target,
      }
    }),
  )

  return {
    $schema: REGISTRY_ITEM_SCHEMA,
    name: item.name,
    type: item.type,
    ...(item.dependencies?.length
      ? { dependencies: item.dependencies }
      : {}),
    ...(item.registryDependencies?.length
      ? { registryDependencies: item.registryDependencies }
      : {}),
    files,
  }
}

async function main() {
  await rm(OUT_DIR, { recursive: true, force: true })
  await mkdir(OUT_DIR, { recursive: true })

  const items = await Promise.all(registry.map(buildItem))

  for (const item of items) {
    const outPath = join(OUT_DIR, `${item.name}.json`)
    await writeFile(outPath, JSON.stringify(item, null, 2) + "\n", "utf8")
    console.log(`  wrote ${outPath}`)
  }

  const indexPayload = {
    $schema: REGISTRY_SCHEMA,
    name: "opal-ui",
    homepage: "https://opal-ui.dev",
    items: items.map((item) => ({
      name: item.name,
      type: item.type,
      ...(item.dependencies ? { dependencies: item.dependencies } : {}),
      ...(item.registryDependencies
        ? { registryDependencies: item.registryDependencies }
        : {}),
      files: item.files.map((f) => ({ path: f.path, type: f.type })),
    })),
  }

  const indexPath = join(OUT_DIR, "index.json")
  await writeFile(indexPath, JSON.stringify(indexPayload, null, 2) + "\n", "utf8")
  console.log(`  wrote ${indexPath}`)
  console.log(`\nbuilt ${items.length} registry items`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
