import type { Session, User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export type AuthCredentials = {
  email: string
  password: string
}

export type AuthContextValue = {
  isLoading: boolean
  session: Session | null
  user: User | null
  signIn: (credentials: AuthCredentials) => Promise<void>
  signOut: () => Promise<void>
  signUp: (
    credentials: AuthCredentials
  ) => Promise<{ requiresEmailConfirmation: boolean }>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.')
  }

  return context
}
