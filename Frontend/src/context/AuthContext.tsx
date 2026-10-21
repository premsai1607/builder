import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import usersJson from '@/data/users.json'
import type { UserAccount } from '@/types'

const users: UserAccount[] = (usersJson as UserAccount[]).map((account) => ({ ...account }))
const SESSION_KEY = 'buildpro.session'
const PASSWORD_KEY = 'buildpro.passwords'

type AuthValue = {
  user: UserAccount | null
  ready: boolean
  login: (email: string, password: string) => UserAccount | null
  resetPassword: (email: string, password: string) => boolean
  logout: () => void
}

function applySavedPasswords() {
  try {
    const raw = sessionStorage.getItem(PASSWORD_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as Record<string, string>
    users.forEach((account) => {
      const next = saved[account.id]
      if (next) account.password = next
    })
  } catch {
    sessionStorage.removeItem(PASSWORD_KEY)
  }
}

applySavedPasswords()

const AuthContext = createContext<AuthValue | null>(null)

function readSession() {
  const id = sessionStorage.getItem(SESSION_KEY)
  return users.find((account) => account.id === id) ?? null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(() => readSession())

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready: true,
      login: (email, password) => {
        const match = users.find(
          (account) =>
            account.email.toLowerCase() === email.trim().toLowerCase() && account.password === password,
        )
        if (!match) return null
        sessionStorage.setItem(SESSION_KEY, match.id)
        setUser(match)
        return match
      },
      resetPassword: (email, password) => {
        const match = users.find((account) => account.email.toLowerCase() === email.trim().toLowerCase())
        if (!match) return false
        match.password = password
        const raw = sessionStorage.getItem(PASSWORD_KEY)
        const saved = raw ? (JSON.parse(raw) as Record<string, string>) : {}
        saved[match.id] = password
        sessionStorage.setItem(PASSWORD_KEY, JSON.stringify(saved))
        return true
      },
      logout: () => {
        sessionStorage.removeItem(SESSION_KEY)
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
