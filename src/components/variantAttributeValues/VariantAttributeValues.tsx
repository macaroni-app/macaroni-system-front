import { useVariantAttributeValues } from "../../hooks/useVariantAttributeValues"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import VariantAttributeValue from "./VariantAttributeValue"
import { IVariantAttributeValue } from "./types"

export default function VariantAttributeValues() {
  const query = useVariantAttributeValues({})

  return <CatalogList title="Valores de variante" addLabel="Nuevo valor" searchLabel="Buscar valor"
    permissions={ProfileBase.variantAttributeValues} columns={["Valor", "Atributo", "Estado"]}
    records={query.data as IVariantAttributeValue[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => [record.name, typeof record.attribute === "string" ? record.attribute : record.attribute?.name].join(" ")}
    renderRow={record => <VariantAttributeValue key={record._id} variantAttributeValue={record} />} />
}
