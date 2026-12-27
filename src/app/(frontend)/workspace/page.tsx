import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { appAuth } from '@/lib/app-auth'
import Workspace from '@/Workspace'

export const metadata = { title: '我的工作台 · 心流' }

export default async function WorkspacePage() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/')
  const payload = await getPayload({ config })
  const options = { user, overrideAccess: false, depth: 0, pagination: false, sort: '-createdAt', where: { owner: { equals: user.id } } } as const
  const [notes, exchanges] = await Promise.all([
    payload.find({ collection: 'workspace-notes', ...options }),
    payload.find({ collection: 'dot-exchanges', ...options }),
  ])
  return <Workspace key={user.id}
    profile={{ displayName: user.displayName ?? '用户', skin: user.skin, background: user.background, workspaceIcon: user.workspaceIcon, mailEnabled: user.mailEnabled, figmaLink: user.figmaLink }}
    savedNotes={notes.docs.map(note => ({ id: note.id, kind: note.kind, title: note.title, detail: '', at: Date.parse(note.createdAt), archived: !!note.archived }))}
    savedPackets={exchanges.docs.map(packet => ({ id: packet.id, kind: packet.kind, title: packet.title, body: packet.body ?? '', agent: packet.agent, direction: 'out' }))}
  />
}
