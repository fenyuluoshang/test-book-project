import { createClient } from '@supabase/supabase-js'
import { env } from '../env'
import type { Database } from './database.types'

console.log('Supabase URL:', env)

export const supabase = createClient<Database>(
  env.supabaseUrl,
  env.supabaseAnonKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  },
)
