import { cookies } from 'next/headers'

const SESSION_COOKIE = 'caffixo_session'

export async function createSession(staffId: string) {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, staffId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
}

export async function getSession(): Promise<string | null> {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE)
  return session?.value || null
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}

