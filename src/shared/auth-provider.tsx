import {
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import {
  assertSupabaseConfigured,
  isSupabaseConfigured,
  supabase,
} from '../lib/supabase/client'
import {
  AuthContext,
  type AuthContextValue,
} from './auth-context'

function normalizeAuthError(error: unknown) {
  if (error instanceof Error) {
    return error
  }

  return new Error('登录失败，请稍后重试。')
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthContextValue['session']>(null)
  const [user, setUser] = useState<AuthContextValue['user']>(null)
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return
    }

    let isMounted = true

    const syncSession = (nextSession: AuthContextValue['session']) => {
      if (!isMounted) {
        return
      }

      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setIsLoading(false)
    }

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          throw error
        }

        syncSession(data.session)
      })
      .catch((error: unknown) => {
        console.error(normalizeAuthError(error))
        syncSession(null)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      syncSession(nextSession)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      session,
      user,
      signIn: async ({ email, password }) => {
        assertSupabaseConfigured()

        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          throw error
        }

        setSession(data.session)
        setUser(data.user)
      },
      signOut: async () => {
        assertSupabaseConfigured()

        const { error } = await supabase.auth.signOut()

        if (error) {
          throw error
        }

        setSession(null)
        setUser(null)
      },
      signUp: async ({ email, password }) => {
        assertSupabaseConfigured()

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        })

        if (error) {
          throw error
        }

        setSession(data.session)
        setUser(data.user)

        return {
          requiresEmailConfirmation: !data.session,
        }
      },
    }),
    [isLoading, session, user]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
