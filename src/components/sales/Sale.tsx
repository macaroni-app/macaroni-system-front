import { useState } from "react";
import { NotAllowedIcon, ViewIcon } from "@chakra-ui/icons";

import {
  GridItem,
  Icon,
  Text,
  Popover,
  PopoverTrigger,
  Button,
  Portal,
  PopoverContent,
  Divider,
  PopoverBody,
  VStack,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Badge,
} from "@chakra-ui/react";

import { useNavigate } from "react-router-dom";

import { useMessage } from "../../hooks/useMessage";
// import { useDeleteSale } from "../../hooks/useDeleteSale"
// import { useDeleteManySaleItem } from "../../hooks/useDeleteManySaleItem"

// import { format } from "date-fns"
// import { es } from "date-fns/locale"

// types
import {
  CONCEPT_TYPE_AFIP,
  INVOICE_TYPE_AFIP,
  ISaleFullRelated,
  ISaleItemFullRelated,
  POINT_OF_SALE_AFIP,
  // ISaleItemPreview,
  SalePaymentChannel,
  SaleStatus,
} from "./types";

import { SALE_CANCELLED } from "../../utils/constants";
import { AlertColorScheme, AlertStatus } from "../../utils/enums";

import { useAdjustManyInventory } from "../../hooks/useAdjustManyInventory";
import { useNewManyInventoryTransaction } from "../../hooks/useNewManyInventoryTransaction";
import { useNewInvoice } from "../../hooks/useGenerateInvoice";
import { IInventoryFullRelated } from "../inventories/types";
import {
  IInventoryTransactionLessRelated,
  TransactionReason,
  TransactionType,
} from "../inventoryTransactions/types";
import { IProductItemFullRelated } from "../products/types";
import { useEditSale } from "../../hooks/useEditSale";

import { useCheckRole } from "../../hooks/useCheckRole";
import ProfileBase from "../common/permissions";

import { IInvoice } from "../afip/types";
import { AxiosError } from "axios";
import ActionMenuButton from "../common/ActionMenuButton";

import { getPaymentChannelConfig } from "./paymentChannelConfig";

interface Props {
  sale: ISaleFullRelated;
  inventories: IInventoryFullRelated[];
  productItems: IProductItemFullRelated[];
  loadSaleItems: (id: string) => Promise<ISaleItemFullRelated[]>;
  inventoriesByAsset?: Map<string, IInventoryFullRelated>;
  inventoriesByAssetVariant?: Map<string, IInventoryFullRelated>;
}

const Sale = ({
  sale,
  inventories,
  productItems,
  loadSaleItems,
  inventoriesByAsset,
  inventoriesByAssetVariant,
}: Props) => {
  const navigate = useNavigate();
  const popover = useDisclosure();
  const cancelModal = useDisclosure();

  const { checkRole } = useCheckRole();

  const sellerName = [sale.createdBy?.firstName, sale.createdBy?.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  const paymentChannelConfig = getPaymentChannelConfig(sale.paymentChannel);

  const saleCreatedDatetime = new Date(
    String(sale?.sortingDate),
  ).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const [isLoadingInvoice, setIsLoadingInvoice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { editSale } = useEditSale();
  // const { deleteSale } = useDeleteSale()
  // const { deleteManySaleItem } = useDeleteManySaleItem()
  const { showMessage } = useMessage();

  const { generateInvoice } = useNewInvoice();

  // const handleEdit = () => {
  //   navigate(`${sale._id}/edit`)
  // }

  const handleDetails = () => {
    navigate(`/sales/${sale._id}/details`);
  };

  const handleGenerateInvoice = async () => {
    setIsLoadingInvoice(true);

    if (sale.status === "CANCELLED") {
      showMessage(
        "No se puede facturar porque la venta ya está anulada",
        AlertStatus.Error,
        AlertColorScheme.Red,
      );
      setIsLoadingInvoice(false);
      popover.onClose();
      return;
    }

    let invoice: IInvoice = {
      sale: sale._id,
      documentType: sale?.client?.documentType,
      documentNumber: sale.client?.documentNumber,
      concept: CONCEPT_TYPE_AFIP.PRODUCTOS,
      invoiceType: INVOICE_TYPE_AFIP.FACTURA_C,
      totalAmount: sale.total,
      pointOfSale: POINT_OF_SALE_AFIP.ONE,
      condicionIVAReceptorId: sale.client?.condicionIVAReceptorId,
    };

    try {
      let response = await generateInvoice(invoice);
      if (response.status === 201) {
        const saleUpdatedResponse = await editSale({
          saleId: sale._id !== undefined ? sale?._id : "",
          saleToUpdate: {
            isBilled: true,
          },
        });

        if (
          saleUpdatedResponse.isUpdated &&
          saleUpdatedResponse.status === 200
        ) {
          showMessage(
            `${response.message} - CAE: ${response.invoice_details.cae}`,
            AlertStatus.Success,
            AlertColorScheme.Green,
          );
          popover.onClose();
        }
      }
    } catch (error: unknown) {
      const err = error as AxiosError;
      if (err.response) {
        let er = err.response.data as { status: number; message: string };
        if (er.status === 400) {
          showMessage(er.message, AlertStatus.Error, AlertColorScheme.Red);
          console.log(err);
        }
        popover.onClose();
      }
    } finally {
      setIsLoadingInvoice(false);
    }
  };

  const { adjustManyInventory } = useAdjustManyInventory();
  const { addNewManyInventoryTransaction } = useNewManyInventoryTransaction();

  const handleDelete = async () => {
    if (sale.status === "CANCELLED") {
      showMessage(
        "Ya esta anulada la venta",
        AlertStatus.Error,
        AlertColorScheme.Red,
      );
      cancelModal.onClose();
      return;
    }

    if (sale.isBilled === true) {
      showMessage(
        "No se puede anular, ya fue facturada la venta",
        AlertStatus.Error,
        AlertColorScheme.Red,
      );
      cancelModal.onClose();
      return;
    }

    setIsLoading(true);
    try {
      if (!sale._id) throw new Error("Falta el identificador de la venta");
      const saleItemsFiltered = await loadSaleItems(sale._id);
      const assetQuantityByAssetId = new Map<string, number>();
      const assetQuantityByAssetVariantId = new Map<
        string,
        { quantity: number; assetId?: string }
      >();

      productItems.forEach((productItem) => {
        saleItemsFiltered?.forEach((saleItem) => {
          if (saleItem.product?._id !== productItem.product?._id) return;

          if (productItem.selectionType === "VARIANT_SELECTION") {
            const relevantSelections = (
              saleItem.variantSelections ?? []
            ).filter((variantSelection) => {
              const currentProductItemId =
                typeof variantSelection.productItem === "string"
                  ? variantSelection.productItem
                  : variantSelection.productItem?._id;

              return currentProductItemId === productItem._id;
            });

            relevantSelections.forEach((variantSelection) => {
              const assetVariantId =
                typeof variantSelection.assetVariant === "string"
                  ? variantSelection.assetVariant
                  : variantSelection.assetVariant?._id;
              const assetId =
                typeof productItem.baseAsset === "string"
                  ? productItem.baseAsset
                  : productItem.baseAsset?._id;

              if (!assetVariantId) return;

              const previousValue =
                assetQuantityByAssetVariantId.get(assetVariantId);

              assetQuantityByAssetVariantId.set(assetVariantId, {
                quantity:
                  Number(previousValue?.quantity ?? 0) +
                  Number(variantSelection.quantity ?? 0),
                assetId: previousValue?.assetId ?? assetId,
              });
            });

            return;
          }

          const assetId = productItem.asset?._id;
          if (!assetId) return;

          assetQuantityByAssetId.set(
            assetId,
            Number(assetQuantityByAssetId.get(assetId) ?? 0) +
              Number(productItem.quantity ?? 0) *
                Number(saleItem.quantity ?? 0),
          );
        });
      });

      const inventoryAdjustments: Array<{
        id?: string;
        asset?: string;
        assetVariant?: string;
        quantityDelta: number;
      }> = [];
      const oldInventories: IInventoryFullRelated[] = inventories;

      assetQuantityByAssetId.forEach((value, key) => {
        const inv = inventoriesByAsset?.get(String(key));
        if (!inv) return;

        inventoryAdjustments.push({
          id: inv._id,
          asset: inv.asset?._id,
          quantityDelta: Number(value),
        });
      });

      assetQuantityByAssetVariantId.forEach((value, key) => {
        const inv = inventoriesByAssetVariant?.get(String(key));
        if (!inv) return;

        inventoryAdjustments.push({
          id: inv._id,
          asset: value.assetId ?? inv.asset?._id,
          assetVariant: inv.assetVariant?._id,
          quantityDelta: Number(value.quantity),
        });
      });

      const adjustInventoryResponse =
        inventoryAdjustments.length > 0
          ? await adjustManyInventory(inventoryAdjustments)
          : undefined;

      const updatedInventories = adjustInventoryResponse?.data?.updated ?? [];
      const updatedInventoryById = new Map<string, any>();

      updatedInventories.forEach((inventoryUpdated: any) => {
        if (inventoryUpdated.id) {
          updatedInventoryById.set(
            String(inventoryUpdated.id),
            inventoryUpdated,
          );
        }
      });

      const inventoryTransactions: IInventoryTransactionLessRelated[] = [];

      assetQuantityByAssetId.forEach((value, key) => {
        inventoryTransactions.push({
          asset: key,
          affectedAmount: value,
          transactionType: TransactionType.UP,
          transactionReason: TransactionReason.ADJUSTMENT,
        });
      });

      assetQuantityByAssetVariantId.forEach((value, key) => {
        inventoryTransactions.push({
          asset: value.assetId,
          assetVariant: key,
          affectedAmount: value.quantity,
          transactionType: TransactionType.UP,
          transactionReason: TransactionReason.ADJUSTMENT,
        });
      });

      inventoryTransactions.forEach((inventoryTransaction) => {
        inventoryAdjustments.forEach((adj) => {
          if (
            inventoryTransaction.asset === adj.asset &&
            inventoryTransaction.assetVariant === adj.assetVariant
          ) {
            const oldInv = inventoriesByAsset?.get(String(adj.asset));
            const oldVariantInv = adj.assetVariant
              ? inventoriesByAssetVariant?.get(String(adj.assetVariant))
              : undefined;
            const updatedInv = adj.id
              ? updatedInventoryById.get(String(adj.id))
              : undefined;

            inventoryTransaction.oldQuantityAvailable =
              updatedInv?.oldQuantityAvailable ??
              oldVariantInv?.quantityAvailable ??
              oldInv?.quantityAvailable;
            inventoryTransaction.currentQuantityAvailable =
              updatedInv?.currentQuantityAvailable ??
              updatedInv?.quantityAvailable ??
              (oldVariantInv?.quantityAvailable ??
                oldInv?.quantityAvailable ??
                0) + adj.quantityDelta;
            inventoryTransaction.unitCost =
              oldVariantInv?.assetVariant?.costPrice ??
              oldInv?.asset?.costPrice;
          }
        });
      });

      if (inventoryTransactions.length > 0) {
        await addNewManyInventoryTransaction(inventoryTransactions);
      }

      const response = await editSale({
        saleId: sale._id !== undefined ? sale?._id : "",
        saleToUpdate: {
          status: SaleStatus.CANCELLED,
          client: sale.client?._id,
          paymentMethod: sale.paymentMethod?._id,
          costTotal: sale.costTotal,
          total: sale.total,
          isRetail: sale.isRetail,
        },
      });

      if (response.isUpdated && response.status === 200) {
        showMessage(
          SALE_CANCELLED,
          AlertStatus.Success,
          AlertColorScheme.Purple,
        );
        cancelModal.onClose();
        return;
      }

      showMessage(
        "No se pudo anular la venta.",
        AlertStatus.Error,
        AlertColorScheme.Red,
      );
    } catch (error) {
      console.error(error);
      showMessage(
        "No se pudo anular la venta. Revisá el stock o intentá nuevamente.",
        AlertStatus.Error,
        AlertColorScheme.Red,
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {sale && (
        <GridItem minW={0}>
          <article className="sale-row record">
            <div>
              <span>{saleCreatedDatetime}</span>
              <Text mt={1} fontSize="xs" color="appMutedText">
                Vendedor: {sellerName || "Sin registrar"}
              </Text>
            </div>
            <div>
              <strong>{sale.client?.name}</strong>
              <Text
                display="flex"
                alignItems="center"
                gap={1.5}
                mt={1}
                fontSize="xs"
                fontWeight="medium"
                color={sale.isBilled ? "appAccent" : "appMutedText"}
              >
                <Icon
                  viewBox="0 0 24 24"
                  boxSize={4}
                  flexShrink={0}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 3h14v18l-2.4-1.5-2.3 1.5-2.3-1.5-2.3 1.5-2.3-1.5L5 21z M8.5 7h7" />
                  <path
                    d={sale.isBilled ? "m8.5 13 2.3 2.3 4.7-5" : "M9 13h6"}
                  />
                </Icon>
                {sale.isBilled ? "Facturada" : "Sin facturar"}
              </Text>
            </div>
            <span className="sale-channel">
              <Icon
                viewBox="0 0 24 24"
                boxSize="1.12em"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={paymentChannelConfig.path} />
              </Icon>
              {paymentChannelConfig.label}
            </span>
            <span>
              <Badge
                colorScheme={sale.status === "CANCELLED" ? "red" : "green"}
              >
                {sale.status === "CANCELLED" ? "Cancelada" : "Pagada"}
              </Badge>
            </span>
            <strong>
              <small>Total</small>
              {Number(sale.total ?? 0).toLocaleString("es-AR", {
                style: "currency",
                currency: "ARS",
                minimumFractionDigits: 0,
              })}
            </strong>
            <div className="record-actions">
              {checkRole(ProfileBase.sales.viewActions) && (
                <Popover
                  placement="bottom-end"
                  isOpen={popover.isOpen}
                  onOpen={popover.onOpen}
                  onClose={popover.onClose}
                >
                  <PopoverTrigger>
                    <ActionMenuButton
                      ariaLabel="Acciones de la venta"
                      boxSize="38px"
                      bg="appAccentSoft"
                      color="appAccent"
                      borderColor="appBorder"
                      _hover={{ borderColor: "appAccent" }}
                      _expanded={{ borderColor: "appAccent" }}
                    />
                  </PopoverTrigger>
                  <Portal>
                    <PopoverContent
                      width="208px"
                      bg="appSurfaceAlt"
                      borderColor="appBorder"
                      borderRadius="xl"
                      boxShadow="xl"
                    >
                      <PopoverBody p={1.5}>
                        <VStack spacing={0} align="stretch">
                          {checkRole(ProfileBase.sales.view) && (
                            <Button
                              variant="ghost"
                              justifyContent="start"
                              leftIcon={<ViewIcon />}
                              onClick={handleDetails}
                            >
                              Ver detalles
                            </Button>
                          )}
                          {checkRole(ProfileBase.sales.invoice) && (
                            <Button
                              variant="ghost"
                              justifyContent="start"
                              leftIcon={
                                <Icon
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={1.7}
                                  aria-hidden="true"
                                >
                                  <rect
                                    x="5"
                                    y="3"
                                    width="14"
                                    height="18"
                                    rx="2"
                                  />
                                  <path d="M8 8h8 M8 12h8 M8 16h5" />
                                </Icon>
                              }
                              onClick={handleGenerateInvoice}
                              isLoading={isLoadingInvoice}
                              loadingText="Generando..."
                            >
                              Generar factura
                            </Button>
                          )}
                          {checkRole(ProfileBase.sales.cancel) && (
                            <>
                              <Divider my={1} borderColor="appBorder" />
                              <Button
                                variant="ghost"
                                colorScheme="red"
                                justifyContent="start"
                                leftIcon={<NotAllowedIcon />}
                                onClick={() => {
                                  popover.onClose();
                                  cancelModal.onOpen();
                                }}
                              >
                                Anular venta
                              </Button>
                            </>
                          )}
                        </VStack>
                      </PopoverBody>
                    </PopoverContent>
                  </Portal>
                </Popover>
              )}
            </div>
          </article>
          <Modal
            closeOnOverlayClick={false}
            size={{ base: "xs", md: "lg" }}
            isOpen={cancelModal.isOpen}
            onClose={cancelModal.onClose}
            isCentered
          >
            <ModalOverlay />
            <ModalContent>
              <ModalHeader>Anular venta</ModalHeader>
              <ModalCloseButton />
              <ModalBody>
                <Text>
                  ¿Estás seguro de anular la venta{" "}
                  <Text fontWeight={"bold"} as={"span"}>
                    {sale.client?.name}?
                  </Text>
                </Text>
              </ModalBody>
              <ModalFooter>
                <Button
                  isLoading={isLoading}
                  colorScheme="red"
                  mr={3}
                  onClick={() => handleDelete()}
                >
                  Anular
                </Button>
                <Button
                  isDisabled={isLoading}
                  onClick={cancelModal.onClose}
                  variant="ghost"
                >
                  Cancelar
                </Button>
              </ModalFooter>
            </ModalContent>
          </Modal>
        </GridItem>
      )}
    </>
  );
};

export default Sale;
