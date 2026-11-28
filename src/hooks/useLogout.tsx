import { useQueryClient } from "@tanstack/react-query"
import { useMessage } from "./useMessage"
import { AlertColorScheme, AlertStatus } from "../utils/enums"
import loginService from "../services/login"
import { finishPendingRefresh, setSession } from "../services/session"

export const useLogout = () => {
  const queryClient = useQueryClient()
  const { showMessage } = useMessage()
  const logout = async () => {
    await finishPendingRefresh()
    try {
      await loginService.logout()
    } catch {
      showMessage("Se cerró la sesión en esta pestaña. No se pudo confirmar el cierre en el servidor.", AlertStatus.Warning, AlertColorScheme.Purple)
    } finally {
      sessionStorage.removeItem("hadAuthenticatedSession")
      setSession({})
      queryClient.clear()
    }
    return { loggedOut: true }
  }
  return { logout }
}
