import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

function createSupabaseClient(): SupabaseClient {
  if (!supabaseUrl || !supabaseKey) {
    return {
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        signInWithPassword: async () => ({ error: new Error('Supabase not configured') }),
        signUp: async () => ({ error: new Error('Supabase not configured') }),
        signOut: async () => ({ error: new Error('Supabase not configured') }),
        signInWithOAuth: async () => ({ error: new Error('Supabase not configured') }),
        resetPasswordForEmail: async () => ({ error: new Error('Supabase not configured') }),
        updateUser: async () => ({ error: new Error('Supabase not configured') }),
        onAuthStateChange: () => () => {},
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () => ({
              single: async () => ({ data: null, error: new Error('Supabase not configured') }),
              throwOnError: () => ({
                data: null,
                error: new Error('Supabase not configured'),
              }),
            }),
            single: async () => ({ data: null, error: new Error('Supabase not configured') }),
            throwOnError: () => ({
              data: null,
              error: new Error('Supabase not configured'),
            }),
          }),
          ilike: () => ({
            eq: () => ({
              order: () => ({
                single: async () => ({ data: null, error: new Error('Supabase not configured') }),
                throwOnError: () => ({
                  data: null,
                  error: new Error('Supabase not configured'),
                }),
              }),
              single: async () => ({ data: null, error: new Error('Supabase not configured') }),
              throwOnError: () => ({
                data: null,
                error: new Error('Supabase not configured'),
              }),
            }),
          }),
        }),
        insert: () => ({
          select: async () => ({ data: null, error: new Error('Supabase not configured') }),
          throwOnError: () => ({
            data: null,
            error: new Error('Supabase not configured'),
          }),
        }),
        update: () => ({
          eq: () => ({
            select: async () => ({ data: null, error: new Error('Supabase not configured') }),
            throwOnError: () => ({
              data: null,
              error: new Error('Supabase not configured'),
            }),
          }),
        }),
        delete: () => ({
          eq: async () => ({ data: null, error: new Error('Supabase not configured') }),
          throwOnError: () => ({
            data: null,
            error: new Error('Supabase not configured'),
          }),
        }),
      }),
    } as unknown as SupabaseClient
  }
  return createClient(supabaseUrl, supabaseKey)
}

export const supabase: SupabaseClient = createSupabaseClient()

export async function getServerSupabase() {
  const { createServerComponentClient } = await import('@supabase/auth-helpers-nextjs')
  const { cookies } = await import('next/headers')
  return createServerComponentClient({ cookies })
}
