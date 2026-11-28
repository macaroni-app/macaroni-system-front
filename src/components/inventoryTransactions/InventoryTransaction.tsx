import { useState } from "react"
import { useNavigate } from "react-router-dom"

import {
  Text, Button, Menu, MenuButton, MenuList, MenuItem, Portal, useColorModeValue,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Badge,
} from "@chakra-ui/react"
import { DeleteIcon } from "@chakra-ui/icons"
import ActionMenuButton from "../common/ActionMenuButton"

import { useDeleteInventoryTransaction } from "../../hooks/useDeleteInventoryTransaction"
import { useMessage } from "../../hooks/useMessage"
import { useCheckRole } from "../../hooks/useCheckRole"

import { IInventoryTransactionFullRelated } from "./types"

import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import ProfileBase from "../common/permissions"
import {
  getInventoryDisplayName,
  getInventoryVariantLabel,
} from "../../utils/variants"

interface Props {
  inventoryTransaction: IInventoryTransactionFullRelated
}

const InventoryTransaction = ({ inventoryTransaction }: Props) => {
  const navigate = useNavigate()
  const { checkRole } = useCheckRole()
  const [isLoading, setIsLoading] = useState(false)
  const { deleteInventoryTransaction } = useDeleteInventoryTransaction()
  const { showMessage } = useMessage()
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure()
  const handleDelete = async () => {
    setIsLoading(true)

    if (inventoryTransaction === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
      return
    }

    let response = undefined

    if (
      inventoryTransaction !== undefined &&
      inventoryTransaction._id !== undefined
    ) {
      response = await deleteInventoryTransaction(inventoryTransaction._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Transaction de inventario eliminado.",
        AlertStatus.Success,
        AlertColorScheme.Purple,
      )
      setIsLoading(false)
    }

    if (!response?.isDeleted) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }
    navigate("/inventoryTransactions")
  }

  const getColorSchemeBaseOnTransactionType = (transactionType: string) => {
    return transactionType === "DOWN" ? "red" : "green"
  }

  const getLabelBaseOnTransactionType = (transactionReason: string) => {
    return transactionReason === "BUY"
      ? "Compra"
      : transactionReason === "SELL"
        ? "Venta"
        : transactionReason === "RETURN"
          ? "Devolución"
          : transactionReason === "ADJUSTMENT"
            ? "Ajuste"
            : transactionReason === "DONATION"
              ? "Donación"
              : transactionReason === "DEFEATED"
                ? "Vencido"
                : transactionReason === "LOSS"
                  ? "Pérdida"
                  : transactionReason === "INTERNAL_USAGE"
                    ? "Uso interno"
                    : "Otro"
  }

  const inventoryDisplayName = getInventoryDisplayName({
    asset: inventoryTransaction.asset,
    assetVariant: inventoryTransaction.assetVariant,
  })
  const variantLabel = getInventoryVariantLabel(
    inventoryTransaction.assetVariant,
  )
  const baseAssetName =
    typeof inventoryTransaction.asset === "string"
      ? inventoryTransaction.asset
      : inventoryTransaction.asset?.name
  const transactionLabel = getLabelBaseOnTransactionType(
    inventoryTransaction.transactionReason !== undefined
      ? inventoryTransaction.transactionReason
      : "",
  )
  const transactionColorScheme = getColorSchemeBaseOnTransactionType(
    inventoryTransaction.transactionType !== undefined
      ? inventoryTransaction.transactionType
      : "",
  )
  const amount = Math.abs(Number(inventoryTransaction.affectedAmount ?? 0))
  const outgoing = inventoryTransaction.transactionType === "DOWN"
  const quantityColor = useColorModeValue(outgoing ? "red.700" : "green.700", outgoing ? "red.200" : "green.200")
  const name = baseAssetName && variantLabel && baseAssetName !== variantLabel
    ? `${baseAssetName} · ${variantLabel}` : inventoryDisplayName
  return (
    <>
      <tr className="tx-record">
        <td className="tx-name">{name}</td>
        <td className="tx-type"><Badge colorScheme={transactionColorScheme} borderRadius="md" textTransform="none">{transactionLabel}</Badge></td>
        <td className="tx-qty"><Text color={quantityColor}>{outgoing ? "−" : "+"}{amount.toLocaleString("es-AR")}</Text></td>
        <td className="tx-stock"><small>Stock </small>{inventoryTransaction.oldQuantityAvailable ?? "—"} → {inventoryTransaction.currentQuantityAvailable ?? "—"}</td>
        {checkRole(ProfileBase.inventoryTransactions.viewActions) && <td className="tx-actions">
          {checkRole(ProfileBase.inventoryTransactions.delete) && <Menu placement="bottom-end">
            <MenuButton as={ActionMenuButton} ariaLabel={`Acciones de ${name}`} variant="ghost" />
            <Portal><MenuList><MenuItem icon={<DeleteIcon />} onClick={onDeleteOpen}>Eliminar transacción</MenuItem></MenuList></Portal>
          </Menu>}
        </td>}
      </tr>
      <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Eliminar transacción</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>¿Estás seguro de que querés eliminar esta transacción?</Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onDeleteClose}>
              Cancelar
            </Button>
            <Button
              colorScheme="red"
              onClick={handleDelete}
              isLoading={isLoading}
            >
              Eliminar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}

export default InventoryTransaction
