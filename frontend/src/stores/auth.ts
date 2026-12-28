import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

const AUTH_STORAGE_KEY = 'financy-auth'

export type SessionUser = {
  id: string
  name: string
  email: string
}

type StartSessionParams = {
  token: string
  user: SessionUser
  rememberMe: boolean
}

type PersistedAuthState = {
  token: string | null
  user: SessionUser | null
  rememberMe: boolean
}

type AuthState = PersistedAuthState & {
  startSession: (params: StartSessionParams) => void
  updateUser: (user: SessionUser) => void
  clearSession: () => void
}

type PersistedEnvelope = {
  state?: Partial<PersistedAuthState>
}

function readRememberMe(serializedValue: string): boolean {
  const envelope = JSON.parse(serializedValue) as PersistedEnvelope

  return envelope.state?.rememberMe === true
}

/**
 * "Lembrar-me" marcado grava a sessão no localStorage (sobrevive ao fechar o navegador).
 * Desmarcado, grava no sessionStorage (sobrevive ao refresh, termina ao fechar a aba).
 */
const sessionAwareStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name) ?? sessionStorage.getItem(name),
  setItem: (name, value) => {
    const targetStorage = readRememberMe(value) ? localStorage : sessionStorage
    const staleStorage = targetStorage === localStorage ? sessionStorage : localStorage

    staleStorage.removeItem(name)
    targetStorage.setItem(name, value)
  },
  removeItem: (name) => {
    localStorage.removeItem(name)
    sessionStorage.removeItem(name)
  },
}

const INITIAL_STATE: PersistedAuthState = {
  token: null,
  user: null,
  rememberMe: false,
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,
      startSession: ({ token, user, rememberMe }) => set({ token, user, rememberMe }),
      updateUser: (user) => set({ user }),
      clearSession: () => {
        set(INITIAL_STATE)
        useAuthStore.persist.clearStorage()
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => sessionAwareStorage),
      partialize: ({ token, user, rememberMe }) => ({ token, user, rememberMe }),
    },
  ),
)

export function selectIsAuthenticated(state: AuthState): boolean {
  return state.token !== null && state.user !== null
}
