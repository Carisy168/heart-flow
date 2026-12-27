'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, ReactNode } from 'react'
import DotBot, { DotBotComposer, DotBotDetail, SkydiveIcon, demoPackets } from './DotBot'
import type { Packet } from './DotBot'
import type { User, WorkspaceNote } from '@/payload-types'
import { defaultFigma, validateFigma } from '@/lib/workspace-model'
import { signOut } from './app/(frontend)/account-actions'
import { archiveNote, createExchange, createNote, savePreference } from './app/(frontend)/workspace/actions'

const paths = {
  flow: 'M2 8c3 0 3-3 6-3s3 3 6 3 3-3 8-3M2 13c3 0 3-3 6-3s3 3 6 3 3-3 8-3M2 18c3 0 3-3 6-3s3 3 6 3 3-3 8-3',
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  inbox: 'M4 4h16l2 10v5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5L4 4Zm-2 10h6l2 3h4l2-3h6',
  target: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 12h.01',
  archive: 'M3 4h18v5H3zM5 9v11h14V9m-10 4h6',
  search: 'm20 20-4-4m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  plus: 'M12 5v14M5 12h14',
  note: 'M6 3h9l4 4v14H5V3h1Zm8 0v5h5M8 12h8m-8 4h6',
  link: 'm10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0',
  check: 'M5 5h14v14H5zm3 7 3 3 5-6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm9 6 6 6-6 6',
  calendar: 'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16',
  spark: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
  play: 'm9 5 11 7-11 7z',
  pause: 'M9 5v14m6-14v14',
  reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  close: 'm6 6 12 12M6 18 18 6',
  palette: 'M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1.5-3.3 1 1 0 0 1 .8-1.7h1.2A3.5 3.5 0 0 0 21 12a9 9 0 0 0-9-9Zm-5 9h.01M9 7.5h.01M14 7h.01M17.5 10h.01',
  settings: 'M10 3h4l.5 2.5 1.9 1.1 2.4-.8 2 3.4-1.9 1.7v2.2l1.9 1.7-2 3.4-2.4-.8-1.9 1.1L14 21h-4l-.5-2.5-1.9-1.1-2.4.8-2-3.4 1.9-1.7v-2.2L3.2 9.2l2-3.4 2.4.8 1.9-1.1L10 3Zm5 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-1v6m0-10h.01',
}
type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}

const kinds = {
  note: { label: '笔记', icon: 'note', tint: 'bg-(--soft) text-(--accent)' },
  link: { label: '链接', icon: 'link', tint: 'bg-(--link-bg) text-(--link)' },
  check: { label: '待办', icon: 'check', tint: 'bg-(--task-bg) text-(--task)' },
} as const
type Kind = keyof typeof kinds
type Item = { id: WorkspaceNote['id']; kind: Kind; title: string; detail: string; at: number; archived?: boolean }
const kindKeys = Object.keys(kinds) as Kind[]
const nav = [
  { id: 'dot', label: 'DOT-BOT' },
  { id: 'home', label: '今日总览', icon: 'home' },
  { id: 'inbox', label: '信息收件箱', icon: 'inbox' },
  { id: 'target', label: '专注空间', icon: 'target' },
  { id: 'archive', label: '已归档', icon: 'archive' },
] as const
type View = typeof nav[number]['id']
const card = 'rounded-(--radius) border border-(--line) bg-(--panel)'
const muted = 'text-(--muted)'

const backgrounds = {
  plain: { label: '纯色', style: {} },
  dots: { label: '点阵', style: { backgroundImage: 'radial-gradient(color-mix(in srgb, var(--accent) 20%, transparent) 1px, transparent 1px)', backgroundSize: '18px 18px' } },
  grid: { label: '细网格', style: { backgroundImage: 'linear-gradient(color-mix(in srgb, var(--accent) 12%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--accent) 12%, transparent) 1px, transparent 1px)', backgroundSize: '24px 24px' } },
} as const
type Background = keyof typeof backgrounds
type WorkspaceIcon = 'skydive' | 'outline'
const quietButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-(--line) bg-(--panel) px-3 text-sm font-semibold text-(--accent) hover:bg-(--soft)'

function ModuleMark({ name }: { name: 'mail' | 'figma' | 'design' }) {
  return <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl border border-(--line) bg-(--sub)">
    {name === 'mail' ? <svg width="21" height="21" viewBox="0 0 24 24" fill="none"><path d="M3 17V6l9 6 9-6v11" stroke="#c83536" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" /><path d="M3 13v5m18-5v5" stroke="#3568ad" strokeWidth="2.1" strokeLinecap="round" /></svg> : name === 'figma' ? <svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 16v4a4 4 0 1 1-4-4Z" fill="#16af83" /><path d="M12 8H8a4 4 0 0 0 0 8h4Z" fill="#a458f0" /><path d="M12 0H8a4 4 0 0 0 0 8h4Z" fill="#ee5044" /><path d="M12 0h4a4 4 0 1 1 0 8h-4Z" fill="#fb7565" /><circle cx="16" cy="12" r="4" fill="#299bea" /></svg> : <Icon name="palette" size={20} />}
  </span>
}

function ExtensionCard({ name, title, description, children, action }: { name: 'mail' | 'figma' | 'design'; title: string; description: string; children: ReactNode; action?: ReactNode }) {
  return <section className={`${card} overflow-hidden`} aria-labelledby={`module-${name}`}>
    <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:px-5">
      <div className="flex min-w-0 items-start gap-3"><ModuleMark name={name} /><div className="min-w-0"><h3 id={`module-${name}`} className="font-bold">{title}</h3><p className={`mt-1 text-sm leading-6 ${muted}`}>{description}</p></div></div>
      {action}
    </div>
    <div className="border-t border-(--line) px-4 py-3.5 sm:px-5">{children}</div>
  </section>
}

function WorkspaceMark({ variant }: { variant: WorkspaceIcon }) {
  return variant === 'skydive' ? <SkydiveIcon size={23} /> : <span className="grid size-[23px] shrink-0 place-items-center rounded-md border border-current"><Icon name="spark" size={14} /></span>
}

function ExtensionSettings({ mailEnabled, setMailEnabled, figma, setFigma, background, setBackground, workspaceIcon, setWorkspaceIcon }: {
  mailEnabled: boolean; setMailEnabled: (value: boolean) => void; figma: string; setFigma: (value: string) => Promise<boolean>;
  background: Background; setBackground: (value: Background) => void; workspaceIcon: WorkspaceIcon; setWorkspaceIcon: (value: WorkspaceIcon) => void;
}) {
  const [figmaDraft, setFigmaDraft] = useState(figma)
  const [figmaStatus, setFigmaStatus] = useState('')
  const [figmaInvalid, setFigmaInvalid] = useState(false)

  async function saveFigma(event: FormEvent) {
    event.preventDefault()
    try {
      const url = new URL(figmaDraft.trim())
      if (!validateFigma(url.href)) throw new Error()
      const saved = await setFigma(url.href)
      setFigmaStatus(saved ? '已更新你的 Figma 快捷入口。' : '链接未能保存，请重试。')
      setFigmaInvalid(false)
    } catch {
      setFigmaStatus('请输入有效的 Figma 文件链接，例如 https://www.figma.com/design/…')
      setFigmaInvalid(true)
    }
  }

  return <section aria-labelledby="extension-title" className="mt-2 grid gap-3">
    <div className="mb-1"><h2 id="extension-title" className="text-lg font-bold">拓展模块</h2><p className={`mt-1 text-sm ${muted}`}>配置常用工具与工作台的视觉元素。</p></div>
    <ExtensionCard name="mail" title="Google Mail" description="管理 Gmail 子模块的启用状态。" action={
      <button type="button" role="switch" aria-checked={mailEnabled} aria-label="启用 Google Mail 子模块" className={`flex min-h-11 items-center gap-2 rounded-lg px-1.5 text-sm font-medium ${muted}`} onClick={() => setMailEnabled(!mailEnabled)}>
        {mailEnabled ? '开启' : '关闭'}<span aria-hidden="true" className={`relative h-6 w-11 rounded-full ${mailEnabled ? 'bg-[#265ab0]' : 'bg-[#6f7786]'}`}><span className={`absolute top-1 size-4 rounded-full bg-white transition-[left] ${mailEnabled ? 'left-6' : 'left-1'}`} /></span>
      </button>
    }>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="rounded-full bg-(--soft) px-2.5 py-1 text-xs font-semibold text-(--accent)">未连接</span><p className={`text-sm ${muted}`}>{mailEnabled ? '模块已开启，尚未接入 Google 授权。' : '模块已关闭，不会读取邮件。'}</p></div>
      <details className="mt-1"><summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-(--accent)"><Icon name="chevron" size={15} />查看连接说明</summary><p className={`pb-2 text-sm leading-6 ${muted}`}>当前版本仅提供界面预览。连接账号需要另行接入 Google OAuth 授权；开启开关不会发起授权，也不会读取或发送邮件。</p></details>
    </ExtensionCard>
    <ExtensionCard name="figma" title="Figma" description="设置常用设计文件的快捷入口，不读取文件内容。" action={<a href={figma} target="_blank" rel="noopener noreferrer" className={quietButton}>打开文件 <Icon name="arrow" size={15} /></a>}>
      <form onSubmit={saveFigma}>
        <label htmlFor="figma-url" className="text-sm font-semibold">设计文件链接</label>
        <div className="mt-2 flex flex-wrap gap-2 sm:flex-nowrap"><input id="figma-url" type="url" required value={figmaDraft} onChange={event => { setFigmaDraft(event.target.value); setFigmaStatus(''); setFigmaInvalid(false) }} aria-invalid={figmaInvalid} aria-describedby={figmaStatus ? 'figma-link-status' : undefined} className="min-h-11 w-full min-w-0 rounded-lg border border-(--line) bg-(--sub) px-3 text-sm" placeholder="https://www.figma.com/design/…" /><button type="submit" className={`${quietButton} shrink-0`}>应用链接</button></div>
        {figmaStatus && <p id="figma-link-status" role={figmaInvalid ? 'alert' : 'status'} className={`mt-2 text-sm ${muted}`}>{figmaStatus}</p>}
      </form>
    </ExtensionCard>
    <ExtensionCard name="design" title="背景与图标设计" description="在当前皮肤上叠加背景纹样，替换侧栏里的 DOT-BOT 图标。">
      <div className="grid gap-4 min-[680px]:grid-cols-[1.15fr_1fr]">
        <div><p id="background-options" className="mb-2 text-sm font-semibold">工作台背景</p><div role="group" aria-labelledby="background-options" className="flex flex-wrap gap-2">
          {(Object.keys(backgrounds) as Background[]).map(key => <button key={key} type="button" aria-pressed={background === key} onClick={() => setBackground(key)} className={`flex min-h-11 items-center gap-2 rounded-lg border px-2 text-sm ${background === key ? 'border-(--accent) bg-(--soft) font-semibold' : 'border-(--line) hover:bg-(--soft)'}`}><span aria-hidden="true" className="size-6 rounded border border-(--line) bg-(--canvas)" style={backgrounds[key].style} />{backgrounds[key].label}</button>)}
        </div></div>
        <div><p id="icon-options" className="mb-2 text-sm font-semibold">DOT-BOT 图标</p><div role="group" aria-labelledby="icon-options" className="flex flex-wrap gap-2">
          {([{ key: 'skydive', name: 'Skydive' }, { key: 'outline', name: '线框' }] as const).map(option => <button key={option.key} type="button" aria-pressed={workspaceIcon === option.key} onClick={() => setWorkspaceIcon(option.key)} className={`flex min-h-11 items-center gap-2 rounded-lg border px-2 text-sm ${workspaceIcon === option.key ? 'border-(--accent) bg-(--soft) font-semibold' : 'border-(--line) hover:bg-(--soft)'}`}><WorkspaceMark variant={option.key} />{option.name}</button>)}
        </div></div>
      </div>
    </ExtensionCard>
  </section>
}

const skins = {
  flow: {
    name: '心流紫', motif: '丝线 · 柔光', color: '#ae8ce7',
    sample: 'linear-gradient(120deg,#f7efff,#d4bdf6)',
    tokens: ['#f8f7fa', '#fcfbfd', '#ffffff', '#faf8fc', '#eae6ee', '#252035', '#635b70', '#654399', '#6841ad', '#ffffff', '#56338f', '#f0eafa', '#f3eafa', '#ded0f6', '#302043', '#59476b', '#292039', '#faf5ff', '#e0d5eb', '#e5d4ff', '#322044', '#e6f0fb', '#325d96', '#e5f0e8', '#316853', '22px'],
  },
  apple: {
    name: 'Apple', motif: '液态玻璃 · 银白', color: '#6684b8',
    sample: 'linear-gradient(130deg,#fff,#d3e1f4 63%,#adbfdf)',
    tokens: ['#eef1f6', '#f8fafd', '#ffffff', '#f3f6fa', '#d7dfe9', '#131c2c', '#495971', '#23568a', '#23568a', '#ffffff', '#194270', '#e5edf9', '#f6f9fe', '#d4e0f1', '#18243b', '#3e5069', '#e1eaf7', '#17243a', '#40536f', '#234f81', '#ffffff', '#e5edf9', '#23568a', '#e2f0ec', '#295f54', '28px'],
  },
  tencent: {
    name: '腾讯', motif: '数字云 · 蓝绿光栅', color: '#29ced2',
    sample: 'linear-gradient(130deg,#0d2d71,#195fd0 58%,#46dcc5)',
    tokens: ['#edf4fb', '#f7fbff', '#ffffff', '#f2f7ff', '#d9e5f3', '#122244', '#435777', '#184da0', '#1756b7', '#ffffff', '#15468d', '#e3eeff', '#0c2256', '#1659aa', '#f3faff', '#d7e9ff', '#103475', '#f3faff', '#d5e6ff', '#a9f2ee', '#103d52', '#e2efff', '#1a509d', '#e1f6f2', '#206053', '17px'],
  },
  douyin: {
    name: '抖音', motif: '频谱 · 青粉错位', color: '#58f8e8',
    sample: 'linear-gradient(130deg,#161925 27%,#382139 63%,#841e4d)',
    tokens: ['#101116', '#15161d', '#1b1d26', '#222530', '#373b4a', '#f6f7fe', '#bbc1d1', '#73f7ec', '#70f4e6', '#102321', '#a5fff6', '#243a41', '#14151e', '#311b36', '#fbfaff', '#ddd9ee', '#202235', '#faf6ff', '#ded9f5', '#ff9ac3', '#391329', '#24384c', '#97d9ff', '#342536', '#ffb5d6', '15px'],
  },
  xline: {
    name: 'X 线条', motif: '交叉光轨 · 纯白', color: '#486a2a',
    sample: '#ffffff',
    tokens: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#dde1dc', '#1d241e', '#4d584e', '#3c5b26', '#d6f39e', '#253716', '#c5ea7e', '#eff6e6', '#ffffff', '#ffffff', '#1d241e', '#4d584e', '#ffffff', '#1d241e', '#4d584e', '#d6f39e', '#253716', '#edf3f8', '#2e5474', '#eff6e6', '#3c5b26', '10px'],
  },
} as const
type Skin = keyof typeof skins
const skinKeys = Object.keys(skins) as Skin[]
const tokenNames = 'canvas chrome panel sub line ink muted accent action action-ink action-hover soft hero-start hero-end hero-ink hero-muted focus focus-ink focus-muted focus-action focus-action-ink link-bg link task-bg task radius'.split(' ')

function Ribbon() {
  return <svg aria-hidden="true" viewBox="0 0 680 260" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[69%] opacity-65 md:opacity-100">
    <defs>
      <linearGradient id="thread" x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox">
        <stop stopColor="#b495e3" stopOpacity=".22" /><stop offset=".47" stopColor="#8956cc" stopOpacity=".86" /><stop offset=".78" stopColor="#7746b9" stopOpacity=".83" /><stop offset="1" stopColor="#9368ca" stopOpacity=".34" />
      </linearGradient>
      <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#7752a7" opacity=".21" /></pattern>
      <radialGradient id="dots-fade"><stop offset=".3" stopColor="white" /><stop offset="1" stopColor="black" /></radialGradient>
      <mask id="dot-mask"><ellipse cx="435" cy="129" rx="272" ry="177" fill="url(#dots-fade)" /></mask>
    </defs>
    <rect width="680" height="260" fill="url(#dots)" mask="url(#dot-mask)" />
    {Array.from({ length: 49 }, (_, i) => {
      const t = i / 48
      return <path key={i} d={`M ${25 + t * 145} ${274 - 20 * t} C ${145 + 53 * t} ${198 - 34 * t}, ${186 + 83 * t} ${23 + 20 * t}, ${301 + 35 * t} ${68 + 57 * t} C ${404 + 24 * t} ${110 + 115 * t}, ${424 + 49 * t} ${239 - 59 * t}, ${512 + 37 * t} ${179 - 37 * t} C ${569 + 40 * t} ${139 - 28 * t}, ${579 + 46 * t} ${25 - 56 * t}, ${701 + 100 * t} ${-14 + 55 * t}`} fill="none" stroke="url(#thread)" strokeWidth={i % 8 === 0 ? '1.17' : '.85'} />
    })}
    <path d="M501 48q0 11 11 11-11 0-11 11 0-11-11-11 11 0 11-11ZM618 184q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7Z" fill="#8a61bd" />
    <circle cx="476" cy="83" r="2" fill="#a27ecd" /><circle cx="638" cy="159" r="2" fill="#a27ecd" />
  </svg>
}

function SkinArt({ skin, thumbnail = false }: { skin: Skin; thumbnail?: boolean }) {
  const className = thumbnail ? 'absolute inset-0 size-full' : 'pointer-events-none absolute inset-y-0 right-0 h-full w-[83%] sm:w-[72%]'
  const uid = `skin-art-${useId()}`
  if (skin === 'flow' && !thumbnail) return <Ribbon />
  return <svg aria-hidden="true" viewBox={thumbnail ? (skin === 'xline' ? '333 12 244 236' : '205 15 380 230') : '0 0 680 260'} preserveAspectRatio="xMidYMid slice" className={className}>
    <defs>
      <linearGradient id={`${uid}-glass`} x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#ffffff" /><stop offset=".3" stopColor="#e9f3ff" stopOpacity=".67" /><stop offset=".58" stopColor="#8da9d5" stopOpacity=".48" /><stop offset=".82" stopColor="#fbfdff" /><stop offset="1" stopColor="#7895c7" />
      </linearGradient>
      <linearGradient id={`${uid}-cloud`} x2=".9" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#6df4dc" /><stop offset=".58" stopColor="#449ffc" /><stop offset="1" stopColor="#3a59d4" stopOpacity=".25" /></linearGradient>
      <linearGradient id={`${uid}-pulse`} x2="1" y2=".65" gradientUnits="objectBoundingBox"><stop stopColor="#55f7e6" /><stop offset=".47" stopColor="#74f8e7" /><stop offset=".57" stopColor="#f980b6" /><stop offset="1" stopColor="#fc528d" /></linearGradient>
      <linearGradient id={`${uid}-cross`} x1="200" y1="0" x2="690" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#849568" stopOpacity=".14" /><stop offset=".42" stopColor="#688f2a" /><stop offset=".57" stopColor="#466527" /><stop offset="1" stopColor="#88a44c" stopOpacity=".42" /></linearGradient>
      <pattern id={`${uid}-grid`} width="23" height="23" patternUnits="userSpaceOnUse"><path d="M0 23V0H23" fill="none" stroke={skin === 'douyin' ? '#e196e3' : '#76cefb'} strokeOpacity=".33" /><circle r="1.5" fill="#90e9f1" opacity=".65" /></pattern>
    </defs>
    {skin === 'flow' && Array.from({ length: 14 }, (_, i) => <path key={i} d={`M160 ${215 + i * 4}C270 ${-68 + i * 13} 306 ${50 + i * 5} 395 ${119 + i * 5}S528 ${192 - i * 4} 650 ${10 + i * 5}`} fill="none" stroke="#8f63cc" strokeWidth="2" opacity=".68" />)}
    {skin === 'apple' && <g transform="rotate(-20 455 130)">
      <ellipse cx="455" cy="130" rx="157" ry="83" fill="none" stroke="#8da5c8" strokeOpacity=".52" strokeWidth="34" transform="translate(7 15)" />
      <ellipse cx="455" cy="130" rx="157" ry="83" fill="none" stroke={`url(#${uid}-glass)`} strokeWidth="46" />
      <ellipse cx="455" cy="130" rx="177" ry="103" fill="none" stroke="white" strokeOpacity=".8" strokeWidth="2" />
      <ellipse cx="455" cy="130" rx="136" ry="63" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
      <circle cx="473" cy="130" r="49" fill={`url(#${uid}-glass)`} stroke="white" strokeWidth="2" />
      <circle cx="460" cy="115" r="9" fill="white" opacity=".72" /><circle cx="584" cy="73" r="9" fill="white" opacity=".96" />
    </g>}
    {skin === 'tencent' && <>
      <rect x="250" width="430" height="260" fill={`url(#${uid}-grid)`} opacity=".76" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} transform={`translate(${i * 4} ${i * 8})`} d="M261 157 412 64l159 44-142 94z" fill={i === 0 ? `url(#${uid}-cloud)` : 'none'} fillOpacity=".55" stroke={`url(#${uid}-cloud)`} strokeWidth={i === 0 ? 2.5 : 1.1} />)}
      <path d="M360 128c-1-13 10-23 25-23 6-19 26-32 49-29 20 2 32 15 33 28 22-1 35 10 32 24-3 13-17 20-38 20h-70c-19 0-29-7-31-20Z" fill={`url(#${uid}-cloud)`} stroke="#bafcf3" strokeWidth="2" />
      <path d="M291 86h22m-11-11v22m248 78h22m-11-11v22M521 49h16m-8-8v16" stroke="#9ff8f0" strokeWidth="2" />
    </>}
    {skin === 'douyin' && <>
      <rect x="205" width="475" height="260" fill={`url(#${uid}-grid)`} opacity=".6" />
      <g opacity=".68">{Array.from({ length: 24 }, (_, i) => {
        const height = 15 + Math.abs(Math.sin(i * .56) * Math.cos(i * .17)) * 119
        return <path key={i} d={`M${260 + i * 15} ${131-height}v${height * 2}`} stroke={i < 12 ? '#45e6e4' : '#f965a3'} strokeWidth={i % 3 === 0 ? 3 : 1} />
      })}</g>
      <path d="M210 142h75l28-43 29 75 40-121 37 162 29-108 32 52 27-32h115" fill="none" stroke="#fa5298" strokeWidth="5" strokeLinejoin="round" transform="translate(4 5)" />
      <path d="M210 142h75l28-43 29 75 40-121 37 162 29-108 32 52 27-32h115" fill="none" stroke={`url(#${uid}-pulse)`} strokeWidth="4" strokeLinejoin="round" />
      <path d="M501 49h53m-16 8h36M310 202h43m-27 9h42" stroke="#80fdf4" opacity=".8" strokeWidth="2" />
    </>}
    {skin === 'xline' && <>
      <g fill="none" stroke="#789059" opacity=".38">
        <path d="M215 38h432v184H215zM215 130h432M454 38v184" strokeDasharray="3 8" />
        <circle cx="454" cy="130" r="80" /><circle cx="454" cy="130" r="105" strokeDasharray="2 8" />
      </g>
      <g fill="none" stroke={`url(#${uid}-cross)`}>
        {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${225 + i * 7} ${-24 + i * 3}L${614 + i * 6} ${270 + i * 2}M${642 - i * 3} ${-26 + i * 5}L${222 + i * 6} ${283 + i * 2}`} strokeWidth={i % 8 === 0 ? 2.3 : .85} opacity={i % 8 === 0 ? 1 : .54} />)}
        <path d="M314 17 593 244M593 17 314 244" strokeWidth="3.5" />
      </g>
      <path d="M453 119l11 11-11 11-11-11z" fill="#e9fac9" stroke="#4b6c28" strokeWidth="2.5" />
      <circle cx="453" cy="130" r="2.5" fill="#4b6c28" />
      <path d="M230 51h19m-19 0v17m390 141h19m0 0v-17M632 58h14m-7-7v14M248 192h14m-7-7v14" fill="none" stroke="#6c8845" strokeWidth="1.5" />
    </>}
  </svg>
}

function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return <dialog ref={ref} onCancel={event => { event.preventDefault(); onClose() }} aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,520px)] max-w-none overflow-auto rounded-(--radius) border border-(--line) bg-(--panel) p-5 text-(--ink) shadow-xl backdrop:bg-black/40 sm:p-6">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 id="dialog-title" className="min-w-0 break-words text-lg font-bold">{title}</h2><button type="button" aria-label="关闭" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-(--sub)"><Icon name="close" /></button></div>
    {children}
  </dialog>
}

function timeLabel(at: number) {
  const minutes = Math.max(0, Math.floor((Date.now() - at) / 60_000))
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (minutes < 1440) return `${Math.floor(minutes / 60)} 小时前`
  if (minutes < 2880) return '昨天'
  return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric' }).format(at)
}

type Profile = Pick<User, 'displayName' | 'skin' | 'background' | 'workspaceIcon' | 'mailEnabled' | 'figmaLink'>

function App({ profile, savedNotes, savedPackets }: { profile: Profile; savedNotes: Item[]; savedPackets: Packet[] }) {
  const [view, setView] = useState<View>('dot')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mailEnabled, setMailEnabled] = useState(profile.mailEnabled ?? false)
  const [figmaLink, setFigmaLink] = useState(profile.figmaLink && validateFigma(profile.figmaLink) ? profile.figmaLink : defaultFigma)
  const [background, setBackground] = useState<Background>(profile.background ?? 'plain')
  const [workspaceIcon, setWorkspaceIcon] = useState<WorkspaceIcon>(profile.workspaceIcon ?? 'skydive')
  const [packets, setPackets] = useState(savedPackets)
  const [packetId, setPacketId] = useState<Packet['id'] | null>(null)
  const [compose, setCompose] = useState(false)
  const [outVersion, setOutVersion] = useState(0)
  const [skin, setSkin] = useState<Skin>(profile.skin ?? 'flow')
  const [skinDialog, setSkinDialog] = useState(false)
  const [items, setItems] = useState(savedNotes)
  const [kind, setKind] = useState<Kind>('note')
  const [filter, setFilter] = useState<Kind | 'all'>('all')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState(false)
  const [selected, setSelected] = useState<Item['id'] | null>(null)
  const [status, setStatus] = useState('')
  const [operationError, setOperationError] = useState('')
  const [capturing, setCapturing] = useState(false)
  const preferenceQueue = useRef<Promise<unknown>>(Promise.resolve())
  const [duration, setDuration] = useState(25)
  const [left, setLeft] = useState(25 * 60)
  const [deadline, setDeadline] = useState<number | null>(null)
  const [sessions, setSessions] = useState(0)
  const [focusMinutes, setFocusMinutes] = useState(0)
  const captureRef = useRef<HTMLInputElement>(null)
  const settingsButton = useRef<HTMLButtonElement>(null)
  const settingsTitle = useRef<HTMLHeadingElement>(null)
  const now = new Date()
  const date = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(now)
  const greeting = now.getHours() < 11 ? '早上好' : now.getHours() < 18 ? '下午好' : '晚上好'
  const pending = items.filter(item => !item.archived)
  const archived = items.filter(item => item.archived)
  const listed = (view === 'archive' ? archived : pending).filter(item => filter === 'all' || item.kind === filter)
  const match = items.filter(item => `${item.title} ${item.detail} ${kinds[item.kind].label}`.toLowerCase().includes(query.trim().toLowerCase()))
  const detail = items.find(item => item.id === selected)
  const packet = packets.find(item => item.id === packetId) ?? demoPackets.find(item => item.id === packetId)
  const displayName = profile.displayName || '用户'
  const unread = packets.filter(item => item.direction === 'in' && !item.read).length
  const theme = Object.fromEntries(tokenNames.map((name, i) => [`--${name}`, skins[skin].tokens[i]])) as CSSProperties
  const viewLabel = nav.find(entry => entry.id === view)?.label

  useEffect(() => {
    if (settingsOpen) settingsTitle.current?.focus()
  }, [settingsOpen])

  useEffect(() => {
    function keyboard(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSkinDialog(false)
        setCompose(false)
        setPacketId(null)
        setSelected(null)
        setQuery('')
        setSearch(true)
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [])

  useEffect(() => {
    if (deadline === null) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining === 0) {
        window.clearInterval(interval)
        setDeadline(null)
        setSessions(value => value + 1)
        setFocusMinutes(value => value + duration)
        setStatus('完成了一次专注。休息一下吧！')
      }
    }
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [deadline, duration])

  function navigate(next: View) {
    setSettingsOpen(false)
    setView(next)
    setFilter('all')
    if (next !== 'dot') setOutVersion(0)
  }

  function closeSettings() {
    setSettingsOpen(false)
    settingsButton.current?.focus()
  }

  async function sendPacket(packet: Omit<Packet, 'id'>) {
    const result = await createExchange(packet.kind, packet.agent, packet.title, packet.body)
    if ('error' in result) return result.error
    const saved = result.data
    setPackets(value => [saved, ...value])
    setCompose(false)
    setOutVersion(value => value + 1)
    setStatus('已保存到私人发件箱')
  }
  async function capture(event: FormEvent) {
    event.preventDefault()
    const title = draft.trim()
    if (!title || capturing) { captureRef.current?.focus(); return }
    setCapturing(true)
    setOperationError('')
    try {
      const result = await createNote(kind, title)
      if ('error' in result) { setOperationError(result.error); return }
      const saved = result.data
      setItems(value => [saved, ...value])
      setDraft(current => current.trim() === title ? '' : current)
      setFilter('all')
      setStatus(`已捕捉：${title}`)
      captureRef.current?.focus()
    } catch { setOperationError('未能保存，请重试。') }
    finally { setCapturing(false) }
  }
  async function toggleArchive(item: Item) {
    setOperationError('')
    try {
      const result = await archiveNote(item.id, !item.archived)
      if ('error' in result) { setOperationError(result.error); return }
      setItems(value => value.map(entry => entry.id === item.id ? { ...entry, archived: !item.archived } : entry))
      setStatus(item.archived ? `已移回收件箱：${item.title}` : `已归档：${item.title}`)
    } catch { setOperationError('未能保存，请重试。') }
  }
  function resetTimer(value = duration) {
    setDuration(value)
    setLeft(value * 60)
    setDeadline(null)
  }
  function toggleTimer() {
    if (deadline !== null) {
      setLeft(Math.max(1, Math.ceil((deadline - Date.now()) / 1000)))
      setDeadline(null)
    } else {
      const starting = left || duration * 60
      setLeft(starting)
      setDeadline(Date.now() + starting * 1000)
    }
  }

  function persistPreference(name: string, value: unknown, apply: () => void) {
    const task = preferenceQueue.current.then(async () => {
      setOperationError('')
      try {
        const result = await savePreference(name, value)
        if ('error' in result) { setOperationError(result.error); return false }
        apply()
        return true
      } catch { setOperationError('设置未能保存，请重试。'); return false }
    })
    preferenceQueue.current = task
    return task
  }
  function chooseSkin(next: Skin) {
    void persistPreference('skin', next, () => {
      setSkin(next)
      setStatus(`当前皮肤：${skins[next].name}`)
    })
  }

  const skinPicker = (layout: 'home' | 'compact' | 'settings' = 'home') => <div role="group" aria-label="选择皮肤" className={`grid grid-cols-2 gap-2.5 ${layout === 'home' ? 'sm:grid-cols-3 min-[1120px]:grid-cols-5' : layout === 'settings' ? 'min-[580px]:grid-cols-3' : ''}`}>
    {skinKeys.map(key => <button key={key} type="button" aria-pressed={skin === key} onClick={() => chooseSkin(key)} className={`flex min-h-[64px] min-w-0 items-center gap-2.5 rounded-xl border p-2 text-left transition-colors ${key === 'xline' ? `col-span-2 ${layout === 'home' ? 'min-[1120px]:col-span-1' : ''}` : ''} ${skin === key ? 'border-(--accent) bg-(--soft)' : 'border-(--line) bg-(--panel) hover:bg-(--sub)'}`}>
      <span aria-hidden="true" className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg min-[390px]:w-11" style={{ background: skins[key].sample }}><SkinArt skin={key} thumbnail /></span>
      <span className="min-w-0 flex-1"><span className="block text-sm leading-tight font-bold">{skins[key].name}</span><span className={`mt-1 block text-sm leading-tight ${muted}`}>{skins[key].motif}</span></span>
      {skin === key && <span aria-hidden="true" className="hidden size-2 shrink-0 rounded-full bg-(--accent) min-[460px]:block" />}
    </button>)}
  </div>

  const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] bg-(--action) px-4 text-sm font-semibold text-(--action-ink) transition-colors hover:bg-(--action-hover)'
  const captureCard = <section className={`${card} p-5 sm:px-6`} aria-labelledby="capture-title">
    <div className="mb-4 flex items-start gap-3"><span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-[11px] bg-(--soft) text-(--accent)"><Icon name="plus" /></span><div><h2 id="capture-title" className="font-bold">快速捕捉</h2><p className={`mt-0.5 text-sm ${muted}`}>先记下来，稍后再整理。</p></div></div>
    <form onSubmit={capture}>
      <div className="flex items-center gap-2 rounded-xl border border-(--line) bg-(--sub) p-1.5 pl-3.5 focus-within:border-(--accent) sm:pl-4">
        <input ref={captureRef} value={draft} onChange={event => setDraft(event.target.value)} aria-label="要捕捉的内容" maxLength={240} placeholder={kind === 'link' ? '粘贴一个链接…' : kind === 'check' ? '有什么事要做？' : '此刻，你想记下什么？'} className="min-h-11 min-w-0 flex-1 rounded-sm bg-transparent text-sm placeholder:text-(--muted) focus-visible:outline-(--accent)" />
        <button type="submit" disabled={capturing} className={`${primary} shrink-0`}><Icon name="plus" size={17} />{capturing ? '保存中' : '捕捉'}</button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1" aria-label="捕捉类型">
        {kindKeys.map(key => <button type="button" key={key} aria-pressed={kind === key} onClick={() => { setKind(key); captureRef.current?.focus() }} className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm ${kind === key ? 'bg-(--soft) font-semibold text-(--accent)' : `${muted} hover:bg-(--sub)`}`}><Icon name={kinds[key].icon} size={16} />{kinds[key].label}</button>)}
      </div>
    </form>
  </section>

  const inboxCard = <section className={`${card} min-w-0 p-5 sm:px-6`} aria-labelledby="inbox-title">
    <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2.5"><h2 id="inbox-title" className="font-bold">{view === 'archive' ? '已归档' : '待处理信息'}</h2><span className="rounded-md bg-(--soft) px-2 py-0.5 text-xs font-semibold text-(--accent)">{view === 'archive' ? archived.length : pending.length}</span></div>
      {view === 'home' && <button className="flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-(--accent) hover:bg-(--sub)" onClick={() => navigate('inbox')}>查看全部<Icon name="arrow" size={16} /></button>}
    </div>
    <div className="mt-1 flex flex-wrap gap-1 border-b border-(--line)" aria-label="信息类型筛选">
      {(['all', ...kindKeys] as const).map(key => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)} className={`min-h-11 border-b-2 px-3 text-sm ${filter === key ? 'border-(--accent) font-semibold text-(--accent)' : `border-transparent ${muted} hover:text-(--accent)`}`}>{key === 'all' ? '全部' : kinds[key].label}</button>)}
    </div>
    {listed.length ? <ul className="divide-y divide-(--line)">{(view === 'home' ? listed.slice(0, 3) : listed).map(item => <li key={item.id} className="flex min-w-0 items-center gap-1.5 py-1.5 sm:gap-2">
      <button onClick={() => setSelected(item.id)} className="flex min-h-[57px] min-w-0 flex-1 items-center gap-3 rounded-lg text-left hover:bg-(--sub)"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${kinds[item.kind].tint}`}><Icon name={item.kind} size={18} /></span><span className="min-w-0"><span className="block truncate text-sm font-semibold">{item.title}</span><span className={`mt-1 block truncate text-sm ${muted}`}>{item.detail || kinds[item.kind].label}</span></span></button>
      <span className={`hidden shrink-0 text-sm sm:inline ${muted}`}>{timeLabel(item.at)}</span>
      <button onClick={() => toggleArchive(item)} title={item.archived ? '移回收件箱' : '归档'} aria-label={`${item.archived ? '移回收件箱' : '归档'}：${item.title}`} className={`grid size-11 shrink-0 place-items-center rounded-lg hover:bg-(--soft) ${muted}`}><Icon name={item.archived ? 'reset' : 'archive'} size={18} /></button>
    </li>)}</ul> : <p className={`py-8 text-center text-sm ${muted}`}>这里还没有{filter === 'all' ? '信息' : kinds[filter].label}。</p>}
  </section>

  const focusCard = <section className="relative overflow-hidden rounded-(--radius) border border-(--line) bg-(--focus) px-5 py-5 text-(--focus-ink) sm:px-6" aria-labelledby="focus-title">
    <svg aria-hidden="true" viewBox="0 0 340 330" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full opacity-35" style={{ color: skins[skin].color }}>
      {Array.from({ length: 8 }, (_, i) => {
        if (skin === 'xline') return <path key={i} d={`M${202 + i * 11} -4l145 145M${344 - i * 10} -6 209 ${133 - i * 9}`} fill="none" stroke="currentColor" strokeWidth={i === 3 ? 1.5 : .68} />
        if (skin === 'tencent' || skin === 'douyin') return <rect key={i} x={258 - i * 8} y={15 - i * 7} width={76 + i * 19} height={46 + i * 15} rx={skin === 'tencent' ? 10 : 1} fill="none" stroke="currentColor" strokeWidth=".65" transform="rotate(-22 307 55)" />
        return <circle key={i} cx="312" cy="52" r={26 + 14 * i} fill="none" stroke="currentColor" strokeWidth={skin === 'apple' ? 1.2 : .65} />
      })}
    </svg>
    <div className="relative">
      <div className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-[10px] bg-current/10"><Icon name="target" size={18} /></span><h2 id="focus-title" className="font-bold">专注计时</h2></div>
      <div className="mt-4 text-center">
        <p className="text-sm text-(--focus-muted)">{deadline !== null ? '专注进行中' : left === 0 ? '本轮已完成' : '一次只做一件事'}</p>
        <div role="timer" aria-label="专注剩余时间" className="mt-0.5 font-display text-[clamp(3rem,6vw,3.8rem)] leading-tight font-medium tracking-[-0.065em] tabular-nums">{String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}</div>
        <div className="mx-auto mt-3 flex max-w-75 items-center gap-2">
          <button onClick={toggleTimer} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[11px] bg-(--focus-action) px-3 text-sm font-bold text-(--focus-action-ink) hover:underline focus-visible:outline-(--focus-ink)"><Icon name={deadline !== null ? 'pause' : 'play'} size={16} />{deadline !== null ? '暂停专注' : left > 0 && left < duration * 60 ? '继续专注' : '开始专注'}</button>
          <button onClick={() => resetTimer()} aria-label="重置计时" title="重置计时" className="grid size-11 shrink-0 place-items-center rounded-[11px] border border-current/50 hover:bg-current/10"><Icon name="reset" size={17} /></button>
        </div>
        {view === 'target' && <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="专注时长">
          {[15, 25, 45].map(value => <button key={value} aria-pressed={duration === value} onClick={() => resetTimer(value)} className={`min-h-11 rounded-lg px-3 text-sm ${duration === value ? 'bg-(--focus-action) text-(--focus-action-ink) focus-visible:outline-(--focus-ink)' : 'border border-current/50 hover:bg-current/10'}`}>{value} 分钟</button>)}
        </div>}
      </div>
    </div>
  </section>

  const overview = <section className={`${card} p-5 sm:px-6`} aria-labelledby="overview-title">
    <div className="flex items-center gap-2.5"><Icon name="spark" size={18} /><h2 id="overview-title" className="font-bold">今日节奏</h2></div>
    <div className="mt-4 grid grid-cols-2 divide-x divide-(--line) rounded-xl bg-(--sub) py-3">
      {[{ value: focusMinutes, label: '专注分钟' }, { value: sessions, label: '完成轮次' }].map(stat => <div key={stat.label} className="text-center"><p className="font-display text-2xl font-semibold text-(--accent) tabular-nums">{stat.value}</p><p className={`mt-0.5 text-sm ${muted}`}>{stat.label}</p></div>)}
    </div>
  </section>

  return <div data-skin={skin} style={theme} className="min-h-screen bg-(--canvas) text-(--ink) md:grid md:grid-cols-[218px_minmax(0,1fr)] xl:grid-cols-[246px_minmax(0,1fr)]">
    <aside className="flex min-w-0 flex-col border-b border-(--line) bg-(--chrome) px-3 pt-4 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 md:px-4 md:pt-7 xl:px-5" aria-label="侧栏">
      <button onClick={() => navigate('home')} className="mx-1 flex min-h-11 w-fit items-center gap-3 rounded-xl text-left md:mx-2" aria-label="心流，返回今日总览">
        <span className="grid size-10 place-items-center rounded-[12px] bg-(--action) text-(--action-ink)"><Icon name="flow" size={23} /></span><span><span className="block text-[19px] leading-tight font-bold">心流</span><span className={`block font-display text-xs font-semibold tracking-[.15em] ${muted}`}>FLOWSPACE</span></span>
      </button>
      <p className={`mt-11 hidden px-3 text-sm font-medium md:block ${muted}`}>工作空间</p>
      <nav aria-label="工作空间" className="mt-3 grid grid-cols-2 gap-1 pb-3 min-[430px]:grid-cols-3 md:grid-cols-1 md:gap-1.5">
        {nav.map(entry => {
          const count = entry.id === 'dot' ? unread : entry.id === 'inbox' ? pending.length : 0
          return <button key={entry.id} onClick={() => navigate(entry.id)} aria-current={!settingsOpen && view === entry.id ? 'page' : undefined} className={`flex min-h-11 min-w-0 items-center gap-2 rounded-[10px] px-2 text-left text-sm whitespace-nowrap md:gap-3 md:px-3 ${!settingsOpen && view === entry.id ? 'bg-(--soft) font-bold text-(--accent)' : `${muted} font-medium hover:bg-(--sub)`}`}>{entry.id === 'dot' ? <WorkspaceMark variant={workspaceIcon} /> : <Icon name={entry.icon} size={18} />}<span>{entry.label}</span>{count > 0 && <span className="ml-auto hidden rounded-md bg-(--soft) px-1.5 py-0.5 font-display text-xs text-(--accent) md:inline">{count}</span>}</button>
        })}
      </nav>
      <div className="mt-auto hidden border-t border-(--line) py-5 md:flex md:items-center md:gap-3"><span className="ml-1 grid size-9 shrink-0 place-items-center rounded-full bg-(--soft) text-sm font-bold text-(--accent)">{displayName[0]}</span><div className="min-w-0"><p className="truncate text-sm font-bold">{displayName}</p><p className={`mt-0.5 text-sm ${muted}`}>个人空间</p></div></div>
    </aside>
    <div className="min-w-0" style={backgrounds[background].style}>
      <header className="border-b border-(--line) bg-(--chrome)">
        <div className="mx-auto flex min-h-[70px] max-w-[1450px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-9 xl:px-10">
          <div className={`flex min-w-0 items-center gap-2 text-sm ${muted}`}><span className="hidden lg:inline">工作空间</span><span className="hidden lg:inline"><Icon name="chevron" size={14} /></span><span className="font-semibold text-(--ink)">{settingsOpen ? '设置' : viewLabel}</span></div>
          <div className="flex shrink-0 items-center gap-2">
            <button onClick={() => { setQuery(''); setSearch(true) }} aria-label="搜索信息" className={`flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-(--line) bg-(--panel) px-2 text-sm hover:bg-(--sub) sm:justify-start sm:px-3 lg:w-48 ${muted}`}><Icon name="search" size={17} /><span className="hidden sm:inline">搜索信息</span><kbd className="ml-auto hidden rounded-md bg-(--sub) px-1.5 py-0.5 font-display text-xs lg:inline">⌘ / Ctrl K</kbd></button>
            <button onClick={() => setSkinDialog(true)} aria-haspopup="dialog" className="flex min-h-11 items-center gap-2 rounded-xl border border-(--line) bg-(--soft) px-3 text-sm font-semibold text-(--accent) hover:bg-(--panel)"><Icon name="palette" size={17} />皮肤</button>
            <button ref={settingsButton} type="button" onClick={() => settingsOpen ? settingsTitle.current?.focus() : setSettingsOpen(true)} aria-label="设置" aria-current={settingsOpen ? 'page' : undefined} title="设置" className={`grid size-11 place-items-center rounded-xl border border-(--line) ${settingsOpen ? 'bg-(--soft) text-(--accent)' : 'bg-(--panel) text-(--muted) hover:bg-(--soft)'}`}><Icon name="settings" size={19} /></button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1450px] px-4 pt-6 pb-8 sm:px-7 lg:px-9 lg:pt-8 xl:px-10">
        {operationError && <p role="alert" className="mb-4 rounded-lg border border-(--line) bg-(--soft) p-3 text-sm text-(--ink)">{operationError}</p>}
        {settingsOpen && <div className="mx-auto max-w-[760px]">
          <button type="button" onClick={closeSettings} className="mb-4 -ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-(--muted) hover:bg-(--soft) hover:text-(--accent)"><span className="rotate-180"><Icon name="arrow" size={17} /></span>返回{viewLabel}</button>
          <div className="mb-7 flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-(--soft) text-(--accent)"><Icon name="settings" size={24} /></span>
            <div><h1 ref={settingsTitle} tabIndex={-1} className="text-3xl leading-tight font-bold tracking-tight">设置</h1><p className={`mt-1.5 text-sm leading-6 ${muted}`}>调整工作台外观，配置拓展模块。</p></div>
          </div>
          <div className="grid gap-4">
            <section className={`${card} flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6`} aria-labelledby="settings-account">
              <div><h2 id="settings-account" className="font-bold">当前账号</h2><p className={`mt-1 text-sm ${muted}`}>{displayName} · 私人空间</p></div>
              <form action={signOut}><button type="submit" className={quietButton}>退出登录</button></form>
            </section>
            <section className={`${card} p-4 sm:p-6`} aria-labelledby="settings-appearance">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <div><h2 id="settings-appearance" className="flex items-center gap-2 font-bold"><Icon name="palette" size={18} />外观</h2><p className={`mt-1.5 text-sm ${muted}`}>当前皮肤：{skins[skin].name} · 切换后即时应用</p></div>
                {skin !== 'flow' && <button type="button" onClick={event => { event.currentTarget.closest('section')?.querySelector<HTMLButtonElement>('button[aria-pressed]')?.focus(); chooseSkin('flow') }} className="min-h-11 rounded-lg px-2 text-sm font-semibold text-(--accent) hover:bg-(--soft)">恢复默认外观</button>}
              </div>
              {skinPicker('settings')}
            </section>
            <ExtensionSettings mailEnabled={mailEnabled} setMailEnabled={value => void persistPreference('mailEnabled', value, () => setMailEnabled(value))} figma={figmaLink} setFigma={value => persistPreference('figmaLink', value, () => setFigmaLink(value))} background={background} setBackground={value => void persistPreference('background', value, () => setBackground(value))} workspaceIcon={workspaceIcon} setWorkspaceIcon={value => void persistPreference('workspaceIcon', value, () => setWorkspaceIcon(value))} />
            <section className={`${card} flex items-start gap-3 p-4 sm:p-6`} aria-labelledby="settings-preview">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-(--soft) text-(--accent)"><Icon name="info" size={18} /></span>
              <div className="min-w-0"><h2 id="settings-preview" className="font-bold">数据与连接</h2><p className={`mt-1.5 text-sm leading-6 ${muted}`}>笔记、交换记录和偏好设置仅保存到当前账号。专注计时和统计仅在本次打开时保留。DOT-BOT 尚未连接真实智能体或设备。</p></div>
            </section>
          </div>
        </div>}
        <div hidden={settingsOpen}>
        {view === 'dot' ? <DotBot key={outVersion} packets={packets} onCompose={() => setCompose(true)} onOpen={setPacketId} outVersion={outVersion} /> : view === 'home' ? <>
          <section className="relative isolate flex min-h-[210px] items-center overflow-hidden rounded-(--radius) border border-(--line) bg-[linear-gradient(105deg,var(--hero-start)_6%,var(--hero-end)_100%)] px-6 py-7 sm:px-9 lg:min-h-[224px]">
            <SkinArt skin={skin} />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--hero-start)_8%,var(--hero-start)_37%,transparent_95%)] md:bg-[linear-gradient(90deg,var(--hero-start)_8%,var(--hero-start)_34%,transparent_69%)]" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-current/25 bg-(--hero-start) px-3 py-1 text-sm font-medium text-(--hero-muted)"><Icon name="calendar" size={15} />{date}</div>
              <h1 className="mt-4 text-[clamp(2rem,4.3vw,2.8rem)] leading-tight font-bold tracking-[-0.055em] text-(--hero-ink)">{greeting}，{displayName}<span className="ml-2 inline-flex align-middle"><Icon name="spark" size={23} /></span></h1>
              <p className="mt-3 max-w-[26ch] text-sm leading-7 text-(--hero-muted) sm:max-w-none sm:text-[15px]">清空脑海里的杂音，把注意力留给重要的事。</p>
            </div>
          </section>
          <section aria-labelledby="skin-title" className="mt-5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5"><h2 id="skin-title" className="flex items-center gap-2 text-sm font-bold"><Icon name="palette" size={17} />界面皮肤</h2><p className={`text-sm ${muted}`}>当前：{skins[skin].name}</p></div>
            {skinPicker()}
          </section>
          <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,.48fr)] min-[1200px]:grid-cols-[minmax(0,1fr)_minmax(300px,.48fr)]">
            <div className="grid min-w-0 content-start gap-5">{captureCard}{inboxCard}</div>
            <div className="grid min-w-0 content-start gap-5">{focusCard}{overview}</div>
          </div>
        </> : <>
          <h1 className="mb-5 text-3xl font-bold tracking-tight">{nav.find(entry => entry.id === view)?.label}</h1>
          {view === 'target' ? <div className="grid items-start gap-5 lg:grid-cols-2">{focusCard}{overview}</div> : <div className="grid gap-5">{view === 'inbox' && captureCard}{inboxCard}</div>}
        </>}
        <footer className={`mt-6 text-sm ${muted}`}><span className="mr-2 inline-block size-1.5 rounded-full bg-(--accent) align-middle" />{view === 'dot' ? '交换记录仅对当前账号可见，不会发给真实智能体或设备。' : '笔记与偏好设置已与当前账号关联。'}</footer>
        </div>
      </main>
    </div>
    <div role="status" className="sr-only">{status}</div>
    {compose && <Dialog title="新建信息交换" onClose={() => setCompose(false)}><DotBotComposer onSend={sendPacket} /></Dialog>}
    {packet && <Dialog title={packet.title} onClose={() => setPacketId(null)}><DotBotDetail packet={packet} onRead={() => {
      setPackets(value => value.map(entry => entry.id === packet.id ? { ...entry, read: true } : entry))
      setStatus(`已读：${packet.title}`)
    }} /></Dialog>}
    {skinDialog && <Dialog title="选择界面皮肤" onClose={() => setSkinDialog(false)}>
      <p className={`mb-4 text-sm ${muted}`}>即时应用到整个工作台，不影响当前内容和专注计时。</p>
      {skinPicker('compact')}
    </Dialog>}
    {search && <Dialog title="搜索信息" onClose={() => setSearch(false)}>
      <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="输入关键词…" aria-label="搜索关键词" className="min-h-11 w-full rounded-xl border border-(--line) bg-(--sub) px-3 text-sm placeholder:text-(--muted)" />
      <ul className="mt-3 max-h-[42vh] overflow-auto">{match.map(item => <li key={item.id}><button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm hover:bg-(--sub)" onClick={() => { setSearch(false); setSelected(item.id) }}><Icon name={item.kind} size={17} /><span className="min-w-0 flex-1 break-words">{item.title}</span>{item.archived && <span className={`shrink-0 ${muted}`}>已归档</span>}</button></li>)}</ul>
      {!match.length && <p className={`mt-3 text-sm ${muted}`}>没有找到匹配的信息。</p>}
    </Dialog>}
    {!search && detail && <Dialog title={detail.title} onClose={() => setSelected(null)}>
      <p className={`mb-4 text-sm ${muted}`}>{kinds[detail.kind].label} · {timeLabel(detail.at)}{detail.archived ? ' · 已归档' : ''}</p>
      {detail.detail && <p className="mb-5 text-sm leading-7">{detail.detail}</p>}
      {detail.kind === 'link' && /^https?:\/\/\S+$/i.test(detail.title) && <a className="mb-3 mr-3 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-(--accent) underline" href={detail.title} target="_blank" rel="noreferrer">打开链接</a>}
      <button className={primary} onClick={() => { toggleArchive(detail); setSelected(null) }}><Icon name={detail.archived ? 'reset' : 'archive'} size={17} />{detail.archived ? '移回收件箱' : '归档'}</button>
    </Dialog>}
  </div>
}

export default App
