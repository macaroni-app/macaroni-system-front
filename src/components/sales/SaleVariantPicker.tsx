import { useState } from "react"
import { IAssetVariant } from "../assetVariants/types"
import { IProductItemFullRelated, IVariantSelection } from "../products/types"
import { getAllowedAssetVariantsForProductItem, getInventoryVariantLabel, getVariantSelectionExpectedQuantity } from "../../utils/variants"
import "./SaleVariantPicker.css"

interface Props {
  requirement: IProductItemFullRelated
  lineQuantity: number
  variants: IAssetVariant[]
  selections: IVariantSelection[]
  readOnly?: boolean
  onChange: (next: IVariantSelection[]) => void
}

const idOf = (value?: string | { _id?: string }) =>
  typeof value === "string" ? value : value?._id

export default function SaleVariantPicker({ requirement, lineQuantity, variants, selections, readOnly, onChange }: Props) {
  const [editing, setEditing] = useState(false)
  const [search, setSearch] = useState("")
  const choices = getAllowedAssetVariantsForProductItem(requirement, variants)
  const mine = selections.filter(row => idOf(row.productItem) === requirement._id)
  const required = getVariantSelectionExpectedQuantity(requirement, lineQuantity)
  const assigned = mine.reduce((sum, row) => sum + Number(row.quantity || 0), 0)
  const remaining = Number((required - assigned).toFixed(8))
  const complete = remaining === 0 && required > 0
  const base = typeof requirement.baseAsset === "object" ? requirement.baseAsset.name : requirement.asset?.name
  const label = (v: IAssetVariant) => getInventoryVariantLabel(v) || v.name || "Variante"
  const summary = mine.map(row => {
    const variant = variants.find(v => v._id === idOf(row.assetVariant))
    return (variant ? label(variant) : "Variante") + " × " + row.quantity
  }).join(" · ")

  function change(id: string, quantity: number) {
    const next = selections.filter(row => idOf(row.productItem) !== requirement._id || idOf(row.assetVariant) !== id)
    if (quantity > 0) next.push({ productItem: requirement._id, assetVariant: id, quantity })
    onChange(next)
    setEditing(false)
    setSearch("")
  }

  if (readOnly) return <div className="sale-flavor-summary">
    <span>{base && <strong>{base} · </strong>}{summary || "Sin variantes seleccionadas"}</span>
  </div>

  if (complete && !editing) return <div className="sale-flavor-summary">
    <span><b aria-hidden="true">✓</b> {summary}</span>
    <button type="button" onClick={() => setEditing(true)}>Cambiar</button>
  </div>

  const visible = choices.filter(v => label(v).toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  return <section className="sale-flavors" aria-label={base || "Variantes"} tabIndex={-1}>
    <strong>{base ? "Elegí las variantes de " + base : "Elegí las variantes"}</strong>
    <p aria-live="polite">{assigned} de {required || 0} elegidos · {remaining > 0 ? (remaining === 1 ? "Falta " : "Faltan ") + remaining : remaining < 0 ? "Quitá " + Math.abs(remaining) : complete ? "Completo" : "Ingresá la cantidad"}</p>
    {choices.length > 8 && <input type="search" aria-label="Buscar variante" placeholder="Buscar variante" value={search} onChange={e => setSearch(e.target.value)} />}
    <div className="sale-flavor-grid">{visible.map(v => {
      const id = v._id!
      const qty = mine.filter(row => idOf(row.assetVariant) === id).reduce((sum, row) => sum + Number(row.quantity), 0)
      const name = label(v)
      const add = () => change(id, qty + Math.min(1, remaining))
      return qty > 0 ? <div key={id} className="sale-flavor-step">
        <button type="button" aria-label={"Quitar " + name} onClick={() => change(id, Math.max(0, qty - 1))}>−</button>
        <span>{name} × {qty}</span>
        <button type="button" aria-label={"Agregar " + name} disabled={remaining <= 0} onClick={add}>+</button>
      </div> : <button type="button" key={id} disabled={remaining <= 0} onClick={add}>+ {name}</button>
    })}</div>
    {!visible.length && <p>{search ? "Sin coincidencias" : "Sin variantes disponibles"}</p>}
    {complete && <button type="button" onClick={() => setEditing(false)}>Listo</button>}
  </section>
}
