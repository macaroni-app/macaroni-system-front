import { useProductTypes } from "../../hooks/useProductTypes"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import ProductType from "./ProductType"
import { IProductTypeType } from "./types"

export default function ProductTypes() {
  const query = useProductTypes({})

  return <CatalogList title="Tipos de productos" addLabel="Nuevo tipo" searchLabel="Buscar tipo"
    permissions={ProfileBase.productTypes} columns={["Tipo", "Estado"]}
    records={query.data as IProductTypeType[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => record.name}
    renderRow={record => <ProductType key={record._id} productType={record} />} />
}
