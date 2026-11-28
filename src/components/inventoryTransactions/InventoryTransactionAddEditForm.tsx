import "./SingleTransaction.css";
import {
  Button,
  Card,
  CardBody,
  Heading,
} from "@chakra-ui/react";

// Components
import MyInput from "../ui/inputs/MyInput";
import Loading from "../common/Loading";
import MySelect from "../ui/inputs/MySelect";

// libs
import { zodResolver } from "@hookform/resolvers/zod";

// custom hook
import { SubmitHandler, useForm } from "react-hook-form";

// types
import {
  IInventoryTransactionFullRelated,
  IInventoryTransactionLessRelated,
  TransactionReason,
  TransactionType,
} from "./types";
import { inventoryTransactionSchema } from "./inventoryTransactionSchema";
import { IInventoryFullRelated } from "../inventories/types";
import { InventoryOption } from "./InventoryTransactionForm";

interface Props {
  onSubmit: SubmitHandler<IInventoryTransactionLessRelated>;
  onCancelOperation: () => void;
  inventoryTransactionToUpdate?: IInventoryTransactionFullRelated;
  isEditing: boolean;
  isLoading: boolean;
  inventoryOptions: InventoryOption[];
  inventories: IInventoryFullRelated[];
}

const InventoryTransactionAddEditForm = (props: Props) => {
  const {
    onSubmit,
    onCancelOperation,
    inventoryTransactionToUpdate,
    isEditing,
    isLoading,
    inventoryOptions,
    inventories,
  } = props;

  const selectedInventoryId = inventories?.find((inventory) => {
    const inventoryAssetVariantId = inventory.assetVariant?._id;
    const currentAssetVariantId = inventoryTransactionToUpdate?.assetVariant?._id;

    if (currentAssetVariantId && inventoryAssetVariantId === currentAssetVariantId) {
      return true;
    }

    if (!currentAssetVariantId) {
      return inventory.asset?._id === inventoryTransactionToUpdate?.asset?._id;
    }

    return false;
  })?._id;

  const { register, formState, handleSubmit, control, watch } =
    useForm<IInventoryTransactionLessRelated>({
      resolver: zodResolver(inventoryTransactionSchema),
      values: {
        asset: selectedInventoryId,
        affectedAmount:
          inventoryTransactionToUpdate?.affectedAmount || undefined,
        transactionType:
          inventoryTransactionToUpdate?.transactionType ||
          (isEditing ? undefined : TransactionType.UP),
        transactionReason:
          inventoryTransactionToUpdate?.transactionReason ||
          (isEditing ? undefined : TransactionReason.BUY),
      },
    });

  const getTransactinReasonOptions = () => {
    return [
      { _id: "BUY", name: "Compra" },
      { _id: "SELL", name: "Venta" },
      { _id: "RETURN", name: "Devolución" },
      { _id: "ADJUSTMENT", name: "Ajuste" },
      { _id: "DONATION", name: "Donación" },
      { _id: "DEFEATED", name: "Vencido" },
      { _id: "LOSS", name: "Pérdida" },
      { _id: "INTERNAL_USAGE", name: "Uso interno" },
    ];
  };

  const getNoOptionMessage = () => {
    if (inventoryOptions?.length === 0) {
      return "No hay inventarios cargados";
    }
    return "No hay datos";
  };

  const [asset, quantity, direction] = watch(["asset", "affectedAmount", "transactionType"]);
  const available = inventories?.find(inventory => inventory._id === asset)?.quantityAvailable;
  const showPreview = !isEditing && available != null && Number.isFinite(quantity) && Number(quantity) >= 0;
  const delta = direction === TransactionType.DOWN ? -Number(quantity) : Number(quantity);
  const selectProps = { formState, register, control, isRequired: true };

  if (isLoading) return <Loading />;

  return (
    <Card as="section" variant="outline" className="single-txn" my={5} maxW="52rem">
      <CardBody>
        <Heading as="h1" className="single-txn-title">
          {isEditing ? "Modificar transacción de inventario" : "Nueva transacción de inventario"}
        </Heading>
        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <div className="single-txn-fields">
            <MySelect {...selectProps} field="asset" inputId="txn-asset" label="Inventario"
              placeholder="Buscar insumo o variante" data={inventoryOptions}
              noOptionsMessage={getNoOptionMessage()} />
            <MyInput register={register} formState={formState} field="affectedAmount"
              type="number" placeholder="Cantidad" label="Cantidad" />
            <fieldset className="single-txn-direction">
              <legend>Movimiento</legend>
              <div>{[[TransactionType.UP, "Entrada"], [TransactionType.DOWN, "Salida"]].map(([value, label]) => (
                <label key={value}>
                  <input type="radio" {...register("transactionType")} value={value} />
                  <span aria-hidden="true">{value === TransactionType.UP ? "+" : "−"}</span> {label}
                </label>
              ))}</div>
            </fieldset>
            <MySelect {...selectProps} field="transactionReason" inputId="txn-reason" label="Motivo"
              placeholder="Elegir motivo" data={getTransactinReasonOptions()} noOptionsMessage="Sin coincidencias" />
          </div>
          {showPreview && <div className="single-txn-stock" aria-live="polite">
            <span>Stock disponible tras guardar</span>
            <strong>{Number(available).toLocaleString("es-AR")} → {(Number(available) + delta).toLocaleString("es-AR")}</strong>
          </div>}
          <div className="single-txn-actions">
            <Button type="button" variant="ghost" onClick={onCancelOperation}>Cancelar</Button>
            <Button type="submit" colorScheme="brand">{isEditing ? "Actualizar" : "Guardar transacción"}</Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );

};

export default InventoryTransactionAddEditForm;
