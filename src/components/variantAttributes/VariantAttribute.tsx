import { useDisclosure } from "@chakra-ui/react"
import CatalogActions from "../common/CatalogActions"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import CustomModal from "../common/CustomModal"
import ProfileBase from "../common/permissions"
import { useDeleteVariantAttribute } from "../../hooks/useDeleteVariantAttribute"
import { useChangeIsActiveVariantAttribute } from "../../hooks/useChangeIsActiveVariantAttribute"
import { useMessage } from "../../hooks/useMessage"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"
import { IVariantAttribute } from "./types"

interface Props {
  variantAttribute: IVariantAttribute
}

const VariantAttribute = ({ variantAttribute }: Props) => {
  const navigate = useNavigate()
  const { deleteVariantAttribute } = useDeleteVariantAttribute()
  const { changeIsActiveVariantAttribute } = useChangeIsActiveVariantAttribute()
  const { showMessage } = useMessage()
  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()

  const handleEdit = () => {
    navigate(`${variantAttribute._id}/edit`)
  }

  const handleDelete = async () => {
    setIsLoading(true)
    const response = await deleteVariantAttribute(String(variantAttribute._id))
    if (response?.isDeleted) {
      showMessage(
        "Atributo eliminado.",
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
    const response = await changeIsActiveVariantAttribute({
      variantAttributeId: String(variantAttribute._id),
      isActive,
    })
    if (response?.isUpdated) {
      showMessage(
        isActive ? "Atributo activado." : "Atributo desactivado.",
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
        <td className="asset-name">{variantAttribute.name}</td>
        <td className="asset-state" data-active={Boolean(variantAttribute.isActive)}>{variantAttribute.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={variantAttribute.name} entity="atributo" permissions={ProfileBase.variantAttributes}
          onEdit={handleEdit}
          active={variantAttribute.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        isLoading={isLoading}
        handleDelete={handleDelete}
        isOpen={isOpen}
        model={variantAttribute}
        onClose={onClose}
        modelName={"atributo de variante"}
        key={variantAttribute._id}
      />
    </>
  )
}

export default VariantAttribute
