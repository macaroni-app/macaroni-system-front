import { Outlet } from "react-router-dom"
import { useEffect, useState } from "react"
import { Button, Center, Spinner, Stack, Text } from "@chakra-ui/react"
import { isAxiosError } from "axios"
import { useAuthContext } from "../../hooks/useAuthContext"
import { IUserContext } from "../../context/types"
import { getSession, refreshSession } from "../../services/session"

export default function PersistLogin() {
  const { persist } = useAuthContext() as IUserContext
  const [state, setState] = useState<"loading" | "ready" | "retry">("loading")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let mounted = true
    if (!persist || getSession().accessToken || sessionStorage.getItem("skipSessionRestore")) {
      setState("ready")
      return
    }
    setState("loading")
    refreshSession().then(() => {
      if (mounted) setState("ready")
    }, error => {
      if (mounted) setState(isAxiosError(error) && error.response?.data?.code === "SESSION_INVALID" ? "ready" : "retry")
    })
    return () => { mounted = false }
  }, [persist, attempt])

  if (state === "ready") return <Outlet />
  return <Center minH="70vh">{state === "loading" ? <Spinner color="purple.500" /> :
    <Stack align="center" role="alert">
      <Text>No se pudo comprobar la sesión.</Text>
      <Button onClick={() => setAttempt(value => value + 1)}>Reintentar</Button>
    </Stack>}</Center>
}
