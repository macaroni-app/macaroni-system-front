import "./BulkEntry.css";
import { useMemo, useState } from "react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// types
import {
  IInventoryTransactionLessRelatedBulk,
  TransactionReason,
  TransactionType,
} from "./types";
import { inventoryTransactionBulkSchema } from "./inventoryTransactionSchema";

import {
  Select, Input, Text,
  Button,
  Heading,
  Flex,
  SimpleGrid,
  IconButton,
  TableContainer,
  Table,
  Thead,
  Tr,
  Th,
  Tbody,
  Td,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
} from "@chakra-ui/react";

import { AddIcon, DeleteIcon } from "@chakra-ui/icons";

// components
import Loading from "../common/Loading";
import MySelect from "../ui/inputs/MySelect";
import { InventoryOption } from "./InventoryTransactionForm";

const pesos = new Intl.NumberFormat("es-AR", {
  style: "currency", currency: "ARS", minimumFractionDigits: 0, maximumFractionDigits: 2,
});

const typeOptions = [
      { _id: "UP", name: "Entrada" },
      { _id: "DOWN", name: "Salida" },
  ];

const reasonOptions = [
      { _id: "BUY", name: "Compra" },
      { _id: "SELL", name: "Venta" },
      { _id: "RETURN", name: "Devolución" },
      { _id: "ADJUSTMENT", name: "Ajuste" },
      { _id: "DONATION", name: "Donación" },
      { _id: "DEFEATED", name: "Vencido" },
      { _id: "LOSS", name: "Pérdida" },
      { _id: "INTERNAL_USAGE", name: "Uso interno" },
  ];


interface Props {
  onSubmit: SubmitHandler<IInventoryTransactionLessRelatedBulk>;
  onCancelOperation: () => void;
  isEditing: boolean;
  isLoading: boolean;
  inventoryOptions: (InventoryOption & { quantityAvailable?: number; unitCost?: number })[];
}

const InventoryTransactionAddBulkForm = ({
  onSubmit,
  onCancelOperation,
  isLoading,
  inventoryOptions,
}: Props) => {
  const { register, formState, handleSubmit, control, watch, setValue, getFieldState } =
    useForm<IInventoryTransactionLessRelatedBulk>({
      resolver: zodResolver(inventoryTransactionBulkSchema),
      defaultValues: {
        inventoryTransactions: [
          {
            asset: "",
            affectedAmount: undefined,
            transactionType: TransactionType.UP,
            transactionReason: TransactionReason.BUY,
          },
        ],
      },
    });

  const { isOpen, onOpen, onClose } = useDisclosure();

  const inventoryTransactions = watch();

  const { fields, remove, append } = useFieldArray({
    name: "inventoryTransactions",
    control,
  });

  const [defaults, setDefaults] = useState({transactionType:TransactionType.UP, transactionReason:TransactionReason.BUY});
  const [editingId, setEditingId] = useState<string>();
  const rows = inventoryTransactions.inventoryTransactions ?? [];
  const optionsById = useMemo(() => new Map(inventoryOptions.map(option => [option._id, option])), [inventoryOptions]);
  const purchaseLines = rows.map(row => {
    if (!row.asset || row.transactionType !== TransactionType.UP || row.transactionReason !== TransactionReason.BUY) return;
    const unitCost = optionsById.get(row.asset)?.unitCost;
    const quantity = Number.isFinite(row.affectedAmount) && Number(row.affectedAmount) >= 0 ? row.affectedAmount : undefined;
    const cents = unitCost != null && Number.isFinite(unitCost) && quantity != null
      ? Math.round(unitCost * quantity * 100) : undefined;
    return { unitCost, quantity, cents };
  });
  const totalCents = purchaseLines.reduce((sum, line) => sum + (line?.cents ?? 0), 0);
  const purchaseUnits = purchaseLines.reduce((sum, line) => sum + (line?.quantity ?? 0), 0);
  const partial = purchaseLines.some(line => line && line.cents == null);
  const summary = <div className="bulk-purchase-summary" aria-live="polite">
    <span>{partial ? "Total parcial de compra" : "Total de compra"} <strong>{pesos.format(totalCents / 100)}</strong></span>
    <small>{purchaseUnits.toLocaleString("es-AR")} {purchaseUnits === 1 ? "unidad de compra" : "unidades de compra"}</small>
  </div>;
  const changes = new Map<string, number>();
  for (const row of rows) {
    if (!row.asset || !Number.isFinite(row.affectedAmount) || Number(row.affectedAmount) < 0) continue;
    const delta = Number(row.affectedAmount) * (row.transactionType === TransactionType.DOWN ? -1 : 1);
    changes.set(row.asset, (changes.get(row.asset) ?? 0) + delta);
  }

  const ready = rows.filter(row => row.asset && Number.isFinite(row.affectedAmount) && Number(row.affectedAmount) >= 0).length;
  const saveLabel = `Guardar ${ready} ${ready === 1 ? "movimiento" : "movimientos"}`;

  function changeDefault<K extends keyof typeof defaults>(key: K, value: typeof defaults[K]) {
    setDefaults(previous => ({ ...previous, [key]: value }));
    rows.forEach((row, index) => {
      const path = `inventoryTransactions.${index}.${key}` as const;
      if (!row.asset && !Number.isFinite(row.affectedAmount) && !getFieldState(path).isDirty) {
        setValue(path, value);
      }
    });
  }

  return (
    <>
      {isLoading && <Loading />}
      {!isLoading && (
        <section className="bulk-entry">
          <Heading as="h1" className="bulk-title">Carga masiva de transacciones</Heading>
          <form onSubmit={handleSubmit(() => onOpen())}>
              <div className="bulk-defaults">
                <strong>Aplicar a filas nuevas</strong>
                <label>Movimiento
                  <Select value={defaults.transactionType} onChange={e => changeDefault("transactionType", e.target.value as TransactionType)}>
                    {typeOptions.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                  </Select>
                </label>
                <label>Motivo
                  <Select value={defaults.transactionReason} onChange={e => changeDefault("transactionReason", e.target.value as TransactionReason)}>
                    {reasonOptions.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                  </Select>
                </label>
              </div>
              <div className="bulk-lines">
                <div className="bulk-entry-grid bulk-cols" aria-hidden="true"><span>Inventario</span><span>Cantidad</span><span>Stock tras guardar</span><span>Motivo</span><span className="bulk-amount">Subtotal compra</span></div>
              {fields.map((field, index) => {
                const purchase = purchaseLines[index];
                const row = rows[index]
                const before = row?.asset ? optionsById.get(row.asset)?.quantityAvailable : undefined;
                const change = row?.asset ? changes.get(row.asset) : undefined;
                const hasPreview = before != null && change != null && Number.isFinite(row?.affectedAmount) && Number(row?.affectedAmount) >= 0;
                const prefix = `inventoryTransactions.${index}` as const
                const editing = editingId === field.id
                return <div key={field.id} className="bulk-item">
                  <div className="bulk-entry-grid">
                    <div className="bulk-inventory">
                      <MySelect field={`${prefix}.asset`} inputId={`inventory-${field.id}`}
                        register={register} control={control} formState={formState}
                        data={inventoryOptions} label="Inventario" placeholder="Buscar insumo o variante" isRequired
                        noOptionsMessage="Sin inventarios disponibles" />
                      {purchase && <Text fontSize="xs" color="appMutedText" mt={1}>
                        {purchase.unitCost != null ? pesos.format(purchase.unitCost) + " / unidad" : "Costo pendiente"}
                      </Text>}
                    </div>
                    <label className="bulk-quantity"><span>Cantidad</span><Input type="number" min={0} step="any" required
                      {...register(`${prefix}.affectedAmount`, {valueAsNumber:true})} /></label>
                    <div className="bulk-stock" aria-live="polite">
                      <small>Stock tras guardar</small>
                      {hasPreview ? <span>{before.toLocaleString("es-AR")} → <strong>{(before + change).toLocaleString("es-AR")}</strong></span> : "—"}
                    </div>
                    <Text alignSelf="center" fontSize="sm">
                      {row?.transactionType !== defaults.transactionType && typeOptions.find(o => o._id === row?.transactionType)?.name + " · "}{reasonOptions.find(o => o._id === row?.transactionReason)?.name}
                    </Text>
                    <div className="bulk-amount"><small>Subtotal compra</small>
                      {purchase?.cents != null ? pesos.format(purchase.cents / 100) : "—"}
                    </div>
                    <Button type="button" variant="ghost" colorScheme="brand" aria-expanded={editing}
                      onClick={() => setEditingId(editing ? undefined : field.id)}>{editing ? "Listo" : "Cambiar"}</Button>
                  </div>
                  {editing && <SimpleGrid className="bulk-exceptions" columns={{base:1,md:3}} spacing={3}>
                    <label>Movimiento de la fila<Select {...register(`${prefix}.transactionType`)}>
                      {typeOptions.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                    </Select></label>
                    <label>Motivo de la fila<Select {...register(`${prefix}.transactionReason`)}>
                      {reasonOptions.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
                    </Select></label>
                    {fields.length > 1 && <IconButton type="button" variant="ghost" icon={<DeleteIcon />}
                      aria-label={`Quitar fila ${index + 1}`} onClick={() => remove(index)} />}
                  </SimpleGrid>}
                </div>
              })}
              </div>
              <Flex className="bulk-footer" gap={3} wrap="wrap" justify="space-between">
                <Button type="button" variant="outline" leftIcon={<AddIcon />} onClick={() => append({asset:"", ...defaults})}>Agregar insumo</Button>
                {summary}
              </Flex>
              <Flex className="bulk-save-actions" gap={2} wrap="wrap" justify="flex-end">
                  <Button type="button" variant="ghost" onClick={onCancelOperation}>Cancelar</Button>
                  <Button type="submit" colorScheme="brand" isDisabled={!ready || ready !== fields.length}>{saveLabel}</Button>
              </Flex>
                  <Modal size={"xl"} isOpen={isOpen} onClose={onClose}>
                    <ModalOverlay />
                    <ModalContent>
                      <ModalHeader>¿Estás seguro de guardar?</ModalHeader>
                      <ModalCloseButton />
                      <ModalBody>
                        {inventoryTransactions.inventoryTransactions.at(0)
                          ?.asset !== "" && (
                          <TableContainer>
                            <Table variant="simple">
                              <Thead>
                                <Tr>
                                  <Th>Inventario</Th>
                                  <Th>Tipo</Th>
                                  <Th>Motivo</Th>
                                  <Th isNumeric>Cantidad</Th>
                                </Tr>
                              </Thead>
                              <Tbody>
                                {inventoryTransactions.inventoryTransactions.map(
                                  (inventoryTransaction, index) => {
                                    return (
                                      <Tr key={fields[index].id}>
                                        <Td>
                                          {
                                            inventoryOptions?.find(
                                              (inventoryOption) =>
                                                inventoryOption._id ===
                                                inventoryTransaction.asset,
                                            )?.name
                                          }
                                        </Td>
                                        <Td>
                                          {
                                            typeOptions.find(
                                              (transaction) =>
                                                transaction?._id ===
                                                inventoryTransaction?.transactionType,
                                            )?.name
                                          }
                                        </Td>
                                        <Td>
                                          {
                                            reasonOptions.find(
                                              (transaction) =>
                                                transaction?._id ===
                                                inventoryTransaction?.transactionReason,
                                            )?.name
                                          }
                                        </Td>
                                        <Td isNumeric>
                                          {String(
                                            inventoryTransaction?.affectedAmount,
                                          ) === "NaN"
                                            ? ""
                                            : String(
                                                inventoryTransaction?.affectedAmount,
                                              )}
                                        </Td>
                                      </Tr>
                                    );
                                  },
                                )}
                              </Tbody>
                            </Table>
                          </TableContainer>
                        )}
                        {summary}
                      </ModalBody>

                      <ModalFooter>
                        <Button
                          mr={3}
                          isLoading={isLoading}
                          onClick={handleSubmit(onSubmit)}
                          colorScheme="purple"
                          variant="solid"
                        >
                          Sí, seguro
                        </Button>
                        <Button onClick={onClose} variant="ghost">
                          Cancelar
                        </Button>
                      </ModalFooter>
                    </ModalContent>
                  </Modal>

          </form>
        </section>
      )}
    </>
  );
};

export default InventoryTransactionAddBulkForm;
