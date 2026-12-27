import { useState } from 'react'
import Image from 'next/image'
import type { FormEvent } from 'react'
import type { DotExchange } from '@/payload-types'

const types = {
  music: { label: '此刻在听', filter: '音乐', code: 'MUSIC', mark: '♫', accent: '#9b2645', tint: '#fce8ee', images: ['c92fd50cd0ca22cc.png'] },
  place: { label: '位置分享', filter: '位置', code: 'LOCATION', mark: '⌖', accent: '#174f9f', tint: '#e8f2ff', images: ['d372838ed196edf9.svg'] },
  radio: { label: '深夜电台', filter: '电台', code: 'RADIO', mark: '≋', accent: '#424392', tint: '#eeecfb', images: ['682af81276d5ea5e.png'] },
  walk: { label: '带着音乐出发', filter: '漫步', code: 'CITY WALK', mark: '↗', accent: '#176353', tint: '#e3f4ee', images: ['d372838ed196edf9.svg', '546314a6faff97d4.svg', 'c92fd50cd0ca22cc.png'] },
  album: { label: '共享相册', filter: '相册', code: 'PHOTOS', mark: '✿', accent: '#8b4715', tint: '#fdf0e2', images: ['67f01bbf726460e8.png', 'df41e3dd418454a3.png', 'c92fd50cd0ca22cc.png'] },
  key: { label: '电子车钥匙', filter: '车钥匙', code: 'WALLET', mark: '◇', accent: '#4b5564', tint: '#edf0f4', images: ['26518bab5931ef8a.png'] },
} as const
type Kind = keyof typeof types
const kinds = Object.keys(types) as Kind[]
const agents = ['音乐助手', '出行助手', '相册助手', '车辆助手'] as const
type Agent = typeof agents[number]
export type Packet = { id: DotExchange['id']; kind: Kind; title: string; body: string; agent: Agent; direction: 'in' | 'out'; read?: boolean; example?: boolean }

export const demoPackets: Packet[] = [
  { id: 'demo-music', kind: 'music', title: 'Slow Sunday', body: 'Coastline Club · 日落之前', agent: '音乐助手', direction: 'in', example: true },
  { id: 'demo-place', kind: 'place', title: '在武康路，等你。', body: '上海市徐汇区 · 淮海中路 1850 号\n示例地点：武康大楼 · 步行 8 分钟', agent: '出行助手', direction: 'in', example: true },
  { id: 'demo-radio', kind: 'radio', title: 'Midnight Blue', body: 'Luna Waves\nVOL. 024', agent: '音乐助手', direction: 'in', example: true },
  { id: 'demo-walk', kind: 'walk', title: '让喜欢的歌，陪你走一段。', body: '武康路 → 安福路\n约 900 米 · 12 分钟 · Slow Sunday', agent: '出行助手', direction: 'in', example: true },
  { id: 'demo-album', kind: 'album', title: '海边的周末', body: '2026.10.24 – 10.25 · 东山岛\n3 人共享 · 24 张照片（本预览仅含 3 张）', agent: '相册助手', direction: 'in', example: true },
  { id: 'demo-key', kind: 'key', title: 'AURORA S', body: '已锁定 · 剩余续航 328 km · 电池电量 82%\n仅供查看的车辆状态示例，不含钥匙凭据。', agent: '车辆助手', direction: 'in', example: true },
]

const dotButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#244fbd] px-4 text-sm font-semibold text-white hover:bg-[#173d9b] focus-visible:outline-[#244fbd]'
const field = 'w-full rounded-lg border border-(--line) bg-(--sub) px-3 py-2 text-sm placeholder:text-(--muted)'
const groups = [{ id: 'all', name: '全部消息' }, { id: 'in', name: '收件' }, { id: 'out', name: '发件' }, { id: 'demo', name: '卡片示例' }] as const
const assetPath = '/assets/dotbot/'

function MediaImage({ file, label, className }: { file: string; label: string; className: string }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span className={`grid place-items-center bg-[#e9eef6] px-2 text-center text-sm text-[#43516b] ${className}`}>预览不可用</span>
    : <Image width={560} height={320} className={className} src={`${assetPath}${file}`} alt={label} onError={() => setFailed(true)} />
}

function PacketMedia({ packet, detailed = false }: { packet: Packet; detailed?: boolean }) {
  const type = types[packet.kind]
  if (!packet.example) return null
  if (packet.kind === 'walk' || packet.kind === 'place') return <div className={`relative overflow-hidden bg-[#ecede7] ${detailed ? 'h-48' : 'h-28'}`}>
    <MediaImage file={type.images[0]} label={packet.kind === 'place' ? '武康大楼附近的街区示意图' : '武康路到安福路的步行路线示意图'} className="size-full object-cover object-center" />
    {packet.kind === 'walk'
      ? <Image width={356} height={310} alt="" className="pointer-events-none absolute inset-0 size-full object-cover object-center" src={`${assetPath}${types.walk.images[1]}`} />
      : <span aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-[#244fbd] text-xl text-white ring-8 ring-[#244fbd]/20">⌖</span>}
    {detailed && packet.kind === 'walk' && <MediaImage file={types.walk.images[2]} label="Slow Sunday 封面" className="absolute right-3 bottom-3 size-11 rounded-md object-cover" />}
  </div>
  if (detailed && packet.kind === 'album') return <div className="grid grid-cols-2 gap-2">
    {types.album.images.map((file, index) => <MediaImage key={file} file={file} label={['东山岛海滩', '海边街巷', '日落松树'][index]} className={`w-full rounded-lg object-cover ${index === 0 ? 'col-span-2 h-40' : 'h-24'}`} />)}
  </div>
  const labels = { music: '日落下的海岸与松树', radio: '月光下的海面', album: '东山岛海滩', key: '银色示例车辆' }
  return <MediaImage file={type.images[0]} label={labels[packet.kind]} className={`w-full object-cover ${detailed ? 'h-48 rounded-lg' : 'h-28'}`} />
}

export function SkydiveIcon({ size = 24 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" className="shrink-0">
    <rect width="32" height="32" rx="9" fill="#2146b5" />
    <path d="M5.5 14.4c2-5.5 8.8-9 15.2-8.1 3.2.4 5.3 1.8 6.5 4l-6.6 3.6-3.5-1-3.5 3-8.1-1.5Z" fill="white" />
    <path d="m9.7 16.6 6.5 3.1 7.7-6" fill="none" stroke="#c8dbff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="15.1" cy="23.2" r="2.6" fill="white" />
  </svg>
}

function DotArtwork() {
  const nodes = [[199, 42], [335, 36], [377, 116], [259, 145], [459, 65], [497, 140]]
  return <svg aria-hidden="true" viewBox="0 0 560 187" className="pointer-events-none absolute inset-y-0 right-0 h-full w-[75%] opacity-30 lg:w-[55%] lg:opacity-100" preserveAspectRatio="xMaxYMid slice">
    <g fill="#839be9">{Array.from({ length: 156 }, (_, i) => <circle key={i} cx={169 + i % 26 * 15} cy={16 + Math.floor(i / 26) * 30} r={i % 9 === 0 ? 1.7 : .9} opacity={.28 + (i % 7) * .055} />)}</g>
    <g fill="none" stroke="#6f90df" strokeWidth="1.2"><path d="M199 42 335 36 377 116 259 145 199 42 377 116 459 65 335 36M459 65 497 140 377 116" /><circle cx="377" cy="116" r="26" strokeDasharray="3 5" /><circle cx="377" cy="116" r="39" opacity=".58" /></g>
    {nodes.map(([x, y], index) => <g key={x}><circle cx={x} cy={y} r={index === 2 ? 15 : 8} fill="#dbe7ff" stroke="#b8ccf6" /><circle cx={x} cy={y} r={index === 2 ? 7 : 3.7} fill={index % 2 === 0 ? '#294eb3' : '#6684d1'} /></g>)}
  </svg>
}

export function DotBotComposer({ onSend }: { onSend: (packet: Omit<Packet, 'id'>) => Promise<string | undefined> }) {
  const [kind, setKind] = useState<Kind>('music')
  const [agent, setAgent] = useState<Agent>(agents[0])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim() || sending) return
    setSending(true)
    setError('')
    try { setError(await onSend({ kind, agent, title: title.trim(), body: body.trim(), direction: 'out' }) ?? '') }
    catch { setError('未能保存，请重试。') }
    finally { setSending(false) }
  }
  return <form onSubmit={submit} className="grid gap-3">
    <p className="text-sm leading-6 text-(--muted)">仅保存至你的私人发件箱，不会发送给真实智能体。请勿填写车钥匙凭据等敏感信息。</p>
    <div className="grid gap-3 min-[460px]:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-semibold">信息类型<select value={kind} onChange={event => setKind(event.target.value as Kind)} className={`${field} min-h-11`}>{kinds.map(key => <option key={key} value={key}>{types[key].filter}</option>)}</select></label>
      <label className="grid gap-1.5 text-sm font-semibold">接收方<select value={agent} onChange={event => setAgent(event.target.value as Agent)} className={`${field} min-h-11`}>{agents.map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    <label className="grid gap-1.5 text-sm font-semibold">标题<input required pattern={'.*\\S.*'} title="请输入至少一个非空白字符" maxLength={72} value={title} onChange={event => setTitle(event.target.value)} className={`${field} min-h-11`} placeholder="给这条信息一个简短标题" /></label>
    <label className="grid gap-1.5 text-sm font-semibold">补充说明<textarea rows={3} maxLength={400} value={body} onChange={event => setBody(event.target.value)} className={field} placeholder="记录必要的上下文（选填）" /></label>
    {error && <p role="alert" className="text-sm text-(--ink)">{error}</p>}
    <button type="submit" disabled={sending} className={`${dotButton} mt-1 justify-self-end disabled:cursor-wait`}>{sending ? '正在保存…' : '保存到私人发件箱'} <span aria-hidden="true">↗</span></button>
  </form>
}

export function DotBotDetail({ packet, onRead }: { packet: Packet; onRead: () => void }) {
  const [copy, setCopy] = useState('')
  async function copyPacket() {
    try {
      await navigator.clipboard.writeText(`${types[packet.kind].label} · ${packet.title}\n${packet.body}`.trim())
      setCopy('已复制到剪贴板')
    } catch {
      setCopy('无法访问剪贴板，可手动选中文本复制。')
    }
  }
  return <div className="grid gap-4">
    <p className="text-sm text-(--muted)">{types[packet.kind].label} · {packet.direction === 'in' ? '来自' : '发给'}{packet.agent}{packet.example ? ' · 示例信息' : ' · 本地记录'}</p>
    <div className="overflow-hidden rounded-lg"><PacketMedia packet={packet} detailed /></div>
    {packet.body && <p className="text-sm leading-7 break-words whitespace-pre-wrap">{packet.body}</p>}
    <div className="flex flex-wrap gap-2">
      {packet.direction === 'in' && !packet.read && !packet.example && <button type="button" className={dotButton} onClick={onRead}>标为已读</button>}
      <button type="button" className="min-h-11 rounded-xl border border-(--line) px-4 text-sm font-semibold hover:bg-(--soft)" onClick={copyPacket}>复制摘要</button>
    </div>
    {copy && <p role="status" className="text-sm text-(--muted)">{copy}</p>}
  </div>
}

export default function DotBot({ packets, onCompose, onOpen, outVersion }: { packets: Packet[]; onCompose: () => void; onOpen: (id: Packet['id']) => void; outVersion: number }) {
  const [group, setGroup] = useState<typeof groups[number]['id']>(outVersion ? 'out' : 'all')
  const [filter, setFilter] = useState<Kind | 'all'>('all')
  const visible = (group === 'demo' ? demoPackets : packets).filter(packet => (group === 'demo' || group === 'all' || packet.direction === group) && (filter === 'all' || packet.kind === filter))
  const unread = packets.filter(packet => packet.direction === 'in' && !packet.read).length

  return <>
    <section className="relative isolate overflow-hidden rounded-[22px] border border-[#d7e3fb] bg-[linear-gradient(110deg,#f5f8ff,#e8efff)] px-5 py-6 text-[#14264b] sm:px-7 sm:py-7">
      <DotArtwork />
      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#c0d1f2] bg-white py-1 pr-3 pl-1 text-xs font-bold tracking-[.13em] text-[#294d9d]"><SkydiveIcon size={25} />DOT-BOT</span>
        <h1 className="mt-3 text-[clamp(1.75rem,4vw,2.65rem)] leading-tight font-bold tracking-tight">智能体信息交换</h1>
        <p className="mt-2 max-w-[30ch] text-sm leading-6 text-[#415579] sm:max-w-none">一条消息，一张卡片。只交换当下需要的信息。</p>
        <button type="button" onClick={onCompose} className={`${dotButton} mt-4`}><span aria-hidden="true" className="text-lg leading-none">+</span>新建交换</button>
      </div>
    </section>
    <section className="mt-6" aria-labelledby="dot-feed">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex flex-wrap items-center gap-2"><h2 id="dot-feed" className="text-lg font-bold">交换记录</h2><span className="rounded-full bg-(--soft) px-2.5 py-1 text-xs font-bold text-(--accent)">{unread} 条未读</span></div><span className="text-sm text-(--muted)">{group === 'demo' ? '公开设计示例' : '私人空间'}</span></div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-(--line)" role="group" aria-label="消息方向">
        <div className="flex flex-wrap gap-1">{groups.map(entry => <button key={entry.id} type="button" aria-pressed={entry.id === group} onClick={() => { setGroup(entry.id); setFilter('all') }} className={`min-h-11 border-b-2 px-3 text-sm ${entry.id === group ? 'border-(--accent) font-bold text-(--accent)' : 'border-transparent text-(--muted) hover:text-(--ink)'}`}>{entry.name}</button>)}</div>
        <label className="flex items-center gap-2 text-sm text-(--muted)">类型<select value={filter} onChange={event => setFilter(event.target.value as Kind | 'all')} className="min-h-11 rounded-lg bg-(--panel) px-2 text-sm text-(--ink)"><option value="all">全部类型</option>{kinds.map(key => <option key={key} value={key}>{types[key].filter}</option>)}</select></label>
      </div>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 min-[1080px]:grid-cols-3">
        {visible.map(packet => {
          const type = types[packet.kind]
          return <li key={packet.id} className="min-w-0">
            <button type="button" onClick={() => onOpen(packet.id)} className="group flex h-full w-full flex-col overflow-hidden rounded-[19px] border border-(--line) bg-(--panel) text-left transition-shadow hover:shadow-md">
              <span className="flex w-full items-center justify-between gap-2 px-4 py-2.5"><span className="flex min-w-0 items-center gap-2 text-sm font-semibold"><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg text-base" style={{ color: type.accent, background: type.tint }}>{type.mark}</span>{type.label}</span><span className="font-['Inter:Medium'] text-xs font-medium tracking-wide text-(--muted)">{type.code}</span></span>
              {packet.example && <span className="block w-full px-3"><span className="block overflow-hidden rounded-lg"><PacketMedia packet={packet} /></span></span>}
              <span className="flex w-full flex-1 flex-col px-4 pt-3 pb-3"><span className={`line-clamp-2 text-lg font-bold break-words ${['music', 'radio', 'key'].includes(packet.kind) ? "font-['Inter:Bold']" : "font-['Noto_Sans_SC:Bold']"}`}>{packet.title}</span><span className="mt-1 line-clamp-1 text-sm break-words text-(--muted)">{packet.body.split('\n')[0] || '无补充说明'}</span>
                <span className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-3 text-sm text-(--muted)"><span>{packet.example ? '示例 · ' : packet.direction === 'in' ? '来自' : '拟发给'}{packet.agent}</span><span className="flex items-center gap-1.5 font-semibold text-(--accent)">{packet.example ? '预览' : packet.direction === 'out' ? '已记录' : packet.read ? '已读' : <><span className="size-1.5 rounded-full bg-(--accent)" />未读</>}<span aria-hidden="true">›</span></span></span>
              </span>
            </button>
          </li>
        })}
      </ul>
      {!visible.length && <p className="rounded-xl border border-dashed border-(--line) py-8 text-center text-sm text-(--muted)">暂无符合条件的交换记录。</p>}
    </section>
  </>
}
