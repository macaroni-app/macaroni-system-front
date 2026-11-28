import { useVariantAttributes } from "../../hooks/useVariantAttributes"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import VariantAttribute from "./VariantAttribute"
import { IVariantAttribute } from "./types"

export default function VariantAttributes() {
  const query = useVariantAttributes({})

  return <CatalogList title="Atributos de variante" addLabel="Nuevo atributo" searchLabel="Buscar atributo"
    permissions={ProfileBase.variantAttributes} columns={["Atributo", "Estado"]}
    records={query.data as IVariantAttribute[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => record.name}
    renderRow={record => <VariantAttribute key={record._id} variantAttribute={record} />} />
}
