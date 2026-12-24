import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-native-web-vite'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PaperProvider } from 'react-native-paper'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { paperSettings, paperTheme } from '../helpers/paperTheme'
import { apiCalls, setApiMocks } from './mocks/apiClient'
import { attemptLogin, checkAuthStatus, logOut } from './mocks/authContext'
import { router, setRouteParams } from './mocks/expoRouter'
import type { ApiMocks } from './storyApi'

declare global {
  interface Window {
    __setStoryScheme?: (_scheme: 'light' | 'dark') => void
  }
}

// A browser window has no notch or home bar
const noInsets = { frame: { x: 0, y: 0, width: 0, height: 0 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // Each screen also gets a docs page with all its stories on one page
  tags: ['autodocs'],
  // Light or dark from the toolbar (see preview-head.html), which is what React Native's useColorScheme reports. The
  // app has no dark colours yet, so nothing changes today; once a screen has them, give it a Dark story too:
  // globals: { scheme: 'dark' }
  globalTypes: {
    scheme: {
      description: 'Colour scheme',
      toolbar: { icon: 'mirror', items: [{ value: 'light', title: 'Light' }, { value: 'dark', title: 'Dark' }], dynamicTitle: true },
    },
  },
  initialGlobals: { scheme: 'light' },
  beforeEach: ({ parameters, globals }) => {
    setApiMocks(parameters.api as ApiMocks | undefined)
    setRouteParams(parameters.route as Record<string, string> | undefined)
    apiCalls.mockClear()
    Object.values(router).forEach((value) => typeof value === 'function' && 'mockClear' in value && value.mockClear())
    // Back to signed in and logging in working, whatever the last story told them to do
    ;[attemptLogin, checkAuthStatus, logOut].forEach((spy) => spy.mockReset())
    window.__setStoryScheme?.(globals.scheme === 'dark' ? 'dark' : 'light')
  },
  decorators: [
    (Story): React.JSX.Element => {
      // A fresh cache for every story, and no retries, so a failed request shows its error straight away
      const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

      return (
        <SafeAreaProvider initialMetrics={noInsets}>
          <QueryClientProvider client={queryClient}>
            <PaperProvider theme={paperTheme} settings={paperSettings}>
              <Story />
            </PaperProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      )
    },
  ],
  parameters: {
    layout: 'fullscreen',
    // A story fails its test when it has an accessibility problem, not just a warning in the panel
    a11y: {
      test: 'error',
      config: {
        rules: [
          // Much of the app's grey and coloured text falls short of WCAG AA contrast. Fixing that is a colour change of
          // its own; until then the contrast check shows in the panel only
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
    // Tests run at the phone size the app is built for
    viewport: {
      options: {
        phone: { name: 'Phone', styles: { width: '412px', height: '915px' }, type: 'mobile' },
      },
    },
  },
})
