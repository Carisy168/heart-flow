'use client'

import { useActionState, useState } from 'react'
import { authenticate } from './account-actions'

const field = 'mt-1.5 min-h-12 w-full rounded-xl border border-[#cdd5e4] bg-[#fafbfe] px-3 text-sm font-medium text-[#17233c] placeholder:text-[#56647d] focus-visible:outline-[#254cb1]'

function Credentials({ mode }: { mode: 'login' | 'signup' }) {
  const [result, action, pending] = useActionState(authenticate, { error: '' })
  const [visible, setVisible] = useState(false)
  const signup = mode === 'signup'
  return <form action={action} className="mt-6 grid gap-4">
    <input type="hidden" name="mode" value={mode} />
    <label htmlFor="account-phone" className="text-sm font-semibold">手机号
      <input id="account-phone" className={field} type="tel" name="phone" autoComplete="username" maxLength={35} required placeholder="手机号，或 +国家区号与号码" />
    </label>
    <div>
      <label htmlFor="account-password" className="text-sm font-semibold">密码</label>
      <div className="relative"><input id="account-password" className={`${field} pr-17`} type={visible ? 'text' : 'password'} name="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 10 : undefined} maxLength={128} required placeholder={signup ? '设置至少 10 个字符的密码' : '输入你的密码'} /><button type="button" aria-controls="account-password" aria-pressed={visible} onClick={() => setVisible(state => !state)} className="absolute top-2 right-1 min-h-11 min-w-12 rounded-lg px-2 text-sm font-semibold text-[#254cb1] hover:bg-[#edf1fb]">{visible ? '隐藏' : '显示'}</button></div>
    </div>
    {signup && <label htmlFor="account-confirm" className="text-sm font-semibold">确认密码<input id="account-confirm" className={field} type={visible ? 'text' : 'password'} name="confirm" autoComplete="new-password" minLength={10} maxLength={128} required placeholder="再次输入密码" /></label>}
    {result.error && <p role="alert" className="rounded-xl bg-[#fff0ef] px-3 py-2.5 text-sm text-[#8d2927]">{result.error}</p>}
    <button type="submit" disabled={pending} className="mt-1 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#284eb4] px-4 text-sm font-bold text-white hover:bg-[#1e3e97] disabled:cursor-wait disabled:bg-[#4b6098]">{pending ? '正在处理…' : signup ? '创建账号并进入' : '登录工作台'}{!pending && <span aria-hidden="true">→</span>}</button>
    <p className="text-sm leading-6 text-[#55647c]">{signup ? '手机号仅作为登录名。此版本不会发送短信或验证号码归属。' : '通过手机号和密码登录；暂不支持短信验证码。'}</p>
  </form>
}

export default function AuthForm() {
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  return <>
    <p className="text-sm font-bold text-[#3153a2]">欢迎来到心流</p>
    <h1 className="mt-2 text-[clamp(1.8rem,3.4vw,2.55rem)] leading-tight font-bold tracking-tight">{mode === 'login' ? '进入你的工作台' : '创建你的心流账号'}</h1>
    <p className="mt-2.5 text-sm leading-6 text-[#55647c]">{mode === 'login' ? '登录后继续整理你的私人信息。' : '从一个独立的个人空间开始。'}</p>
    <div role="group" aria-label="账号操作" className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-[#e0e5ef] bg-[#f1f4fa] p-1">
      {([{ key: 'login', label: '登录' }, { key: 'signup', label: '注册' }] as const).map(option => <button key={option.key} type="button" aria-pressed={mode === option.key} onClick={() => setMode(option.key)} className={`min-h-11 rounded-lg text-sm font-semibold ${mode === option.key ? 'bg-white text-[#254cb1] shadow-sm' : 'text-[#465673] hover:bg-white/65'}`}>{option.label}</button>)}
    </div>
    <Credentials key={mode} mode={mode} />
    <a href="/workspace" className="mt-2 inline-flex min-h-11 items-center rounded-lg text-sm font-semibold text-[#254cb1] underline-offset-4 hover:underline">已经登录？打开工作台</a>
  </>
}
