import {
  Menu, MenuButton, MenuList, MenuItem, MenuDivider, Portal, useColorModeValue, useDisclosure,
} from "@chakra-ui/react"

import { CheckIcon, DeleteIcon, EditIcon, NotAllowedIcon } from "@chakra-ui/icons"
import ActionMenuButton from "../common/ActionMenuButton"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import CustomModal from "../common/CustomModal"
import ProfileBase from "../common/permissions"
import { useCheckRole } from "../../hooks/useCheckRole"
import { useDeleteAssetVariant } from "../../hooks/useDeleteAssetVariant"
import { useChangeIsActiveAssetVariant } from "../../hooks/useChangeIsActiveAssetVariant"
import { useMessage } from "../../hooks/useMessage"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"
import { IAssetVariant } from "./types"

interface Props {
  baseName: string
  values: string[]
  assetVariant: IAssetVariant
}

const AssetVariant = ({ assetVariant, baseName, values }: Props) => {
  const navigate = useNavigate()
  const { checkRole } = useCheckRole()
  const { deleteAssetVariant } = useDeleteAssetVariant()
  const { changeIsActiveAssetVariant } = useChangeIsActiveAssetVariant()
  const { showMessage } = useMessage()
  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const danger = useColorModeValue("red.600", "red.300")

  const handleEdit = () => {
    navigate(`${assetVariant._id}/edit`)
  }

  const handleDelete = async () => {
    setIsLoading(true)
    const response = await deleteAssetVariant(String(assetVariant._id))
    if (response?.isDeleted) {
      showMessage(
        "Variante eliminada.",
        AlertStatus.Success,
        AlertColorScheme.Purple,
      )
    } else {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
    }
    setIsLoading(false)
    setDeleteModal(false)
    onClose()
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)
    const response = await changeIsActiveAssetVariant({
      assetVariantId: String(assetVariant._id),
      isActive,
    })
    if (response?.isUpdated) {
      showMessage(
        isActive ? "Variante activada." : "Variante desactivada.",
        AlertStatus.Success,
        AlertColorScheme.Purple,
      )
    } else {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
    }
    setIsLoading(false)
    setDeleteModal(false)
    onClose()
  }

  return (
    <>
      <tr>
        <td className="asset-name">{assetVariant.name}</td>
        <td className="asset-category">{baseName || "—"}</td>
        <td className="variant-values">{values.join(", ") || "—"}</td>
        <td className="asset-state" data-active={Boolean(assetVariant.isActive)}>
          {assetVariant.isActive ? "Activa" : "Inactiva"}
        </td>
        {checkRole(ProfileBase.assetVariants.viewActions) && <td className="asset-actions">
          <Menu placement="bottom-end" isLazy>
            <MenuButton as={ActionMenuButton} ariaLabel={`Acciones de ${assetVariant.name}`}
              boxSize="38px" bg="appAccentSoft" color="appAccent" borderColor="appBorder"
              _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
            <Portal>
              <MenuList minW="12rem" p={1.5} bg="appSurfaceAlt" borderColor="appBorder" borderRadius="xl" boxShadow="xl"
                sx={{ "& [role=menuitem]": { bg: "transparent", borderRadius: "md", minH: "40px", fontWeight: 500 },
                  "& [role=menuitem]:is(:hover,:focus)": { bg: "appAccentSoft" } }}>
                {checkRole(ProfileBase.assetVariants.edit) && (
                  <MenuItem icon={<EditIcon />} onClick={handleEdit}>Editar variante</MenuItem>
                )}
                {checkRole(ProfileBase.assetVariants.deactivate) && (
                  <MenuItem icon={assetVariant.isActive ? <NotAllowedIcon /> : <CheckIcon />}
                    onClick={() => { setDeleteModal(false); onOpen() }}>
                    {assetVariant.isActive ? "Desactivar variante" : "Activar variante"}
                  </MenuItem>
                )}
                {checkRole(ProfileBase.assetVariants.delete) && (
                  <>
                    <MenuDivider my={1} borderColor="appBorder" />
                    <MenuItem icon={<DeleteIcon />} color={danger}
                      onClick={() => { setDeleteModal(true); onOpen() }}>Eliminar variante</MenuItem>
                  </>
                )}
              </MenuList>
            </Portal>
          </Menu>
        </td>}
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        isLoading={isLoading}
        handleDelete={handleDelete}
        isOpen={isOpen}
        model={assetVariant}
        onClose={onClose}
        modelName={"variante de insumo"}
        key={assetVariant._id}
      />
    </>
  )
}

export default AssetVariant
