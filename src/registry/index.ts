export type RegistryFileType =
  | "registry:ui"
  | "registry:lib"
  | "registry:hook"
  | "registry:component"

export interface RegistryFile {
  /** Path on disk, relative to the repo root. Source of truth. */
  path: string
  /** Path where the file should be written in the user's project. */
  target: string
  type: RegistryFileType
}

export interface RegistryItem {
  name: string
  type: RegistryFileType
  files: RegistryFile[]
  /** npm packages the user needs installed. */
  dependencies?: string[]
  /** Other registry items this one depends on (e.g. "utils"). */
  registryDependencies?: string[]
}

export const registry: RegistryItem[] = [
  {
    name: "utils",
    type: "registry:lib",
    files: [
      {
        path: "src/lib/utils.ts",
        target: "lib/utils.ts",
        type: "registry:lib",
      },
    ],
    dependencies: ["clsx", "tailwind-merge"],
  },
  {
    name: "faq",
    type: "registry:ui",
    files: [
      {
        path: "src/registry/ui/faq.tsx",
        target: "registry/opal-ui/faq.tsx",
        type: "registry:ui",
      },
    ],
    dependencies: ["lucide-react"],
    registryDependencies: ["utils"],
  },
]
