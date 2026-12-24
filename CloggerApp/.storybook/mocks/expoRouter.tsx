import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for 'expo-router': there's no navigator in Storybook, so moving around is a spy a story can check, and a
// screen's route params (`[id]`) come from the story's `parameters.route`
export const router = {
  push: fn().mockName('router.push'),
  replace: fn().mockName('router.replace'),
  back: fn().mockName('router.back'),
  navigate: fn().mockName('router.navigate'),
  canGoBack: (): boolean => false,
  setParams: fn().mockName('router.setParams'),
}

let routeParams: Record<string, string> = {}

export const setRouteParams = (params: Record<string, string> | undefined): void => {
  routeParams = params ?? {}
}

export const useRouter = (): typeof router => router

export const usePathname = (): string => '/'

export const useLocalSearchParams = (): Record<string, string> => routeParams

export const useGlobalSearchParams = (): Record<string, string> => routeParams

export const useSegments = (): string[] => []

export const useFocusEffect = (): void => undefined

export function Link ({ children }: { children: ReactNode }): ReactNode {
  return children
}
