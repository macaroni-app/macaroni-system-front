import { useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { Input, InputGroup, InputLeftElement, Skeleton } from "@chakra-ui/react"
import { SearchIcon } from "@chakra-ui/icons"
import { useCheckRole } from "../../hooks/useCheckRole"
import NewRecordPanel from "./NewRecordPanel"
import WithoutResults from "./WithoutResults"
import "../assets/Assets.css"

interface Props<T> {
  title: string
  addLabel: string
  searchLabel: string
  columns: string[]
  permissions: { create: number[], viewActions: number[] }
  records?: T[]
  loading: boolean
  failed: boolean
  searchText: (record: T) => string | undefined
  renderRow: (record: T) => ReactNode
  filters?: ReactNode
}

export default function CatalogList<T>(props: Props<T>) {
  const { title, addLabel, searchLabel, permissions, records = [], filters } = props
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const { checkRole } = useCheckRole()
  const term = search.trim().toLocaleLowerCase()
  const visible = records.filter(record => (props.searchText(record) ?? "").toLocaleLowerCase().includes(term))

  return <section className="asset-list">
    <NewRecordPanel title={title} buttonLabel={addLabel} roles={permissions.create}
      handleAddRecord={() => navigate("add")} noRecords={visible.length}
      toolbar={<InputGroup className="asset-search">
        <InputLeftElement pointerEvents="none"><SearchIcon aria-hidden="true" /></InputLeftElement>
        <Input type="search" value={search} placeholder={searchLabel} aria-label={searchLabel}
          onChange={event => setSearch(event.target.value)} />
      </InputGroup>} />
    {filters}
    {props.loading ? <Skeleton height="8rem" /> : props.failed ? <p role="alert">No se pudo cargar la lista.</p>
      : visible.length ? <div className="asset-table">
        <table aria-label={title}>
          <thead><tr>{props.columns.map(label => <th scope="col" key={label}
            className={label === "Importe" ? "asset-cost" : undefined}>{label}</th>)}
            {checkRole(permissions.viewActions) && <th scope="col" aria-label="Acciones" />}
          </tr></thead>
          <tbody>{visible.map(props.renderRow)}</tbody>
        </table>
      </div> : <WithoutResults text={term ? "No se encontraron coincidencias." : "No hay registros para mostrar."} />}
  </section>
}
