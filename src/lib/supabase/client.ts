import { createClient } from '@supabase/supabase-js'
import { env } from '../env'
import type { Database } from './database.types'

const fallbackSupabaseUrl = 'https://placeholder.supabase.co'
const fallbackSupabaseAnonKey = 'placeholder-anon-key'

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey
)

export function assertSupabaseConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase 环境变量未配置，暂时无法使用登录功能。')
  }
}

export const supabase = createClient<Database>(
  env.supabaseUrl || fallbackSupabaseUrl,
  env.supabaseAnonKey || fallbackSupabaseAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  },
)
