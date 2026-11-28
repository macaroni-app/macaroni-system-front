import { useDisclosure } from "@chakra-ui/react"

import { useNavigate } from "react-router-dom"

import CatalogActions from "../common/CatalogActions"
import { useState } from "react"

import { useDeletePaymentMethod } from "../../hooks/useDeletePaymentMethod"
import { useMessage } from "../../hooks/useMessage"
import { useChangeIsActivePaymentMethod } from "../../hooks/useChangeIsActivePaymentMethod"

import { IPaymentMethod } from "./types"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"
import CustomModal from "../common/CustomModal"

import ProfileBase from "../common/permissions"

interface Props {
  paymentMethod: IPaymentMethod
}

const PaymentMethod = ({ paymentMethod }: Props) => {
  const navigate = useNavigate()


  const [isLoading, setIsLoading] = useState(false)

  const [deleteModal, setDeleteModal] = useState(false)

  const { deletePaymentMethod } = useDeletePaymentMethod()
  const { showMessage } = useMessage()

  const { changeIsActivePaymentMethod } = useChangeIsActivePaymentMethod()

  const handleEdit = () => {
    navigate(`${paymentMethod._id}/edit`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (paymentMethod === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (paymentMethod !== undefined && paymentMethod._id !== undefined) {
      response = await changeIsActivePaymentMethod({
        methodPaymentId: paymentMethod._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive ? "Método de pago activado." : "Método de pago desactivado.",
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
    navigate("/paymentMethods")
  }

  const handleDelete = async () => {
    setIsLoading(true)

    if (paymentMethod === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (paymentMethod !== undefined && paymentMethod._id !== undefined) {
      response = await deletePaymentMethod(paymentMethod._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Método eliminado.",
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
    navigate("/paymentMethods")
  }

  const { isOpen, onOpen, onClose } = useDisclosure()

  return (
    <>
      <tr>
        <td className="asset-name">{paymentMethod.name}</td>
        <td className="asset-state" data-active={Boolean(paymentMethod.isActive)}>{paymentMethod.isActive ? "Activo" : "Inactivo"}</td>
        <CatalogActions name={paymentMethod.name} entity="método" permissions={ProfileBase.paymentMethods}
          onEdit={handleEdit}
          active={paymentMethod.isActive}
          onToggle={() => { setDeleteModal(false); onOpen() }}
          onDelete={() => { setDeleteModal(true); onOpen() }} />
      </tr>
      <CustomModal
        deleteModal={deleteModal}
        handleChangeIsActive={handleChangeIsActive}
        handleDelete={handleDelete}
        isLoading={isLoading}
        isOpen={isOpen}
        model={paymentMethod}
        modelName="Método de pago"
        onClose={onClose}
        key={paymentMethod._id}
      />
    </>
  )
}

export default PaymentMethod
