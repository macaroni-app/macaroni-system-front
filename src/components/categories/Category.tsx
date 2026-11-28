import { useDisclosure } from "@chakra-ui/react"

import { useNavigate } from "react-router-dom"

import CatalogActions from "../common/CatalogActions"
import { useState } from "react"

import { useDeleteCategory } from "../../hooks/useDeleteCategory"
import { useMessage } from "../../hooks/useMessage"
import { useChangeIsActiveCategory } from "../../hooks/useChangeIsActiveCategory"

import { ICategory } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import CustomModal from "../common/CustomModal"

import ProfileBase from "../common/permissions"

interface Props {
  category: ICategory
}

const Category = ({ category }: Props) => {
  const navigate = useNavigate()

  const [isLoading, setIsLoading] = useState(false)


  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteCategory } = useDeleteCategory()
  const { showMessage } = useMessage()
  const { changeIsActiveCategory } = useChangeIsActiveCategory()

  const handleEdit = () => {
    navigate(`${category._id}/edit`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (category === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (category !== undefined && category._id !== undefined) {
      response = await changeIsActiveCategory({
        categoryId: category._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive ? "Categoria activada." : "Categoria desactivada.",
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
    navigate("/categories")
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (category === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (category !== undefined && category._id !== undefined) {
      response = await deleteCategory(category._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Categoría eliminada.",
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
    navigate("/categories")
  }

  const { isOpen, onOpen, onClose } = useDisclosure()

  return (
    <>
      <tr>
        <td className="asset-name">{category.name}</td>
        <td className="asset-state" data-active={Boolean(category.isActive)}>{category.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={category.name} entity="categoría" permissions={ProfileBase.categories}
          onEdit={handleEdit}
          active={category.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        isLoading={isLoading}
        handleDelete={handleDelete}
        isOpen={isOpen}
        model={category}
        onClose={onClose}
        modelName={"categoria"}
        key={category._id}
      />
    </>
  )
}

export default Category
