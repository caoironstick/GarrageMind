import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@/types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isGuest, setIsGuest] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || null,
          avatar_url: session.user.user_metadata?.avatar_url || null,
          created_at: session.user.created_at || '',
          role: 'user',
        })
      }
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || null,
          avatar_url: session.user.user_metadata?.avatar_url || null,
          created_at: session.user.created_at || '',
          role: 'user',
        })
        setIsGuest(false)
      } else if (!session && !isGuest) {
        setUser(null)
      }
      setLoading(false)
    })
  }, [isGuest])

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }, [])

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    })
    return { error }
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) {
      setUser(null)
      setIsGuest(false)
    }
    return { error }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' })
    return { error }
  }, [])

  const signInWithApple = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'apple' })
    return { error }
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    return { error }
  }, [])

  const updateProfile = useCallback(async (data: { name?: string; avatar_url?: string }) => {
    const { error } = await supabase.auth.updateUser({ data })
    if (!error && user) {
      setUser({ ...user, ...data })
    }
    return { error }
  }, [user])

  const enterGuestMode = useCallback(() => {
    setUser({
      id: 'guest',
      email: '',
      name: '游客',
      avatar_url: null,
      created_at: '',
      role: 'guest',
    })
    setIsGuest(true)
  }, [])

  return {
    user,
    loading,
    isGuest,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    signInWithApple,
    resetPassword,
    updateProfile,
    enterGuestMode,
  }
}
