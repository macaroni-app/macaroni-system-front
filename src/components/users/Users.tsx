import { useUsers } from "../../hooks/useUsers"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import User from "./User"
import { IUserFullRelated } from "./types"

export default function Users() {
  const query = useUsers({})

  return <CatalogList title="Usuarios" addLabel="Nuevo usuario" searchLabel="Buscar usuario"
    permissions={ProfileBase.users} columns={["Usuario", "Rol", "Estado"]}
    records={query.data as IUserFullRelated[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => [record.firstName, record.lastName, record.role?.name].join(" ")}
    renderRow={record => <User key={record._id} user={record} />} />
}
