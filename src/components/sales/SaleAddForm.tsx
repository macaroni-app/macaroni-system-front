import "./SaleEntry.css";
import { getPaymentChannelConfig } from "./paymentChannelConfig";
import { getLineSubtotal, applySaleDiscount } from "./saleAmounts";
// libs
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// types
import { ISaleLessRelated, ISaleFullRelated, SalePaymentChannel } from "./types";

import { saleSchema } from "./saleSchema";

import { Button, Card, CardBody, Heading, Stack, Text, IconButton, Icon, Input } from "@chakra-ui/react";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";

// components
import Loading from "../common/Loading";
import MyInput from "../ui/inputs/MyInput";
import MySelect from "../ui/inputs/MySelect";
import {
  IProductFullRelated,
  IProductItemFullRelated,
  ProductItemSelectionType,
} from "../products/types";
import { IClient } from "../clients/types";
import { IPaymentMethod } from "../paymentMethods/types";
import { IAssetVariant } from "../assetVariants/types";
import SaleVariantPicker from "./SaleVariantPicker";
import {
  getVariantSelectionCurrentQuantity,
  getVariantSelectionExpectedQuantity,
} from "../../utils/variants";

interface Props {
  onSubmit: SubmitHandler<ISaleLessRelated>;
  onCancelOperation: () => void;
  saleToUpdate?: ISaleFullRelated;
  products?: IProductFullRelated[];
  productItems?: IProductItemFullRelated[];
  assetVariants?: IAssetVariant[];
  clients?: IClient[];
  paymentMethods?: IPaymentMethod[];
  isLoading: boolean;
}

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  minimumFractionDigits: 0,
  currency: "ARS",
});

function CashChange({ total }: { total: number }) {
  const [received, setReceived] = useState("");
  const amount = received.trim();
  // Accept Argentine currency notation, including optional thousands separators.
  const valid = /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(amount);
  const receivedCents = Math.round(Number(amount.replace(/\./g, "").replace(",", ".")) * 100);
  const invalid = amount !== "" && (!valid || !Number.isSafeInteger(receivedCents));
  const difference = receivedCents - Math.round((total + Number.EPSILON) * 100);
  const showResult = amount !== "" && !invalid && Number.isFinite(total) && total >= 0;

  return <Stack mb={4} spacing={2}>
    <label htmlFor="cash-received">Efectivo recibido (opcional)</label>
    <Input id="cash-received" type="text" inputMode="decimal" autoComplete="off"
      placeholder="Ej. 10.000" value={received} onChange={event => setReceived(event.target.value)}
      aria-invalid={invalid} aria-describedby="cash-change-result" />
    <div id="cash-change-result" role="status" aria-live="polite" aria-atomic="true">
      {invalid && <Text>Ingresá un importe en pesos, por ejemplo 10.000,50.</Text>}
      {showResult && <div className="sale-entry-pair">
        <strong>{difference < 0 ? "Falta cobrar" : "Vuelto"}</strong>
        <strong>{currencyFormatter.format(Math.abs(difference) / 100)}</strong>
      </div>}
    </div>
  </Stack>;
}

const SaleFormAdd = ({
  onSubmit,
  onCancelOperation,
  saleToUpdate,
  isLoading,
  products,
  productItems,
  assetVariants,
  clients,
  paymentMethods,
}: Props) => {
  const [expandedIndex, setExpandedIndex] = useState(0);

  const { register, formState, handleSubmit, control, watch, setValue } =
    useForm<ISaleLessRelated>({
      resolver: zodResolver(saleSchema),
      defaultValues: {
        isRetail: saleToUpdate?.isRetail ?? true,
        total: undefined,
        discount: 0,
        client:
          saleToUpdate?.client?._id ||
          clients?.filter((client) => client.name === "Consumidor Final").at(0)
            ?._id,
        paymentMethod:
          saleToUpdate?.paymentMethod?._id ||
          paymentMethods?.filter((pm) => pm.name === "Contado").at(0)?._id,
        paymentChannel: saleToUpdate?.paymentChannel ?? SalePaymentChannel.CASH,
        saleItems: [{ product: "", quantity: 1, variantSelections: [] }],
      },
    });

  useEffect(() => {
    const defaultClientId = clients?.find(
      (client) => client.name === "Consumidor Final",
    )?._id;

    if (!saleToUpdate?._id && defaultClientId && !watch("client")) {
      setValue("client", defaultClientId, {
        shouldDirty: false,
        shouldTouch: false,
      });
    }
  }, [clients, saleToUpdate?._id, setValue, watch]);

  useEffect(() => {
    const defaultPaymentMethodId = paymentMethods?.find(
      (paymentMethod) => paymentMethod.name === "Contado",
    )?._id;

    if (
      !saleToUpdate?._id &&
      defaultPaymentMethodId &&
      !watch("paymentMethod")
    ) {
      setValue("paymentMethod", defaultPaymentMethodId, {
        shouldDirty: false,
        shouldTouch: false,
      });
    }
  }, [paymentMethods, saleToUpdate?._id, setValue, watch]);

  const sale = watch();

  const { fields, remove, append, update } = useFieldArray({
    name: "saleItems",
    control,
  });

  const productItemRequirementsByProductId = useMemo(() => {
    const requirements = new Map<string, IProductItemFullRelated[]>();

    (productItems ?? []).forEach((productItem) => {
      const currentProductId =
        typeof productItem.product === "string"
          ? productItem.product
          : productItem.product?._id;

      if (!currentProductId) {
        return;
      }

      const currentItems = requirements.get(currentProductId) ?? [];
      currentItems.push(productItem);
      requirements.set(currentProductId, currentItems);
    });

    return requirements;
  }, [productItems]);

  useEffect(() => {
    if (expandedIndex > Math.max(fields.length - 1, 0)) {
      setExpandedIndex(Math.max(fields.length - 1, 0));
    }
  }, [expandedIndex, fields.length]);

  const focusElement = (elementId: string) => {
    requestAnimationFrame(() => {
      const nextElement = document.getElementById(elementId) as
        | HTMLInputElement
        | null;
      nextElement?.focus();
    });
  };

  const getProductInputId = (index: number) => `sale-item-product-${index}`;
  const getQuantityInputId = (index: number) => `sale-item-quantity-${index}`;
  const getVariantInputPrefix = (index: number) => `sale-item-${index}`;

  const getVariantRequirements = (productId?: string) => {
    if (!productId) {
      return [];
    }

    return (productItemRequirementsByProductId.get(productId) ?? []).filter(
      (productItem) =>
        (productItem.selectionType ?? ProductItemSelectionType.FIXED) ===
        ProductItemSelectionType.VARIANT_SELECTION,
    );
  };

  const hasVariantRequirements = (index: number) =>
    getVariantRequirements(sale.saleItems?.at(index)?.product).length > 0;

  const isVariantSelectionComplete = (index: number) => {
    const currentSaleItem = sale.saleItems?.at(index);
    const currentProductId = currentSaleItem?.product;
    const currentVariantSelections = currentSaleItem?.variantSelections;
    const currentLineQuantity = Number(currentSaleItem?.quantity ?? 0);
    const variantRequirements = getVariantRequirements(currentProductId);

    if (variantRequirements.length === 0) {
      return true;
    }

    return variantRequirements.every((productItem) => {
      const productItemId = productItem._id;
      const expectedQuantity = getVariantSelectionExpectedQuantity(
        productItem,
        currentLineQuantity,
      );
      const currentQuantity = getVariantSelectionCurrentQuantity(
        currentVariantSelections,
        productItemId,
      );

      return currentQuantity === expectedQuantity && expectedQuantity > 0;
    });
  };

  const focusFirstVariantField = (index: number) => {
    requestAnimationFrame(() => {
      document.getElementById(getVariantInputPrefix(index))
        ?.querySelector<HTMLElement>(".sale-flavors")?.focus();
    });
  };

  const submitSale = handleSubmit((data) => {
    const incomplete = (data.saleItems ?? []).findIndex((_, index) => !isVariantSelectionComplete(index));
    if (incomplete >= 0) {
      setExpandedIndex(incomplete);
      focusFirstVariantField(incomplete);
      return;
    }
    return onSubmit(data);
  });

  const moveToNextItem = (index: number) => {
    const nextIndex = index + 1;

    if (nextIndex < fields.length) {
      setExpandedIndex(nextIndex);
      focusElement(getProductInputId(nextIndex));
      return;
    }

    append({ product: "", quantity: 1, variantSelections: [] });
    setExpandedIndex(fields.length);
    setTimeout(() => {
      focusElement(getProductInputId(fields.length));
    }, 0);
  };

  const closeCurrentItem = (index: number) => {
    if (hasVariantRequirements(index) && !isVariantSelectionComplete(index)) {
      focusFirstVariantField(index);
      return;
    }

    moveToNextItem(index);
  };

  const productsById = useMemo(() => new Map(products?.map(p => [p._id, p])), [products]);
  const lineSubtotals = (sale.saleItems ?? []).map(item =>
    getLineSubtotal(productsById.get(item.product), item.quantity, sale.isRetail));
  const subtotal = lineSubtotals.reduce((sum, amount) => sum + amount, 0);
  const total = applySaleDiscount(subtotal, sale.discount);
  const units = (sale.saleItems ?? []).reduce((sum, item) => sum + (item.product ? Number(item.quantity || 0) : 0), 0);
  const selectProps = { register, control, formState, noOptionsMessage: "Sin resultados" };

  const handleRemoveItem = (index: number) => {
    const nextIndex = index > 0 ? index - 1 : 0;

    remove(index);
    setExpandedIndex((currentExpandedIndex) => {
      if (currentExpandedIndex === index) {
        return Math.max(0, index - 1);
      }

      if (currentExpandedIndex > index) {
        return currentExpandedIndex - 1;
      }

      return currentExpandedIndex;
    });

    setTimeout(() => {
      focusElement(getQuantityInputId(nextIndex));
    }, 0);
  };

  const handleAppendItem = () => {
    append({ product: "", quantity: 1, variantSelections: [] });
    setExpandedIndex(fields.length);
    setTimeout(() => {
      focusElement(getProductInputId(fields.length));
    }, 0);
  };


  return (
    <>
      {isLoading && <Loading />}
      {!isLoading && (
        <Stack spacing={5} mt={6} mb={10}>
          <Heading as="h1" size={{ base: "lg", md: "xl" }}>Nueva venta</Heading>
          <form
            noValidate
            onSubmit={submitSale}
            onKeyDownCapture={(event) => {
              if ((event.key === "Delete" || event.key === "Backspace") && event.altKey) {
                if (expandedIndex >= 0 && fields.length > 1) {
                  event.preventDefault();
                  event.stopPropagation();
                  handleRemoveItem(expandedIndex);
                }
                return;
              }

              if (event.key === "Enter" && event.ctrlKey) {
                event.preventDefault();
                event.stopPropagation();
                void submitSale();
                return;
              }

              if (event.key === "F4") {
                event.preventDefault();
                event.stopPropagation();
                handleAppendItem();
                return;
              }

              if (event.key === "F8") {
                event.preventDefault();
                event.stopPropagation();
                onCancelOperation();
                return;
              }

              if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement && event.target.type === "button")) {
                event.preventDefault();
              }
            }}
          >
            <div className="sale-entry-layout">
              <Card variant="outline"><CardBody>
                <div className="sale-entry-top">
                  <MySelect {...selectProps} field="client" inputId="sale-client" label="Cliente"
                    placeholder="Buscar cliente" data={clients} isRequired />
                  <fieldset><legend>Tipo de precio</legend>
                    <div className="sale-segment">
                      {[true, false].map(retail => <label key={String(retail)}>
                        <input type="radio" name="price-mode" checked={Boolean(sale.isRetail) === retail}
                          onChange={() => setValue("isRetail", retail, { shouldDirty: true })} />
                        {retail ? "Minorista" : "Mayorista"}
                      </label>)}
                    </div>
                  </fieldset>
                </div>
                <div className="sale-entry-lines">
                  <div className="sale-entry-columns sale-entry-head" aria-hidden="true">
                    <span>Producto</span><span>Cantidad</span><span>Subtotal</span>
                  </div>
                  {fields.map((field, index) => {
                    const item = sale.saleItems?.[index];
                    return <div key={field.id} className="sale-entry-line" onFocus={() => setExpandedIndex(index)}>
                      <div className="sale-entry-columns">
                        <MySelect {...selectProps} field={`saleItems.${index}.product`}
                          inputId={getProductInputId(index)} label="Producto" placeholder="Buscar producto" data={products} isRequired
                          onValueChange={value => {
                            if (value !== item?.product) setValue(`saleItems.${index}.variantSelections`, []);
                            focusElement(getQuantityInputId(index));
                          }} />
                        <MyInput register={register} formState={formState} field={`saleItems.${index}.quantity`}
                          inputId={getQuantityInputId(index)} label="Cantidad" type="number" placeholder="Cantidad"
                          onKeyDown={event => {
                            if (event.key === "Enter" && !event.ctrlKey) {
                              event.preventDefault();
                              closeCurrentItem(index);
                            }
                          }} />
                        <span className="sale-entry-amount">{currencyFormatter.format(lineSubtotals[index] || 0)}</span>
                        <IconButton type="button" variant="ghost" size="sm" aria-label={`Quitar producto ${index + 1}`}
                          isDisabled={fields.length === 1 && !item?.product}
                          onClick={() => fields.length === 1 ? update(index, { product: "", quantity: 1, variantSelections: [] }) : handleRemoveItem(index)}
                          icon={<DeleteIcon />} />
                      </div>
                      <div id={getVariantInputPrefix(index)}>
                        {getVariantRequirements(item?.product).map(requirement => (
                          <SaleVariantPicker key={requirement._id} requirement={requirement}
                            lineQuantity={Number(item?.quantity || 0)} variants={assetVariants ?? []}
                            selections={item?.variantSelections ?? []}
                            onChange={next => setValue(`saleItems.${index}.variantSelections`, next, { shouldDirty: true })} />
                        ))}
                      </div>
                    </div>;
                  })}
                  <Button type="button" variant="ghost" colorScheme="brand" leftIcon={<AddIcon />} onClick={handleAppendItem}>Agregar producto</Button>
                </div>
              </CardBody></Card>
              <Card as="aside" variant="outline" aria-label="Resumen de la venta"><CardBody>
                <div className="sale-entry-pair"><strong>Subtotal</strong><strong>{currencyFormatter.format(subtotal)}</strong></div>
                <div className="sale-entry-pair sale-entry-discount">
                  <label htmlFor="sale-discount">Descuento</label>
                  <span><Input id="sale-discount" type="number" min={0} max={100} {...register("discount", {setValueAs: value => value === "" ? 0 : Number(value)})} /> %</span>
                </div>
                {formState.errors.discount && <Text color="red.400">{formState.errors.discount.message}</Text>}
                <div className="sale-entry-payment">
                  <MySelect {...selectProps} field="paymentMethod" inputId="sale-method" label="Método de pago"
                    placeholder="Elegir método" data={paymentMethods} isRequired />
                  <fieldset><legend>Canal de cobro</legend>
                    <div className="sale-entry-channels">
                      {Object.values(SalePaymentChannel).map(channel => {
                        const { label, path } = getPaymentChannelConfig(channel);
                        return <label key={channel}><input type="radio" {...register("paymentChannel")} value={channel} />
                          <Icon viewBox="0 0 24 24" boxSize={5} fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true"><path d={path} /></Icon>
                          {label}
                        </label>;
                      })}
                    </div>
                  </fieldset>
                </div>
                <div className="sale-entry-pair sale-entry-total"><strong>Total</strong><strong>{currencyFormatter.format(total)}</strong></div>
                <Text mb={4} color="appMutedText">{units} {units === 1 ? "unidad" : "unidades"}</Text>
                {sale.paymentChannel === SalePaymentChannel.CASH && <CashChange total={total} />}
                <Stack spacing={2}><Button type="submit" colorScheme="brand">Registrar venta</Button>
                  <Button type="button" variant="outline" onClick={onCancelOperation}>Cancelar</Button></Stack>
              </CardBody></Card>
            </div>
          </form>
        </Stack>
      )}
    </>
  );
};

export default SaleFormAdd;
