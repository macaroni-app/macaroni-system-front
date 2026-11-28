import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Input, InputGroup, InputLeftElement, Skeleton } from "@chakra-ui/react"
import { SearchIcon } from "@chakra-ui/icons"
import { useAssetVariants } from "../../hooks/useAssetVariants"
import { useError } from "../../hooks/useError"
import { useCheckRole } from "../../hooks/useCheckRole"
import AssetVariant from "./AssetVariant"
import WithoutResults from "../common/WithoutResults"
import NewRecordPanel from "../common/NewRecordPanel"
import ProfileBase from "../common/permissions"
import "../assets/Assets.css"
import "./AssetVariants.css"

export default function AssetVariants() {
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const { throwError } = useError()
  const { checkRole } = useCheckRole()
  const query = useAssetVariants({})
  if (query.isError) {
    throwError(query.error)
    return null
  }
  if (query.isLoading) return <Skeleton mt={5} height="8rem" />

  const variants = query.data ?? []
  const term = search.trim().toLocaleLowerCase()
  const visible = variants.map(variant => {
    const baseName = typeof variant.baseAsset === "string" ? variant.baseAsset : variant.baseAsset?.name ?? ""
    const values = (variant.values ?? []).flatMap(value => {
      const name = typeof value === "string" ? value : value?.name
      return name ? [name] : []
    })
    return { variant, baseName, values }
  }).filter(({ variant, baseName, values }) =>
    [variant.name, baseName, ...values].some(text => text?.toLocaleLowerCase().includes(term))
  )
  return <section className="asset-list variant-list">
    <NewRecordPanel title="variantes de insumo" buttonLabel="Nueva variante" roles={ProfileBase.assetVariants.create}
      noRecords={visible.length} handleAddRecord={() => navigate("add")}
      toolbar={<InputGroup className="asset-search">
        <InputLeftElement pointerEvents="none"><SearchIcon aria-hidden="true" /></InputLeftElement>
        <Input type="search" aria-label="Buscar variante, base o valor" placeholder="Buscar variante, base o valor"
          value={search} onChange={event => setSearch(event.target.value)} />
      </InputGroup>} />
    {visible.length > 0 ? <div className="asset-table"><table aria-label="Variantes de insumo">
      <thead><tr><th>Variante</th><th>Insumo base</th><th>Valores</th><th>Estado</th>
        {checkRole(ProfileBase.assetVariants.viewActions) && <th aria-label="Acciones" />}</tr></thead>
      <tbody>{visible.map(({ variant, baseName, values }) => <AssetVariant key={variant._id} assetVariant={variant} baseName={baseName} values={values} />)}</tbody>
    </table></div> : <WithoutResults text={variants.length ? "No se encontraron variantes." : "No hay variantes de insumo cargadas."} />}
  </section>
}
