import { useMemo, useState } from "react"
import { Box, Button, Card, CardBody, Flex, Heading, Input, Stack, Text, useColorModeValue } from "@chakra-ui/react"
import { Link } from "react-router-dom"
import type { IInventoryFullRelated } from "../inventories/types"
import { getInventoryDisplayName } from "../../utils/variants"

const quantityFormat = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 })
const pageSize = 6
const byName = new Intl.Collator("es")
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
type StockFilter = "Todos" | "Sin disponible" | "Reserva parcial"

export default function QuickInventoryReport({ inventories = [], failed, stockCost }: {
  inventories?: IInventoryFullRelated[]
  stockCost?: string
  failed: boolean
}) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<StockFilter>("Todos")
  const [limit, setLimit] = useState(pageSize)
  const unavailableColor = useColorModeValue(
    "#AD454F",
    "#F29AA6",
  )
  const { rows, counts } = useMemo(() => {
    const counts = { Todos: 0, "Sin disponible": 0, "Reserva parcial": 0 }
    const rows = inventories.filter(item => item.asset?.isActive).map(item => {
      const reserved = Number(item.quantityReserved ?? 0)
      const available = Number(item.quantityAvailable ?? 0) - reserved
      const group = available <= 0 ? "Sin disponible" : reserved > 0 ? "Reserva parcial" : "Libre"
      counts.Todos++
      if (group !== "Libre") counts[group]++
      const name = getInventoryDisplayName(item)
      const values = item.assetVariant?.values?.map(value => typeof value === "string" ? "" : value.name)
      const searchText = normalize([name, item.asset?.name, ...(values ?? [])].join(" "))
      return { id: item._id ?? item.id, name, available, group, searchText }
    }).sort((a, b) => b.available - a.available || byName.compare(a.name, b.name))
    return { rows, counts }
  }, [inventories])

  const matches = useMemo(() => {
    const words = normalize(search).trim().split(/\s+/).filter(Boolean)
    if (!words.length && filter === "Todos") return rows
    return rows.filter(row => (filter === "Todos" || row.group === filter) &&
      words.every(word => row.searchText.includes(word)))
  }, [rows, search, filter])
  const remaining = matches.length - limit

  return (
    <Card variant="outline" h="100%">
      <CardBody>
        <Stack spacing={4}>
          <Flex align="center" justify="space-between" gap={2} wrap="wrap">
            <Heading size="md">Stock disponible</Heading>
            {stockCost !== undefined && (
              <Box marginInlineStart={{ md: "auto" }}>
                <Text fontSize="xs" color="appMutedText">Costo total del stock</Text>
                <Text fontWeight="bold" sx={{ fontVariantNumeric: "tabular-nums" }}>{stockCost}</Text>
              </Box>
            )}
            <Button as={Link} to="/inventories" size="sm" variant="outline">Ver inventario</Button>
          </Flex>
          {failed ? <Text role="status">No se pudo cargar el stock.</Text> : !rows.length ? (
            <Text color="appMutedText">Todavía no hay existencias activas.</Text>
          ) : (
            <>
              <Input type="search" aria-label="Buscar insumo o variante" placeholder="Buscar insumo o variante"
                value={search} onChange={event => { setSearch(event.target.value); setLimit(pageSize) }} />
              <Flex gap={2} wrap="wrap" role="group" aria-label="Filtrar por disponibilidad">
                {(["Todos", "Sin disponible", "Reserva parcial"] as const).map(option => (
                  <Button key={option} size="sm" aria-pressed={option === filter}
                    colorScheme={option === filter ? "brand" : undefined} variant={option === filter ? "solid" : "outline"}
                    onClick={() => { setFilter(option); setLimit(pageSize) }}>
                    {option} · {counts[option]}
                  </Button>
                ))}
              </Flex>
              <Box>
                <Flex justify="space-between" gap={2} mb={2} color="appMutedText" fontSize="xs">
                  <Text>Mayor a menor</Text><Text>Disponible</Text>
                </Flex>
                {!matches.length && <Text role="status" py={2}>Sin coincidencias</Text>}
                {matches.slice(0, limit).map(row => (
                  <Flex key={row.id ?? row.name} justify="space-between" align="center" gap={3} py={2} borderTopWidth="1px" borderColor="appBorder">
                    <Text fontSize="sm" noOfLines={2} title={row.name}>{row.name}</Text>
                    <Text fontWeight="semibold" flexShrink={0} color={row.available <= 0 ? unavailableColor : "appText"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}>{quantityFormat.format(row.available)}</Text>
                  </Flex>
                ))}
                {remaining > 0 && (
                  <Button mt={2} size="sm" variant="outline" onClick={() => setLimit(current => current + pageSize)}>
                    Ver {Math.min(pageSize, remaining)} más
                  </Button>
                )}
              </Box>
            </>
          )}
        </Stack>
      </CardBody>
    </Card>
  )
}
