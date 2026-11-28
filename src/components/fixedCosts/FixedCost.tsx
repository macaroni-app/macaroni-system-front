import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { useDisclosure } from "@chakra-ui/react"

import CustomModal from "../common/CustomModal"

import CatalogActions from "../common/CatalogActions"

import { useDeleteFixedCost } from "../../hooks/useDeleteFixedCost"
import { useMessage } from "../../hooks/useMessage"

import { IFixedCost } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"



import ProfileBase from "../common/permissions"

const amountFormat = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" })

interface Props {
  fixedCost: IFixedCost
}

const FixedCost = ({ fixedCost }: Props) => {
  const navigate = useNavigate()


  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteFixedCost } = useDeleteFixedCost()
  const { showMessage } = useMessage()

  const { isOpen, onOpen, onClose } = useDisclosure()

  const handleEdit = () => {
    navigate(`${fixedCost._id}/edit`)
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (fixedCost === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (fixedCost !== undefined && fixedCost._id !== undefined) {
      response = await deleteFixedCost(fixedCost._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Gasto fijo eliminado.",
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
    navigate("/fixedCosts")
  }

  return (
    <>
      <tr>
        <td className="asset-name">{fixedCost.name}</td>
        <td className="asset-category">{fixedCost.operationDate ? new Date(fixedCost.operationDate).toLocaleDateString("es-AR") : "—"}</td>
        <td className="asset-cost">{amountFormat.format(fixedCost.amount ?? 0)}</td>
        <CatalogActions name={fixedCost.name} entity="gasto fijo" permissions={ProfileBase.fixedCosts}
          onEdit={handleEdit}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleDelete={handleDelete}
        handleChangeIsActive={() => console.log()}
        isLoading={isLoading}
        isOpen={isOpen}
        model={fixedCost}
        modelName="Costo fijo"
        onClose={onClose}
        key={fixedCost._id}
      />
    </>
  )
}

export default FixedCost
