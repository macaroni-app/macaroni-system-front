import {
  GridItem,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Portal,
  useColorModeValue,
  useDisclosure,
  Badge,
} from "@chakra-ui/react"

import { CheckIcon, DeleteIcon, EditIcon, NotAllowedIcon, ViewIcon } from "@chakra-ui/icons"
import CustomModal from "../common/CustomModal"

import { useNavigate } from "react-router-dom"

import ActionMenuButton from "../common/ActionMenuButton"
import { useState } from "react"

import { useDeleteClient } from "../../hooks/useDeleteClient"
import { useChangeIsActiveClient } from "../../hooks/useChangeIsActiveClient"
import { useMessage } from "../../hooks/useMessage"

import { IClient } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import { useCheckRole } from "../../hooks/useCheckRole"
import ProfileBase from "../common/permissions"

interface Props {
  client: IClient
}

const Client = ({ client }: Props) => {
  const danger = useColorModeValue("red.600", "red.300")
  const navigate = useNavigate()

  const { checkRole } = useCheckRole()

  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteClient } = useDeleteClient()
  const { showMessage } = useMessage()
  const { changeIsActiveClient } = useChangeIsActiveClient()

  const { isOpen, onOpen, onClose } = useDisclosure()

  const handleEdit = () => {
    navigate(`${client._id}/edit`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (client === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (client !== undefined && client._id !== undefined) {
      response = await changeIsActiveClient({
        clientId: client._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive ? "Cliente activado." : "Cliente desactivado.",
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
    navigate("/clients")
  }

  const handleDetails = () => {
    navigate(`/clients/${client._id}/details`)
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (client === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (client !== undefined && client._id !== undefined) {
      response = await deleteClient(client._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Cliente eliminado.",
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
    navigate("/clients")
  }

  return (
    <GridItem minW={0}>
      <article className="client-row record">
<strong className="identity"><span className="avatar">{client.name?.split(/\s+/).slice(0,2).map(word => word[0]).join("")}</span>{client.name}</strong>
<span>{client.documentType} {client.documentNumber || "—"}</span><span>{client.address || "—"}</span><Badge colorScheme={client.isActive ? "green" : "gray"}>{client.isActive ? "Activo" : "Inactivo"}</Badge>
        <div className="record-actions">
          {checkRole(ProfileBase.clients.viewActions) && (
            <Menu placement="bottom-end" isLazy>
              <MenuButton as={ActionMenuButton} aria-label={`Acciones del cliente: ${client.name}`}
                boxSize="38px" bg="appAccentSoft" color="appAccent" borderColor="appBorder"
                _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
              <Portal>
                <MenuList minW="12rem" p={1.5} bg="appSurfaceAlt" borderColor="appBorder" borderRadius="xl" boxShadow="xl"
                  sx={{ "& [role=menuitem]": { bg: "transparent", borderRadius: "md", minH: "40px", fontWeight: 500 },
                    "& [role=menuitem]:is(:hover,:focus)": { bg: "appAccentSoft" } }}>
                  {checkRole(ProfileBase.clients.view) && (
                    <MenuItem icon={<ViewIcon />} onClick={handleDetails}>Ver detalles</MenuItem>
                  )}
                  {checkRole(ProfileBase.clients.edit) && (
                    <MenuItem icon={<EditIcon />} onClick={handleEdit}>Editar cliente</MenuItem>
                  )}
                  {checkRole(ProfileBase.clients.deactivate) && (
                    <MenuItem icon={client.isActive ? <NotAllowedIcon /> : <CheckIcon />}
                      onClick={() => { setDeleteModal(false); onOpen() }}>
                      {client.isActive ? "Desactivar cliente" : "Activar cliente"}
                    </MenuItem>
                  )}
                  {checkRole(ProfileBase.clients.delete) && (
                    <>
                      <MenuDivider my={1} borderColor="appBorder" />
                      <MenuItem icon={<DeleteIcon />} color={danger}
                        onClick={() => { setDeleteModal(true); onOpen() }}>Eliminar cliente</MenuItem>
                    </>
                  )}
                </MenuList>
              </Portal>
            </Menu>
          )}
        </div>
      </article>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        handleDelete={handleDelete}
        isLoading={isLoading}
        isOpen={isOpen}
        model={client}
        modelName="Cliente"
        onClose={onClose}
        key={client._id}
      />
    </GridItem>
  )
}

export default Client
