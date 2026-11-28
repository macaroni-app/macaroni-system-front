import { createContext, useSyncExternalStore, useEffect, useState, ReactNode } from "react"
import { getSession, subscribeSession, setSession } from "../services/session"

interface Props {
  children: ReactNode
}

export const UserContext = createContext({})

export const UserContextProvider = ({ children }: Props) => {
  const auth = useSyncExternalStore(subscribeSession, getSession)
  const [persist, setPersist] = useState<boolean>(
    JSON.parse(localStorage.getItem("persist") as string) ?? true
  )

  useEffect(() => {
    if (auth.accessToken) {
      sessionStorage.setItem("hadAuthenticatedSession", "true")
    }
  }, [auth.accessToken])

  return (
    <UserContext.Provider
      value={{
        auth,
        setAuth: setSession,
        persist,
        setPersist,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}
