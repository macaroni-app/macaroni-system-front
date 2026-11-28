import { usePaymentMethods } from "../../hooks/usePaymentMethods"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import PaymentMethod from "./PaymentMethod"
import { IPaymentMethod } from "./types"

export default function PaymentMethods() {
  const query = usePaymentMethods({})

  return <CatalogList title="Métodos de pago" addLabel="Nuevo método" searchLabel="Buscar método"
    permissions={ProfileBase.paymentMethods} columns={["Método", "Estado"]}
    records={query.data as IPaymentMethod[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => record.name}
    renderRow={record => <PaymentMethod key={record._id} paymentMethod={record} />} />
}
