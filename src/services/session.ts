import { jwtDecode } from "jwt-decode"
import { isAxiosError } from "axios"
import http, { axiosPrivate } from "./axios"
import { emitAuthSessionExpired } from "../utils/authSession"
import type { IAuth } from "../context/types"

let auth: IAuth = {}
let generation = 0
let pending: Promise<string> | undefined
const listeners = new Set<() => void>()

export const getSession = () => auth
export function subscribeSession(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function publish(next: IAuth) {
  auth = next
  listeners.forEach(listener => listener())
}

export function setSession(next: IAuth) {
  generation++
  if (next.accessToken) sessionStorage.removeItem("skipSessionRestore")
  publish(next)
}

// Wait for any Set-Cookie response before the browser sends a login/logout request.
export async function finishPendingRefresh() {
  generation++
  sessionStorage.setItem("skipSessionRestore", "true")
  await pending?.catch(() => undefined)
}

export function refreshSession(): Promise<string> {
  if (pending) return pending
  if (sessionStorage.getItem("skipSessionRestore")) return Promise.reject(new Error("Sesión cerrada"))
  const started = generation
  pending = http.get("/api/v1/users/refresh", { withCredentials: true }).then(({ data }) => {
    if (started !== generation) throw new Error("La sesión cambió")
    const accessToken: string = data.accessToken
    const { id, role, firstName, lastName } = jwtDecode<IAuth>(accessToken)
    publish({ accessToken, id, role, firstName, lastName })
    return accessToken
  }).catch(error => {
    if (started === generation && isAxiosError(error) && error.response?.data?.code === "SESSION_INVALID") {
      generation++
      publish({})
      emitAuthSessionExpired({ reason: "expired" })
    }
    throw error
  }).finally(() => { pending = undefined })
  return pending
}

axiosPrivate.interceptors.request.use(config => {
  const original = config as typeof config & { sessionGeneration?: number }
  if (original.sessionGeneration !== undefined && original.sessionGeneration !== generation) throw new Error("La sesión cambió")
  original.sessionGeneration = generation
  if (auth.accessToken) config.headers.Authorization = `Bearer ${auth.accessToken}`
  return config
})

axiosPrivate.interceptors.response.use(response => response, async error => {
  const config = error.config
  const code = error.response?.data?.code
  if (!config || config.retried || config.sessionGeneration !== generation || !auth.accessToken ||
      error.response?.status !== 401 || !["ACCESS_TOKEN_EXPIRED", "ACCESS_TOKEN_INVALID"].includes(code)) {
    throw error
  }
  config.retried = true
  if (config.headers.Authorization === `Bearer ${auth.accessToken}`) await refreshSession()
  if (config.sessionGeneration !== generation) throw error
  return axiosPrivate(config)
})
