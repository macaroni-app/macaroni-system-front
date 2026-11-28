import { useDisclosure } from "@chakra-ui/react"

import CustomModal from "../common/CustomModal"

import { useNavigate } from "react-router-dom"

import CatalogActions from "../common/CatalogActions"
import { useState } from "react"

import { useChangeIsActiveBusiness } from "../../hooks/useChangeIsActiveBusiness"
import { useMessage } from "../../hooks/useMessage"
import { useDeleteBusiness } from "../../hooks/useDeleteBusiness"

import { IBusiness } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import ProfileBase from "../common/permissions"

interface Props {
  business: IBusiness
}

const Business = ({ business }: Props) => {
  const navigate = useNavigate()


  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteBusiness } = useDeleteBusiness()
  const { showMessage } = useMessage()
  const { changeIsActiveBusiness } = useChangeIsActiveBusiness()

  const { isOpen, onOpen, onClose } = useDisclosure()

  const handleEdit = () => {
    navigate(`${business._id}/edit`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (business === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (business !== undefined && business._id !== undefined) {
      response = await changeIsActiveBusiness({
        businessId: business._id,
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
    navigate("/businesses ")
  }

  const handleDetails = () => {
    navigate(`/businesses/${business._id}/details`)
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (business === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (business !== undefined && business._id !== undefined) {
      response = await deleteBusiness(business._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Negocio eliminado.",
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
    navigate("/businesses")
  }

  return (
    <>
      <tr>
        <td className="asset-name">{business.name}</td>
        <td className="asset-state" data-active={Boolean(business.isActive)}>{business.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={business.name} entity="negocio" permissions={ProfileBase.businesses}
          onEdit={handleEdit}
          onDetails={handleDetails}
          active={business.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        handleDelete={handleDelete}
        isLoading={isLoading}
        isOpen={isOpen}
        model={business}
        modelName="Negocio"
        onClose={onClose}
        key={business._id}
      />
    </>
  )
}

export default Business
