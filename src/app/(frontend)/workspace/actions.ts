'use server'

import { getPayload } from 'payload'
import config from '@payload-config'
import { appAuth } from '@/lib/app-auth'
import { noteKinds, packetAgents, packetKinds, preferenceOptions, validateFigma } from '@/lib/workspace-model'
import type { User, WorkspaceNote, DotExchange } from '@/payload-types'

const denied = { error: '登录状态已过期，请重新登录。' } as const
const failed = { error: '未能保存，请重试。' } as const

export async function createNote(kind: WorkspaceNote['kind'], title: string) {
  if (!noteKinds.includes(kind) || typeof title !== 'string' || !title.trim() || title.length > 240) return failed
  const user = await appAuth.currentUser()
  if (!user) return denied
  try {
    const payload = await getPayload({ config })
    const note = await payload.create({
      collection: 'workspace-notes', overrideAccess: false, user, context: { flowspaceWrite: true },
      data: { owner: user.id, kind, title: title.trim() },
    })
    return { data: { id: note.id, kind: note.kind, title: note.title, detail: '', at: Date.parse(note.createdAt), archived: !!note.archived } } as const
  } catch { return failed }
}

export async function archiveNote(id: WorkspaceNote['id'], archived: boolean) {
  if (typeof id !== 'string' || !id || typeof archived !== 'boolean') return failed
  const user = await appAuth.currentUser()
  if (!user) return denied
  try {
    const payload = await getPayload({ config })
    await payload.update({
      collection: 'workspace-notes', id, overrideAccess: false, user, context: { flowspaceWrite: true },
      data: { archived },
    })
    return { ok: true } as const
  } catch { return failed }
}

export async function createExchange(kind: DotExchange['kind'], agent: DotExchange['agent'], title: string, body: string) {
  if (!packetKinds.includes(kind) || !packetAgents.includes(agent) || typeof title !== 'string' || !title.trim() || title.length > 72 || typeof body !== 'string' || body.length > 400) return failed
  const user = await appAuth.currentUser()
  if (!user) return denied
  try {
    const payload = await getPayload({ config })
    const packet = await payload.create({
      collection: 'dot-exchanges', overrideAccess: false, user, context: { flowspaceWrite: true },
      data: { owner: user.id, kind, agent, title: title.trim(), body: body.trim() },
    })
    return { data: { id: packet.id, kind: packet.kind, agent: packet.agent, title: packet.title, body: packet.body ?? '', direction: 'out' } } as const
  } catch { return failed }
}

export async function savePreference(name: string, value: unknown) {
  let data: Partial<Pick<User, 'skin' | 'background' | 'workspaceIcon' | 'mailEnabled' | 'figmaLink'>>
  if (name === 'skin' && preferenceOptions.skin.some(option => option === value)) data = { skin: value as User['skin'] }
  else if (name === 'background' && preferenceOptions.background.some(option => option === value)) data = { background: value as User['background'] }
  else if (name === 'workspaceIcon' && preferenceOptions.workspaceIcon.some(option => option === value)) data = { workspaceIcon: value as User['workspaceIcon'] }
  else if (name === 'mailEnabled' && typeof value === 'boolean') data = { mailEnabled: value }
  else if (name === 'figmaLink' && typeof value === 'string' && validateFigma(value)) data = { figmaLink: value }
  else return failed
  const user = await appAuth.currentUser()
  if (!user) return denied
  try {
    const payload = await getPayload({ config })
    await payload.update({ collection: 'users', id: user.id, user, overrideAccess: false, context: { flowspacePreferences: true }, data })
    return { ok: true } as const
  } catch { return failed }
}
