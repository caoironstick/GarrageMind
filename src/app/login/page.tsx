'use client'

import { useState } from 'react'
import { AuthForm } from '@/components/AuthForm'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const { signIn, signUp, signInWithGoogle, signInWithApple, resetPassword } = useAuth()

  const handleSubmit = async (email: string, password: string, name?: string) => {
    if (mode === 'login') {
      return signIn(email, password)
    } else {
      return signUp(email, password, name)
    }
  }

  const handleForgotPassword = async () => {
    const email = prompt('请输入您的邮箱地址：')
    if (email) {
      const { error } = await resetPassword(email)
      if (error) {
        alert('重置密码失败：' + error.message)
      } else {
        alert('重置密码链接已发送到您的邮箱')
      }
    }
  }

  const handleSignInWithGoogle = () => {
    signInWithGoogle()
  }

  const handleSignInWithApple = () => {
    signInWithApple()
  }

  return (
    <AuthForm
      mode={mode}
      onSubmit={handleSubmit}
      onSignInWithGoogle={handleSignInWithGoogle}
      onSignInWithApple={handleSignInWithApple}
      onForgotPassword={handleForgotPassword}
      onSwitchMode={() => setMode(mode === 'login' ? 'register' : 'login')}
    />
  )
}
