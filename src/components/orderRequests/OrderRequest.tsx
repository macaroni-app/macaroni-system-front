const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2, minimumFractionDigits: 0 })
import {
  Badge,
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  useColorModeValue,
  Portal,
  Select,
  Text,
  useDisclosure,
} from "@chakra-ui/react"
import { CheckIcon, EditIcon, NotAllowedIcon, RepeatIcon, ViewIcon } from "@chakra-ui/icons"
import ActionMenuButton from "../common/ActionMenuButton"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useCancelOrderRequest } from "../../hooks/useCancelOrderRequest"
import { useConfirmOrderRequest } from "../../hooks/useConfirmOrderRequest"
import { useConvertOrderRequest } from "../../hooks/useConvertOrderRequest"
import { useMessage } from "../../hooks/useMessage"
import { useCheckRole } from "../../hooks/useCheckRole"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"
import { ORDER_REQUEST_CANCELLED, ORDER_REQUEST_CONFIRMED, ORDER_REQUEST_CONVERTED, SOMETHING_WENT_WRONG_MESSAGE } from "../../utils/constants"
import ProfileBase from "../common/permissions"
import { getApiErrorMessage, getOrderRequestPaymentStatusLabel, getOrderRequestStatusColorScheme, getOrderRequestStatusLabel } from "./helpers"
import { IConvertOrderRequestPayload, IOrderRequestFullRelated, OrderRequestStatus } from "./types"
import { SalePaymentChannel } from "../sales/types"

interface Props {
  orderRequest: IOrderRequestFullRelated
}

const OrderRequest = ({ orderRequest }: Props) => {
  const paymentChannelOptions = [
    { value: SalePaymentChannel.CASH, label: "Efectivo" },
    { value: SalePaymentChannel.BANK_TRANSFER, label: "Transferencia" },
    { value: SalePaymentChannel.QR, label: "QR" },
    { value: SalePaymentChannel.CARD, label: "Tarjeta" },
  ]
  const navigate = useNavigate()
  const dangerColor = useColorModeValue("red.600", "red.300")
  const convertModal = useDisclosure()
  const [isLoading, setIsLoading] = useState(false)
  const [paymentChannel, setPaymentChannel] = useState<SalePaymentChannel>(SalePaymentChannel.CASH)

  const { showMessage } = useMessage()
  const { checkRole } = useCheckRole()
  const { confirmOrderRequest } = useConfirmOrderRequest()
  const { cancelOrderRequest } = useCancelOrderRequest()
  const { convertOrderRequest } = useConvertOrderRequest()

  const orderRequestCreatedDatetime = new Date(
    String(orderRequest?.sortingDate ?? orderRequest?.createdAt),
  ).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })

  const canEdit = [
    OrderRequestStatus.DRAFT,
    OrderRequestStatus.CONFIRMED,
  ].includes(orderRequest.status as OrderRequestStatus)

  const handleConfirm = async () => {
    setIsLoading(true)

    try {
      await confirmOrderRequest(orderRequest._id ?? "")
      showMessage(
        ORDER_REQUEST_CONFIRMED,
        AlertStatus.Success,
        AlertColorScheme.Green,
      )
    } catch (error: unknown) {
      showMessage(
        getApiErrorMessage(error, SOMETHING_WENT_WRONG_MESSAGE),
        AlertStatus.Error,
        AlertColorScheme.Red,
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async () => {
    setIsLoading(true)

    try {
      await cancelOrderRequest(orderRequest._id ?? "")
      showMessage(
        ORDER_REQUEST_CANCELLED,
        AlertStatus.Success,
        AlertColorScheme.Red,
      )
    } catch (error: unknown) {
      showMessage(
        getApiErrorMessage(error, SOMETHING_WENT_WRONG_MESSAGE),
        AlertStatus.Error,
        AlertColorScheme.Red,
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleConvert = async () => {
    setIsLoading(true)

    try {
      const response = await convertOrderRequest({
        orderRequestId: orderRequest._id ?? "",
        payload: {
          paymentChannel,
          business: orderRequest.business?._id,
          discount: Number(orderRequest.discount ?? 0),
        } as IConvertOrderRequestPayload,
      })

      showMessage(
        ORDER_REQUEST_CONVERTED,
        AlertStatus.Success,
        AlertColorScheme.Green,
      )
      convertModal.onClose()

      const convertedSale = response?.data?.convertedSale
      if (convertedSale !== undefined) {
        navigate(`/sales/${String(convertedSale)}/details`)
        return
      }

      navigate(`/orderRequests/${orderRequest._id}/details`)
    } catch (error: unknown) {
      showMessage(
        getApiErrorMessage(error, SOMETHING_WENT_WRONG_MESSAGE),
        AlertStatus.Error,
        AlertColorScheme.Red,
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <article className="order-row record">
        <strong>#{orderRequest.orderCode ?? "—"}<small>{orderRequestCreatedDatetime}</small></strong>
        <span>{orderRequest.client?.name}</span>
        <span><Badge colorScheme={getOrderRequestStatusColorScheme(orderRequest.status as OrderRequestStatus)}>{getOrderRequestStatusLabel(orderRequest.status as OrderRequestStatus)}</Badge></span>
        <span><small>Total</small>{money.format(Number(orderRequest.total ?? 0))}</span>
        <span title={getOrderRequestPaymentStatusLabel(orderRequest.paymentStatus)}><small>Cobrado</small>{money.format(Number(orderRequest.paidAmount ?? 0))}</span>
        <span><small>Saldo</small>{money.format(Number(orderRequest.pendingAmount ?? Math.max(0, Number(orderRequest.total ?? 0) - Number(orderRequest.paidAmount ?? 0))))}</span>
        <div className="record-actions">
          <Menu placement="bottom-end" isLazy>
            <MenuButton as={ActionMenuButton} aria-label="Acciones del pedido" boxSize="38px"
              bg="appAccentSoft" color="appAccent" borderColor="appBorder" isLoading={isLoading}
              _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
            <Portal>
              <MenuList minW="12rem" p={1.5} bg="appSurfaceAlt" borderColor="appBorder"
                borderRadius="xl" boxShadow="xl"
                sx={{ "& [role=menuitem]": { bg: "transparent", borderRadius: "md", minH: "40px", fontWeight: 500 },
                  "& [role=menuitem]:is(:hover,:focus)": { bg: "appAccentSoft" } }}>
                <MenuItem icon={<ViewIcon />} onClick={() => navigate(`/orderRequests/${orderRequest._id}/details`)}>
                  Ver detalle
                </MenuItem>
                {canEdit && (
                  <MenuItem icon={<EditIcon />} onClick={() => navigate(`/orderRequests/${orderRequest._id}/edit`)}>
                    Editar pedido
                  </MenuItem>
                )}
                {orderRequest.status === OrderRequestStatus.DRAFT && (
                  <MenuItem icon={<CheckIcon />} onClick={handleConfirm}>Confirmar pedido</MenuItem>
                )}
                {orderRequest.status === OrderRequestStatus.CONFIRMED && Number(orderRequest.pendingAmount ?? 0) === 0 && (
                  <MenuItem icon={<RepeatIcon />} onClick={convertModal.onOpen}>Convertir a venta</MenuItem>
                )}
                {checkRole(ProfileBase.orderRequests.cancel) && canEdit && (
                  <>
                    <MenuDivider my={1} borderColor="appBorder" />
                    <MenuItem icon={<NotAllowedIcon />} color={dangerColor} onClick={handleCancel}>Cancelar pedido</MenuItem>
                  </>
                )}
              </MenuList>
            </Portal>
          </Menu>
        </div>
      </article>
      <Modal isOpen={convertModal.isOpen} onClose={convertModal.onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Convertir pedido a venta</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb={3}>Seleccioná el canal de cobro para la venta.</Text>
            <Select
              value={paymentChannel}
              onChange={(event) => setPaymentChannel(event.target.value as SalePaymentChannel)}
            >
              {paymentChannelOptions.map((currentPaymentChannel) => (
                <option key={currentPaymentChannel.value} value={currentPaymentChannel.value}>
                  {currentPaymentChannel.label}
                </option>
              ))}
            </Select>
            <Text mt={3} color="gray.600" fontSize="sm">
              El método de pago se registrará como Contado por defecto.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={convertModal.onClose}>
              Cancelar
            </Button>
            <Button colorScheme="purple" onClick={handleConvert} isLoading={isLoading}>
              Convertir
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}

export default OrderRequest
