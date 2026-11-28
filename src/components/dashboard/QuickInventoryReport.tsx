import { useState } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons"
import { Box, Button, Card, CardBody, Flex, Heading, IconButton, SimpleGrid, Stack, Text, useColorModeValue } from "@chakra-ui/react"
import { Link } from "react-router-dom"
import type { IInventoryFullRelated } from "../inventories/types"
import { getInventoryDisplayName } from "../../utils/variants"

const quantityFormat = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 })
const pageSize = 4

export default function QuickInventoryReport({ inventories = [], failed, stockCost }: {
  inventories?: IInventoryFullRelated[]
  stockCost?: string
  failed: boolean
}) {
  const [requestedPage, setPage] = useState(0)
  const colors = useColorModeValue(
    ["#AD454F", "#986318", "#297761"],
    ["#F29AA6", "#EAC183", "#78CFB1"],
  )
  const rows = inventories.filter(item => item.asset?.isActive).map(item => {
    const reserved = Number(item.quantityReserved ?? 0)
    const available = Number(item.quantityAvailable ?? 0) - reserved
    return { id: item._id ?? item.id, name: getInventoryDisplayName(item), reserved, available }
  }).sort((a, b) => a.available - b.available || a.name.localeCompare(b.name, "es"))

  const lastPage = Math.max(0, Math.ceil(rows.length / pageSize) - 1)
  const page = Math.min(requestedPage, lastPage)
  const start = page * pageSize
  const end = Math.min(start + pageSize, rows.length)

  const unavailable = rows.filter(row => row.available <= 0).length
  const partiallyReserved = rows.filter(row => row.available > 0 && row.reserved > 0).length
  const groups = [
    { label: "Sin disponible", count: unavailable },
    { label: "Con reserva parcial", count: partiallyReserved },
    { label: "Libres", count: rows.length - unavailable - partiallyReserved },
  ]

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
              <SimpleGrid columns={3} spacing={2}>
                {groups.map((group, index) => (
                  <Box key={group.label}>
                    <Text fontSize="2xl" fontWeight="bold" color={colors[index]}>{group.count}</Text>
                    <Text fontSize="sm" color="appMutedText">{group.label}</Text>
                  </Box>
                ))}
              </SimpleGrid>
              <Flex h="7px" borderRadius="full" overflow="hidden" aria-hidden="true">
                {groups.map((group, index) => group.count > 0 && (
                  <Box key={group.label} flex={group.count} bg={colors[index]} />
                ))}
              </Flex>
              <Box>
                <Heading size="sm" mb={2}>Productos por disponibilidad</Heading>
                {rows.slice(start, end).map(row => (
                  <Flex key={row.id ?? row.name} justify="space-between" align="center" gap={3} py={2} borderTopWidth="1px" borderColor="appBorder">
                    <Text fontSize="sm" noOfLines={2} title={row.name}>{row.name}</Text>
                    <Text fontWeight="semibold" flexShrink={0} color={row.available <= 0 ? colors[0] : "appText"}
                      sx={{ fontVariantNumeric: "tabular-nums" }}>{quantityFormat.format(row.available)}</Text>
                  </Flex>
                ))}
                <Flex justify="space-between" align="center" gap={2} pt={2} borderTopWidth="1px" borderColor="appBorder">
                  <Text role="status" fontSize="sm" color="appMutedText">
                    {rows.length === 1 ? "1 producto" : `${start + 1}–${end} de ${rows.length} productos`}
                  </Text>
                  {lastPage > 0 && (
                    <Flex as="nav" aria-label="Páginas de stock" gap={1}>
                      <IconButton aria-label="Página anterior de stock" icon={<ChevronLeftIcon boxSize={5} />}
                        variant="outline" size={{ base: "md", md: "sm" }} isDisabled={page === 0} onClick={() => setPage(page - 1)} />
                      <IconButton aria-label="Página siguiente de stock" icon={<ChevronRightIcon boxSize={5} />}
                        variant="outline" size={{ base: "md", md: "sm" }} isDisabled={page === lastPage} onClick={() => setPage(page + 1)} />
                    </Flex>
                  )}
                </Flex>
              </Box>
            </>
          )}
        </Stack>
      </CardBody>
    </Card>
  )
}
