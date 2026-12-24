import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for context/authContext (see main.ts): signed in, and never touches the keychain. A story changes what
// logging in does with `attemptLogin.mockResolvedValue(false)` and so on (preview.tsx resets it before each story)
export const logOut = fn(async (): Promise<void> => undefined).mockName('logOut')
export const checkAuthStatus = fn().mockName('checkAuthStatus')
export const attemptLogin = fn(async (_username: string, _password: string): Promise<boolean> => true).mockName('attemptLogin')

export const AuthProvider = ({ children }: { children: ReactNode }): ReactNode => children

export const useAuth = (): { isAuthenticated: boolean, logOut: typeof logOut, checkAuthStatus: typeof checkAuthStatus, attemptLogin: typeof attemptLogin } =>
  ({ isAuthenticated: true, logOut, checkAuthStatus, attemptLogin })
