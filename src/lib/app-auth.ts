import 'server-only'
import { cookies } from 'next/headers'
import { createPayloadRequest, getPayload, logoutOperation } from 'payload'
import config from '@payload-config'

const sessionCookie = 'app-session'

export function createAppAuth(collection: 'users') {
  async function currentUser() {
    const token = (await cookies()).get(sessionCookie)?.value
    if (!token) return null
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }), canSetHeaders: false })
    return user?.collection === collection ? user : null
  }

  async function login(username: string, password: string) {
    const payload = await getPayload({ config })
    const { token, exp } = await payload.login({ collection, data: { username, password }, overrideAccess: false })
    if (!token || !exp) throw new Error('Session unavailable')
    ;(await cookies()).set(sessionCookie, token, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/',
      expires: new Date(exp * 1000),
    })
  }

  async function logout() {
    try {
      const user = await currentUser()
      if (user) {
        const payload = await getPayload({ config })
        const req = await createPayloadRequest({ payload, user })
        await logoutOperation({ collection: payload.collections[collection], req })
      }
    } finally {
      ;(await cookies()).delete(sessionCookie)
    }
  }

  return { currentUser, login, logout }
}

export const appAuth = createAppAuth('users')
