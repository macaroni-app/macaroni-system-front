import { useDisclosure } from "@chakra-ui/react"

import CustomModal from "../common/CustomModal"

import { useNavigate } from "react-router-dom"

import CatalogActions from "../common/CatalogActions"
import { useState } from "react"

import { useDeleteProductType } from "../../hooks/useDeleteProductType"
import { useMessage } from "../../hooks/useMessage"
import { useChangeIsActiveProductType } from "../../hooks/useChangeIsActiveProductType"

import { IProductTypeType } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import ProfileBase from "../common/permissions"

interface Props {
  productType: IProductTypeType
}

const ProductType = ({ productType }: Props) => {
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(false)


  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteProductType } = useDeleteProductType()
  const { showMessage } = useMessage()

  const { changeIsActiveProductType } = useChangeIsActiveProductType()

  const handleEdit = () => {
    navigate(`${productType._id}/edit`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (productType === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (productType !== undefined && productType._id !== undefined) {
      response = await changeIsActiveProductType({
        productTypeId: productType._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive
          ? "Tipo de producto activado."
          : "Tipo de producto desactivado.",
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
    navigate("/productTypes")
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (productType === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (productType !== undefined && productType._id !== undefined) {
      response = await deleteProductType(productType._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Tipo de producto eliminado.",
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
    navigate("/productTypes")
  }

  const { isOpen, onOpen, onClose } = useDisclosure()

  return (
    <>
      <tr>
        <td className="asset-name">{productType.name}</td>
        <td className="asset-state" data-active={Boolean(productType.isActive)}>{productType.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={productType.name} entity="tipo" permissions={ProfileBase.productTypes}
          onEdit={handleEdit}
          active={productType.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        handleDelete={handleDelete}
        isLoading={isLoading}
        isOpen={isOpen}
        model={productType}
        modelName="Tipo de producto"
        onClose={onClose}
        key={productType._id}
      />
    </>
  )
}

export default ProductType
