import { useDisclosure } from "@chakra-ui/react"
import CatalogActions from "../common/CatalogActions"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import CustomModal from "../common/CustomModal"
import ProfileBase from "../common/permissions"
import { useDeleteVariantAttributeValue } from "../../hooks/useDeleteVariantAttributeValue"
import { useChangeIsActiveVariantAttributeValue } from "../../hooks/useChangeIsActiveVariantAttributeValue"
import { useMessage } from "../../hooks/useMessage"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"
import { IVariantAttributeValue } from "./types"

interface Props {
  variantAttributeValue: IVariantAttributeValue
}

const VariantAttributeValue = ({ variantAttributeValue }: Props) => {
  const navigate = useNavigate()
  const { deleteVariantAttributeValue } = useDeleteVariantAttributeValue()
  const { changeIsActiveVariantAttributeValue } =
    useChangeIsActiveVariantAttributeValue()
  const { showMessage } = useMessage()
  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()

  const handleEdit = () => {
    navigate(`${variantAttributeValue._id}/edit`)
  }

  const handleDelete = async () => {
    setIsLoading(true)
    const response = await deleteVariantAttributeValue(
      String(variantAttributeValue._id),
    )
    if (response?.isDeleted) {
      showMessage(
        "Valor eliminado.",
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
    const response = await changeIsActiveVariantAttributeValue({
      variantAttributeValueId: String(variantAttributeValue._id),
      isActive,
    })
    if (response?.isUpdated) {
      showMessage(
        isActive ? "Valor activado." : "Valor desactivado.",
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

  const attributeName =
    typeof variantAttributeValue.attribute === "string"
      ? variantAttributeValue.attribute
      : variantAttributeValue.attribute?.name

  return (
    <>
      <tr>
        <td className="asset-name">{variantAttributeValue.name}</td>
        <td className="asset-category">{attributeName || "—"}</td>
        <td className="asset-state" data-active={Boolean(variantAttributeValue.isActive)}>{variantAttributeValue.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={variantAttributeValue.name} entity="valor" permissions={ProfileBase.variantAttributeValues}
          onEdit={handleEdit}
          active={variantAttributeValue.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        isLoading={isLoading}
        handleDelete={handleDelete}
        isOpen={isOpen}
        model={variantAttributeValue}
        onClose={onClose}
        modelName={"valor de variante"}
        key={variantAttributeValue._id}
      />
    </>
  )
}

export default VariantAttributeValue
