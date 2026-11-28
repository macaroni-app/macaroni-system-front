import { useCategories } from "../../hooks/useCategories"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import Category from "./Category"
import { ICategory } from "./types"

export default function Categories() {
  const query = useCategories({})

  return <CatalogList title="Categorías" addLabel="Nueva categoría" searchLabel="Buscar categoría"
    permissions={ProfileBase.categories} columns={["Categoría", "Estado"]}
    records={query.data as ICategory[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => record.name}
    renderRow={record => <Category key={record._id} category={record} />} />
}
