import type { Metadata } from 'next'
import AuthForm from './AuthForm'

export const metadata: Metadata = { title: '心流 · 登录或注册', description: '登录心流，进入你的私人信息工作台。' }

function SignalArt() {
  return <svg aria-hidden="true" viewBox="0 0 660 540" fill="none" className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
    <defs>
      <pattern id="entry-grid" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="#8ea3f3" opacity=".44" /></pattern>
      <linearGradient id="entry-line"><stop stopColor="#a6b7ff" stopOpacity=".08" /><stop offset=".59" stopColor="#9eacff" /><stop offset="1" stopColor="#d2edff" stopOpacity=".18" /></linearGradient>
      <radialGradient id="entry-glow"><stop stopColor="#4666d2" stopOpacity=".58" /><stop offset="1" stopColor="#152044" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx="406" cy="329" rx="300" ry="228" fill="url(#entry-glow)" />
    <path d="M190 175h470v365H190z" fill="url(#entry-grid)" opacity=".55" />
    {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M${-70 + i * 9} 514C${120 + i * 8} ${508 - i * 3} ${164 + i * 5} ${219 + i * 3} ${330 + i * 4} ${284 + i * 2}S${508 + i * 5} ${485 - i * 6} 708 ${168 + i * 6}`} stroke="url(#entry-line)" strokeWidth={i % 7 === 0 ? '1.8' : '.8'} opacity={i % 7 === 0 ? 1 : .55} />)}
    <path d="M249 405 331 320 452 367 530 283" stroke="#bdd2ff" strokeWidth="1.2" strokeDasharray="4 6" />
    {[[249, 405], [331, 320], [452, 367], [530, 283]].map(([x, y], index) => <g key={x}><circle cx={x} cy={y} r={index === 2 ? 13 : 7} fill="#243e8a" stroke="#9bb6ff" /><circle cx={x} cy={y} r={index === 2 ? 4 : 2.5} fill="#e4f0ff" /></g>)}
  </svg>
}

export default function HomePage() {
  return <main className="min-h-dvh bg-[#f7f8fc] p-4 text-[#17233c] sm:p-7" lang="zh-CN">
    <div className="mx-auto grid min-h-[calc(100dvh-3.5rem)] max-w-[1440px] overflow-hidden rounded-[26px] border border-[#e1e6f2] bg-white lg:grid-cols-[1fr_.94fr]">
      <section aria-label="关于心流" className="relative isolate flex min-h-[235px] flex-col overflow-hidden bg-[#172344] p-6 text-white sm:p-10 lg:min-h-full xl:p-14">
        <SignalArt />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,#172344_12%,transparent_78%)]" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-[#c6d5ff] text-[#223b86]">
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 7c3 0 3-3 6-3s3 3 6 3 3-3 8-3M2 13c3 0 3-3 6-3s3 3 6 3 3-3 8-3M2 19c3 0 3-3 6-3s3 3 6 3 3-3 8-3" /></svg>
          </span>
          <div><p className="text-lg font-bold leading-tight">心流</p><p className="font-display text-xs font-semibold tracking-[.2em] text-[#d1dcfa]">FLOWSPACE</p></div>
        </div>
        <div className="relative my-8 lg:mt-[clamp(4rem,13vh,9rem)]">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#7389c3] bg-[#23365d] px-3 py-1 text-xs text-[#edf2ff]"><span className="size-1.5 rounded-full bg-[#b7cbff]" />个人工作台</p>
          <p className="mt-4 text-[clamp(1.8rem,4vw,3.55rem)] font-bold leading-[1.17] tracking-tight">让信息有去处，<br />让注意力有归处。</p>
          <p className="mt-4 max-w-[27ch] text-sm leading-7 text-[#e0e8ff] sm:text-base">收集笔记、整理 DOT-BOT 交换记录，把重要的信息留在自己的空间。</p>
        </div>
        <p className="relative mt-auto hidden items-center gap-2 text-sm text-[#e0e8ff] lg:flex"><span className="size-1.5 rounded-full bg-[#c1d4ff]" />账号独立 · 私人记录</p>
      </section>
      <section className="grid items-center px-5 py-8 sm:px-10 sm:py-12 lg:px-14">
        <div className="mx-auto w-full max-w-[404px]"><AuthForm /></div>
      </section>
    </div>
  </main>
}
