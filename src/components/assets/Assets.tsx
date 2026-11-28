import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input, InputGroup, InputLeftElement, Skeleton } from "@chakra-ui/react"
import { SearchIcon } from "@chakra-ui/icons"
import { useAssets } from "../../hooks/useAssets"
import { useError } from "../../hooks/useError"
import { useCheckRole } from "../../hooks/useCheckRole"
import { IAssetFullCategory } from "./types"
import Asset from "./Asset"
import WithoutResults from "../common/WithoutResults"
import NewRecordPanel from "../common/NewRecordPanel"
import ProfileBase from "../common/permissions"
import "./Assets.css"

export default function Assets() {
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const { throwError } = useError()
  const { checkRole } = useCheckRole()
  const query = useAssets({})
  if (query.isError) {
    throwError(query.error)
    return null
  }
  if (query.isLoading) return <Skeleton mt={5} height="8rem" />

  const assets = (query.data ?? []) as IAssetFullCategory[]
  const term = search.trim().toLocaleLowerCase()
  const visible = assets.filter(asset => asset._id && (asset.name ?? "").toLocaleLowerCase().includes(term))
  return <section className="asset-list">
    <NewRecordPanel title="insumos" buttonLabel="Nuevo insumo" roles={ProfileBase.assets.create}
      noRecords={visible.length} handleAddRecord={() => navigate("add")}
      toolbar={<InputGroup className="asset-search">
        <InputLeftElement pointerEvents="none"><SearchIcon aria-hidden="true" /></InputLeftElement>
        <Input type="search" aria-label="Buscar insumo" placeholder="Buscar insumo"
          value={search} onChange={event => setSearch(event.target.value)} />
      </InputGroup>} />
    {visible.length > 0 ? <div className="asset-table"><table aria-label="Insumos">
      <thead><tr><th>Insumo</th><th>Categoría</th><th>Estado</th><th className="asset-cost">Costo</th>
        {checkRole(ProfileBase.assets.viewActions) && <th aria-label="Acciones" />}</tr></thead>
      <tbody>{visible.map(asset => <Asset key={asset._id} asset={asset} />)}</tbody>
    </table></div> : <WithoutResults text={assets.length ? "No se encontraron insumos." : "No hay insumos cargados."} />}
  </section>
}
