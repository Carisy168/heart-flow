import type { Access, CollectionConfig } from 'payload'
import { preferenceOptions, validateFigma } from '@/lib/workspace-model'

const ownProfile: Access = ({ req }) => req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false

export const Users: CollectionConfig = {
  slug: 'users',
  endpoints: false,
  graphQL: false,
  admin: { hidden: true, useAsTitle: 'displayName' },
  auth: {
    loginWithUsername: { allowEmailLogin: false, requireEmail: false, requireUsername: true },
    removeTokenFromResponses: true,
    tokenExpiration: 60 * 60 * 12,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    useSessions: true,
  },
  access: {
    admin: () => false,
    create: ({ req }) => req.context?.flowspaceSignup === true,
    read: ownProfile,
    update: (args) => args.req.context?.flowspacePreferences === true ? ownProfile(args) : false,
    delete: () => false,
  },
  hooks: {
    beforeValidate: [({ data, operation }) => {
      if (operation === 'create' && data && (typeof data.username !== 'string' || !/^[1-9]\d{7,14}$/.test(data.username))) {
        throw new Error('Invalid phone username')
      }
      return data
    }],
  },
  fields: [
    { name: 'displayName', type: 'text', maxLength: 32 },
    { name: 'skin', type: 'select', options: [...preferenceOptions.skin], defaultValue: 'flow' },
    { name: 'background', type: 'select', options: [...preferenceOptions.background], defaultValue: 'plain' },
    { name: 'workspaceIcon', type: 'select', options: [...preferenceOptions.workspaceIcon], defaultValue: 'skydive' },
    { name: 'mailEnabled', type: 'checkbox', defaultValue: false },
    { name: 'figmaLink', type: 'text', maxLength: 2048, validate: (value: string | null | undefined) => !value || validateFigma(value) || 'Invalid Figma link' },
  ],
}
