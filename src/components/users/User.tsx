import { useDisclosure } from "@chakra-ui/react"

import CustomModal from "../common/CustomModal"

import { useNavigate } from "react-router-dom"

import CatalogActions from "../common/CatalogActions"
import { useState } from "react"

// import { useDeleteClient } from "../../hooks/useDeleteClient"
// import { useChangeIsActiveClient } from "../../hooks/useChangeIsActiveClient"
import { useMessage } from "../../hooks/useMessage"

import { IUserFullRelated } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"


import ProfileBase from "../common/permissions"
import { useChangeIsActiveUser } from "../../hooks/useChangeIsActiveUser"
import { useDeleteUser } from "../../hooks/useDeleteUser"

interface Props {
  user: IUserFullRelated
}

const User = ({ user }: Props) => {
  const navigate = useNavigate()


  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteUser } = useDeleteUser()
  const { showMessage } = useMessage()
  const { changeIsActiveUser } = useChangeIsActiveUser()

  const { isOpen, onOpen, onClose } = useDisclosure()

  const handleEdit = () => {
    navigate(`${user._id}/edit`)
  }

  const handleViewDetails = () => {
    navigate(`${user._id}/details`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (user === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (user !== undefined && user._id !== undefined) {
      response = await changeIsActiveUser({
        userId: user._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive ? "Usuario activado." : "Usuario desactivado.",
        AlertStatus.Success,
        AlertColorScheme.Purple
      )
      setIsLoading(false)
      onClose()
    }

    if (!response?.isUpdated) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    setDeleteModal(false)
    navigate("/users")
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (user === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (user !== undefined && user._id !== undefined) {
      response = await deleteUser(user._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Usuario eliminado.",
        AlertStatus.Success,
        AlertColorScheme.Purple
      )
      setIsLoading(false)
    }

    if (!response?.isDeleted) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }
    setDeleteModal(false)
    navigate("/users")
  }

  return (
    <>
      <tr>
        <td className="asset-name">{[user.firstName, user.lastName].filter(Boolean).join(" ")}</td>
        <td className="asset-category">{user.role?.name || "—"}</td>
        <td className="asset-state" data-active={Boolean(user.isActive)}>{user.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={[user.firstName, user.lastName].filter(Boolean).join(" ")} entity="usuario" permissions={ProfileBase.users}
          onEdit={handleEdit}
          onDetails={handleViewDetails}
          active={user.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        handleDelete={handleDelete}
        isLoading={isLoading}
        isOpen={isOpen}
        model={user}
        modelName="Usuario"
        onClose={onClose}
        key={user._id}
      />
    </>
  )
}

export default User
