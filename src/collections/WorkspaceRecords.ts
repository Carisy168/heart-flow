import type { Access, CollectionBeforeValidateHook, CollectionConfig, Field } from 'payload'
import { noteKinds, packetAgents, packetKinds } from '@/lib/workspace-model'

const ownsRecord: Access = ({ req }) => req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false
const createRecord: Access = ({ req }) => req.user?.collection === 'users' && req.context?.flowspaceWrite === true
const updateRecord: Access = (args) => args.req.context?.flowspaceWrite === true ? ownsRecord(args) : false
const assignOwner: CollectionBeforeValidateHook = ({ req, operation, data }) =>
  operation === 'create' && req.user?.collection === 'users' ? { ...data, owner: req.user.id } : data
const owner = (): Field => ({
  name: 'owner', type: 'relationship', relationTo: 'users', required: true, index: true, maxDepth: 0,
  access: { create: ({ req }) => req.context?.flowspaceWrite === true, update: () => false },
})
const access = { create: createRecord, read: ownsRecord, update: updateRecord, delete: () => false }

export const WorkspaceNotes: CollectionConfig = {
  slug: 'workspace-notes',
  admin: { hidden: true },
  access,
  hooks: { beforeValidate: [assignOwner] },
  fields: [
    owner(),
    { name: 'kind', type: 'select', required: true, options: [...noteKinds] },
    { name: 'title', type: 'text', required: true, maxLength: 240 },
    { name: 'archived', type: 'checkbox', defaultValue: false },
  ],
}

export const DotExchanges: CollectionConfig = {
  slug: 'dot-exchanges',
  admin: { hidden: true },
  access,
  hooks: { beforeValidate: [assignOwner] },
  fields: [
    owner(),
    { name: 'kind', type: 'select', required: true, options: [...packetKinds] },
    { name: 'agent', type: 'select', required: true, options: [...packetAgents] },
    { name: 'title', type: 'text', required: true, maxLength: 72 },
    { name: 'body', type: 'textarea', maxLength: 400 },
  ],
}
