import { defineMain } from '@storybook/react-native-web-vite/node'
import path from 'node:path'
import type { Plugin } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const mock = (file: string): string => path.join(import.meta.dirname, 'mocks', file)

// Modules that reach outside the browser (the API, the keychain, the navigator), swapped for stand-ins that read the
// story's parameters. App files are matched by the file they resolve to, so `@/helpers/apiClient` and
// `../helpers/apiClient` are both caught; packages are matched by name
const mockedFiles: Record<string, string> = {
  [path.join(root, 'helpers/apiClient.ts')]: mock('apiClient.ts'),
  [path.join(root, 'context/authContext.tsx')]: mock('authContext.tsx'),
}

const mockedPackages: Record<string, string> = {
  'expo-router': mock('expoRouter.tsx'),
}

const storyMocks = (): Plugin => ({
  name: 'clogger-story-mocks',
  enforce: 'pre',
  async resolveId (source, importer, options): Promise<string | null> {
    if (importer === undefined || importer.startsWith(path.join(import.meta.dirname, 'mocks'))) {
      return null
    }

    if (mockedPackages[source] !== undefined) {
      return mockedPackages[source]
    }

    // `@/` imports reach here already turned into absolute paths by the alias
    if (!source.startsWith('.') && !source.startsWith('@/') && !path.isAbsolute(source)) {
      return null
    }

    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
    return resolved !== null ? mockedFiles[resolved.id.split('?')[0]] ?? null : null
  },
})

// Packages the screens use that Vite only finds once a story renders them. Listed so it bundles them up front, rather
// than reloading the page part-way through a test run (which fails the run). Add to it if you see "optimized
// dependencies changed. reloading"
const lateDependencies = [
  '@expo/vector-icons/FontAwesome',
  '@expo/vector-icons/FontAwesome5',
  '@expo/vector-icons/MaterialCommunityIcons',
  'expo-constants',
  'expo-image',
  'expo-image-picker',
  'expo-secure-store',
  'react-native-paper-dropdown',
]

type Alias = { find: string | RegExp, replacement: string }

const toAliasList = (alias: unknown): Alias[] => Array.isArray(alias)
  ? alias as Alias[]
  : Object.entries((alias ?? {}) as Record<string, string>).map(([find, replacement]) => ({ find, replacement }))

// Every file in app/ is an Expo Router route, so a screen's stories can't sit beside it (they'd become routes too).
// They live in stories/ instead, at the same path: app/(tabs)/home.tsx -> stories/(tabs)/home.stories.tsx
export default defineMain({
  stories: ['../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-vitest', '@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-native-web-vite',
    // Expo's bundler runs the worklets Babel plugin; without it Reanimated's animated styles never update on the web
    options: { pluginReactOptions: { babel: { plugins: ['react-native-worklets/plugin'] } } },
  },
  core: { disableTelemetry: true },
  viteFinal: (config) => ({
    ...config,
    plugins: [storyMocks(), ...(config.plugins ?? [])],
    optimizeDeps: { ...config.optimizeDeps, include: [...(config.optimizeDeps?.include ?? []), ...lateDependencies] },
    resolve: {
      ...config.resolve,
      // The app's `@/` imports (tsconfig paths)
      alias: [{ find: /^@\//, replacement: `${root}/` }, ...toAliasList(config.resolve?.alias)],
    },
  }),
})
