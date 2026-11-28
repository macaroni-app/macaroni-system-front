import { useBusinesses } from "../../hooks/useBusinesses"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import Business from "./Business"
import { IBusiness } from "./types"

export default function Businesses() {
  const query = useBusinesses({})

  return <CatalogList title="Negocios" addLabel="Nuevo negocio" searchLabel="Buscar negocio"
    permissions={ProfileBase.businesses} columns={["Negocio", "Estado"]}
    records={query.data as IBusiness[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => record.name}
    renderRow={record => <Business key={record._id} business={record} />} />
}
