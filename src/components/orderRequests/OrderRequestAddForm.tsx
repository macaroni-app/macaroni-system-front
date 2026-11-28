import { zodResolver } from "@hookform/resolvers/zod"
import { AddIcon, DeleteIcon } from "@chakra-ui/icons"
import {
  Button,
  Card,
  CardBody,
  Input,
  FormLabel,
  FormErrorMessage,
  FormControl,
  Heading,
  IconButton,
  Switch,
  Textarea,
  Text,
  Stack,
} from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form"
import { IClient } from "../clients/types"
import SaleVariantPicker from "../sales/SaleVariantPicker"
import { getVariantSelectionCurrentQuantity, getVariantSelectionExpectedQuantity } from "../../utils/variants"
import Loading from "../common/Loading"
import { IPaymentMethod } from "../paymentMethods/types"
import { IProductFullRelated, IProductItemFullRelated, ProductItemSelectionType } from "../products/types"
import { IAssetVariant } from "../assetVariants/types"
import MyInput from "../ui/inputs/MyInput"
import MySelect from "../ui/inputs/MySelect"
import { calculateOrderRequestSubtotal, calculateOrderRequestTotal } from "./helpers"
import { orderRequestSchema } from "./orderRequestSchema"
import { IOrderRequestFullRelated, IOrderRequestLessRelated, OrderRequestStatus } from "./types"

interface Props {
  onSubmit: SubmitHandler<IOrderRequestLessRelated>
  onCancelOperation: () => void
  orderRequestToUpdate?: IOrderRequestFullRelated
  products?: IProductFullRelated[]
  productItems?: IProductItemFullRelated[]
  assetVariants?: IAssetVariant[]
  clients?: IClient[]
  paymentMethods?: IPaymentMethod[]
  isLoading: boolean
}

const orderMoney = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 0, maximumFractionDigits: 2 })

const OrderRequestAddForm = ({
  onSubmit,
  onCancelOperation,
  orderRequestToUpdate,
  isLoading,
  products,
  productItems,
  assetVariants,
  clients,
  paymentMethods,
}: Props) => {
  const isReadOnly = [
    OrderRequestStatus.CANCELLED,
    OrderRequestStatus.CONVERTED,
  ].includes(orderRequestToUpdate?.status as OrderRequestStatus)
  const shouldShowInitialPaymentFields =
    orderRequestToUpdate?._id === undefined ||
    (orderRequestToUpdate.payments?.length ?? 0) === 0

  const [paymentEnabled, setPaymentEnabled] = useState(true)
  const { register, unregister, formState, handleSubmit, control, watch, setValue, reset } =
    useForm<IOrderRequestLessRelated>({
      resolver: zodResolver(orderRequestSchema),
      defaultValues: {
        isRetail: false,
        total: undefined,
        discount: 0,
        initialPaymentAmount: undefined,
        initialPaymentMethod: "",
        initialPaymentNote: "",
        items: [{ product: "", quantity: 1, variantSelections: [] }],
      },
    })

  useEffect(() => {
    reset({
      isRetail: orderRequestToUpdate?.isRetail ?? false,
      total: orderRequestToUpdate?.total,
      discount: Number(orderRequestToUpdate?.discount ?? 0),
      client: orderRequestToUpdate?.client?._id ?? "",
      items:
        orderRequestToUpdate?.items?.map((item) => ({
          id: item._id,
          product: item.product?._id,
          quantity: Number(item.quantity ?? 1),
          variantSelections: (item.variantSelections ?? []).map(
            (variantSelection) => ({
              id: variantSelection.id,
              productItem:
                typeof variantSelection.productItem === "string"
                  ? variantSelection.productItem
                  : variantSelection.productItem?._id,
              assetVariant:
                typeof variantSelection.assetVariant === "string"
                  ? variantSelection.assetVariant
                  : variantSelection.assetVariant?._id,
              quantity: Number(variantSelection.quantity ?? 0),
            }),
          ),
        })) ?? [{ product: "", quantity: 1, variantSelections: [] }],
      initialPaymentAmount: undefined,
      initialPaymentMethod: "",
      initialPaymentNote: "",
    })
  }, [orderRequestToUpdate, reset])

  const orderRequest = watch()
  const subtotal = calculateOrderRequestTotal(orderRequest.items, products, orderRequest.isRetail, 0) || 0
  const total = calculateOrderRequestTotal(orderRequest.items, products, orderRequest.isRetail, orderRequest.discount) || 0
  const paid = (Number(orderRequestToUpdate?.paidAmount) || 0) + (Number(orderRequest.initialPaymentAmount) || 0)

  const { fields, remove, append, replace } = useFieldArray({
    name: "items",
    control,
  })

  useEffect(() => {
    const items =
      orderRequestToUpdate?.items?.map((item) => ({
        id: item._id,
        product: item.product?._id ?? "",
        quantity: Number(item.quantity ?? 1),
        variantSelections: (item.variantSelections ?? []).map(
          (variantSelection) => ({
            id: variantSelection.id,
            productItem:
              typeof variantSelection.productItem === "string"
                ? variantSelection.productItem
                : variantSelection.productItem?._id,
            assetVariant:
              typeof variantSelection.assetVariant === "string"
                ? variantSelection.assetVariant
                : variantSelection.assetVariant?._id,
            quantity: Number(variantSelection.quantity ?? 0),
          }),
        ),
      })) ?? [{ product: "", quantity: 1, variantSelections: [] }]

    replace(items)
  }, [orderRequestToUpdate?.items, replace])

  const requirementsFor = (productId?: string) => (productItems ?? []).filter(item =>
    productId && (typeof item.product === "string" ? item.product : item.product?._id) === productId &&
    item.selectionType === ProductItemSelectionType.VARIANT_SELECTION)

  const submitOrder = handleSubmit(data => {
    for (const [index, item] of (data.items ?? []).entries()) {
      const incomplete = requirementsFor(item.product).find(requirement => {
        const required = getVariantSelectionExpectedQuantity(requirement, item.quantity)
        const selected = getVariantSelectionCurrentQuantity(item.variantSelections, requirement._id)
        return Math.abs(required - selected) > 1e-8
      })
      if (incomplete) {
        document.getElementById(`order-variants-${index}-${incomplete._id}`)
          ?.querySelector<HTMLElement>(".sale-flavors")?.focus()
        return
      }
    }
    return onSubmit(data)
  })

  return (
    <>
      {isLoading && <Loading />}
      {!isLoading && (
        <Stack spacing={5} mt={6} mb={10}>
          <header><Text color="appAccent" fontWeight="bold">Macaroni</Text>
          <Heading as="h1" size={{ base: "lg", md: "xl" }}>{orderRequestToUpdate?._id ? "Editar pedido" : "Nuevo pedido"}</Heading></header>
          <form className="order-entry" noValidate onSubmit={submitOrder}>
            <Card variant="outline">
              <CardBody className="order-entry-head">
                <MySelect field="client" label="Cliente" placeholder="Buscar cliente" isRequired
                  register={register} formState={formState} control={control} data={clients} isDisabled={isReadOnly} />
                <fieldset className="price-mode">
                  <legend>Mayorista / Minorista</legend>
                  {[false, true].map(retail => (
                    <label key={String(retail)}>
                      <input type="radio" name="price-mode" checked={Boolean(orderRequest.isRetail) === retail}
                        disabled={isReadOnly} onChange={() => setValue("isRetail", retail, { shouldDirty: true })} />
                      {retail ? "Minorista" : "Mayorista"}
                    </label>
                  ))}
                </fieldset>
              </CardBody>
            </Card>

            <Card variant="outline" aria-label="Productos del pedido">
              <CardBody>
                <div className="order-line order-line-head" aria-hidden="true">
                  <span>Producto</span><span>Cantidad</span><span>Subtotal</span>
                </div>
                {fields.map((field, index) => (
                  <div key={field.id} className="order-line-group">
                    <div className="order-line">
                      <MySelect field={`items.${index}.product`} label="Producto" placeholder="Buscar producto"
                        data={products} formState={formState} register={register} control={control}
                        isRequired isDisabled={isReadOnly} onValueChange={product => {
                          if (product !== orderRequest.items?.[index]?.product) {
                            setValue(`items.${index}.variantSelections`, [], { shouldDirty: true })
                          }
                        }} />
                      <MyInput field={`items.${index}.quantity`} type="number" label="Cantidad" placeholder="Cantidad"
                        formState={formState} register={register} isDisabled={isReadOnly} />
                      <div className="order-line-subtotal"><small>Subtotal</small>
                        {orderMoney.format(calculateOrderRequestSubtotal(orderRequest.items?.at(index), products,
                          orderRequest.isRetail, orderRequest.discount))}
                      </div>
                      <IconButton type="button" aria-label={`Eliminar producto ${index + 1}`} icon={<DeleteIcon />}
                        variant="ghost" colorScheme="red" isDisabled={isReadOnly || fields.length === 1}
                        onClick={() => remove(index)} />
                    </div>
                    {requirementsFor(orderRequest.items?.[index]?.product).map(requirement => (
                      <div key={requirement._id} id={`order-variants-${index}-${requirement._id}`}>
                        <SaleVariantPicker requirement={requirement} readOnly={isReadOnly}
                          lineQuantity={Number(orderRequest.items?.[index]?.quantity || 0)}
                          variants={assetVariants ?? []} selections={orderRequest.items?.[index]?.variantSelections ?? []}
                          onChange={next => setValue(`items.${index}.variantSelections`, next, { shouldDirty: true })} />
                      </div>
                    ))}
                  </div>
                ))}
                {!isReadOnly && (
                  <Button color="appAccent" borderColor="appAccent" mt={3} type="button" variant="outline" leftIcon={<AddIcon />} size="sm"
                    onClick={() => append({ product: "", quantity: 1, variantSelections: [] })}>
                    Agregar producto
                  </Button>
                )}
              </CardBody>
            </Card>

            <Card as="aside" className="order-summary" aria-label="Resumen del pedido" variant="outline">
              <CardBody>
                <div className="order-summary-row"><span>Subtotal</span><b>{orderMoney.format(subtotal)}</b></div>
                <FormControl className="order-summary-row order-discount">
                  <FormLabel htmlFor="discount">Descuento (%)</FormLabel>
                  <Input id="discount" type="number" isDisabled={isReadOnly}
                    {...register("discount", { setValueAs: value => Number(value || 0) })} />
                </FormControl>
                <div className="order-summary-row order-entry-total">Total <strong>{orderMoney.format(total)}</strong></div>
                {shouldShowInitialPaymentFields && !isReadOnly && (
                  <section className="order-payment">
                    <FormControl display="flex" alignItems="center" gap={2}>
                      <Switch id="enable-initial-payment" colorScheme="purple" isChecked={paymentEnabled}
                        onChange={event => {
                          setPaymentEnabled(event.target.checked)
                          if (!event.target.checked) {
                            unregister(["initialPaymentAmount", "initialPaymentMethod", "initialPaymentNote"])
                          }
                        }} />
                      <FormLabel htmlFor="enable-initial-payment" m={0}>Pago inicial (opcional)</FormLabel>
                    </FormControl>
                    {paymentEnabled && <Stack mt={3} spacing={3}>
                      <FormControl isInvalid={Boolean(formState.errors.initialPaymentAmount)}>
                        <FormLabel htmlFor="initialPaymentAmount">Monto</FormLabel>
                        <Input id="initialPaymentAmount" type="number" placeholder="$ 0" {...register("initialPaymentAmount", {
                          setValueAs: value => value === "" || value == null ? undefined : Number(value),
                        })} />
                        <FormErrorMessage>{formState.errors.initialPaymentAmount?.message}</FormErrorMessage>
                      </FormControl>
                      <MySelect field="initialPaymentMethod" inputId="initialPaymentMethod" label="Método de pago" placeholder="Elegir método"
                        register={register} control={control} formState={formState} data={paymentMethods} />
                      <FormControl>
                        <FormLabel htmlFor="initialPaymentNote">Observación (opcional)</FormLabel>
                        <Textarea id="initialPaymentNote" rows={2} {...register("initialPaymentNote")} />
                      </FormControl>
                    </Stack>}
                  </section>
                )}
                <div className="order-payment-balances">
                  <div className="order-summary-row">Cobrado <b>{orderMoney.format(paid)}</b></div>
                  <div className="order-summary-row">Saldo <b>{orderMoney.format(Math.max(0, total - paid))}</b></div>
                </div>
                <div className="order-summary-actions">
                  <Button type="button" variant="outline" onClick={onCancelOperation}>Cancelar</Button>
                  {!isReadOnly && <Button type="submit" colorScheme="brand">Guardar pedido</Button>}
                </div>
              </CardBody>
            </Card>
          </form>
        </Stack>
      )}
    </>
  )
}

export default OrderRequestAddForm
