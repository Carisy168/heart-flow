'use server'

import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { appAuth } from '@/lib/app-auth'
import { phoneUsername } from '@/lib/workspace-model'

export async function authenticate(_: { error: string }, form: FormData) {
  const phone = form.get('phone')
  const password = form.get('password')
  const mode = form.get('mode')
  const username = typeof phone === 'string' ? phoneUsername(phone) : null
  if (!username) return { error: '请输入有效的手机号，国际号码请带上 + 和国家区号。' }
  if (mode !== 'signup' && mode !== 'login') return { error: '无效的操作。' }
  if (typeof password !== 'string' || !password || password.length > 128) return { error: '请输入有效的密码。' }
  if (mode === 'signup') {
    if (password.length < 10) return { error: '请设置至少 10 个字符的密码。' }
    if (password !== form.get('confirm')) return { error: '两次输入的密码不一致。' }
    try {
      const payload = await getPayload({ config })
      await payload.create({
        collection: 'users', overrideAccess: false, context: { flowspaceSignup: true },
        data: { username, password, displayName: `用户 ${username.slice(-4)}` },
      })
    } catch {
      return { error: '暂时无法注册。如果此号码已注册，请直接登录。' }
    }
  }
  try {
    await appAuth.login(username, password)
  } catch {
    return { error: mode === 'signup' ? '账号已创建，请切换到登录再试一次。' : '登录未成功，请检查手机号和密码，或稍后重试。' }
  }
  redirect('/workspace')
}

export async function signOut() {
  try { await appAuth.logout() } catch { /* The local session cookie is cleared even if revocation fails. */ }
  redirect('/')
}
