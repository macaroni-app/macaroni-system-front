import { displayMoney } from "../../utils/displayMoney"
// libs
import { useNavigate } from "react-router-dom"
import { useState } from "react"

// custom hooks
import { useDeleteAsset } from "../../hooks/useDeleteAsset"
import { useMessage } from "../../hooks/useMessage"
import { useCheckRole } from "../../hooks/useCheckRole"

// types
import { IAssetFullCategory } from "./types"

// styles
import {
  Menu, MenuButton, MenuList, MenuItem, MenuDivider, Portal, useColorModeValue, useDisclosure,
} from "@chakra-ui/react"

import { CheckIcon, DeleteIcon, EditIcon, NotAllowedIcon } from "@chakra-ui/icons"
import ActionMenuButton from "../common/ActionMenuButton"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import { useChangeIsActiveAsset } from "../../hooks/useChangeIsActiveAsset"

import CustomModal from "../common/CustomModal"

import ProfileBase from "../common/permissions"

interface Props {
  asset: IAssetFullCategory
}

const Asset = ({ asset }: Props): JSX.Element => {
  const navigate = useNavigate()
  const danger = useColorModeValue("red.600", "red.300")

  const { checkRole } = useCheckRole()

  const { deleteAsset } = useDeleteAsset()
  const { showMessage } = useMessage()
  const { changeIsActiveAsset } = useChangeIsActiveAsset()

  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const handleEdit = () => {
    navigate(`${asset._id}/edit`)
  }

  // const handleDetails = () => {
  //   navigate(`/assets/${asset._id}/details`)
  // }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (asset === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
      setDeleteModal(false)
    }

    let response = undefined

    if (asset !== undefined && asset._id !== undefined) {
      response = await changeIsActiveAsset({
        assetId: asset._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive ? "Insumo activado." : "Insumo desactivado.",
        AlertStatus.Success,
        AlertColorScheme.Purple
      )
      setIsLoading(false)
      onClose()
      setDeleteModal(false)
    }

    if (!response?.isUpdated) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
      setDeleteModal(false)
    }

    navigate("/assets")
  }

  const handleDelete = async () => {
    setIsLoading(true)
    const response = await deleteAsset({ assetId: asset?._id })
    if (response?.isDeleted) {
      showMessage(
        "Insumo eliminado.",
        AlertStatus.Success,
        AlertColorScheme.Purple
      )
      setIsLoading(false)
      setDeleteModal(false)
    }

    if (!response?.isDeleted) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
      setDeleteModal(false)
    }
    navigate("/assets")
  }

  const { isOpen, onOpen, onClose } = useDisclosure()

  return (
    <>
      <tr>
        <td className="asset-name">{asset.name}</td>
        <td className="asset-category">{asset.category?.name || "—"}</td>
        <td className="asset-state" data-active={Boolean(asset.isActive)}>{asset.isActive ? "Activo" : "Inactivo"}</td>
        <td className="asset-cost">{asset.costPrice == null ? "—" : displayMoney.format(asset.costPrice)}</td>
        {checkRole(ProfileBase.assets.viewActions) && <td className="asset-actions">
          <Menu placement="bottom-end" isLazy>
            <MenuButton as={ActionMenuButton} ariaLabel={`Acciones de ${asset.name}`}
              boxSize="38px" bg="appAccentSoft" color="appAccent" borderColor="appBorder"
              _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
            <Portal>
              <MenuList minW="12rem" p={1.5} bg="appSurfaceAlt" borderColor="appBorder" borderRadius="xl" boxShadow="xl"
                sx={{ "& [role=menuitem]": { bg: "transparent", borderRadius: "md", minH: "40px", fontWeight: 500 },
                  "& [role=menuitem]:is(:hover,:focus)": { bg: "appAccentSoft" } }}>
                {checkRole(ProfileBase.assets.edit) && (
                  <MenuItem icon={<EditIcon />} onClick={handleEdit}>Editar insumo</MenuItem>
                )}
                {checkRole(ProfileBase.assets.deactivate) && (
                  <MenuItem icon={asset.isActive ? <NotAllowedIcon /> : <CheckIcon />}
                    onClick={() => { setDeleteModal(false); onOpen() }}>
                    {asset.isActive ? "Desactivar insumo" : "Activar insumo"}
                  </MenuItem>
                )}
                {checkRole(ProfileBase.assets.delete) && (
                  <>
                    <MenuDivider my={1} borderColor="appBorder" />
                    <MenuItem icon={<DeleteIcon />} color={danger}
                      onClick={() => { setDeleteModal(true); onOpen() }}>Eliminar insumo</MenuItem>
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
        handleDelete={handleDelete}
        isLoading={isLoading}
        isOpen={isOpen}
        model={asset}
        modelName="Insumo"
        onClose={onClose}
        key={asset._id}
      />
    </>
  )
}

export default Asset
