import {
  Button,
  Card,
  CardBody,
  Flex,
  Heading,
  Text,
} from "@chakra-ui/react"
import { useState } from "react"

import { useSaleItems } from "../../hooks/useSaleItems"
import { ISaleItemFullRelated } from "../sales/types"
import Loading from "../common/Loading"


type TopProductRecord = {
  productName: string
  quantity: number
  total: number
}

const maxVisibleItems = 10

const formatDate = (date: Date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

const getDateRange = (daysToRetrieve: number) => {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(endDate.getDate() - daysToRetrieve)

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  }
}

const getTopProductRecords = (
  saleItems: ISaleItemFullRelated[] = [],
): TopProductRecord[] => {
  const recordsByProductId = new Map<string, TopProductRecord>()

  saleItems.forEach((saleItem) => {
    const productId = saleItem.product?._id

    if (!productId) return

    const currentRecord = recordsByProductId.get(productId) ?? {
      productName: saleItem.product?.name ?? "Sin nombre",
      quantity: 0,
      total: 0,
    }

    currentRecord.quantity += Number(saleItem.quantity ?? 0)
    currentRecord.total += Number(saleItem.subtotal ?? 0)
    recordsByProductId.set(productId, currentRecord)
  })

  return Array.from(recordsByProductId.values())
    .sort((current, next) => next.quantity - current.quantity)
    .slice(0, maxVisibleItems)
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    minimumFractionDigits: 2,
    currency: "USD",
  }).format(amount)
}

const RangeButtons = ({
  setDaysToRetrieve,
}: {
  setDaysToRetrieve: (days: number) => void
}) => {
  return (
    <Flex gap={2} flexWrap="wrap" justifyContent="center" w="100%">
      <Button
        onClick={() => setDaysToRetrieve(30)}
        colorScheme="purple"
        variant="ghost"
      >
        30 días
      </Button>
      <Button
        onClick={() => setDaysToRetrieve(90)}
        colorScheme="purple"
        variant="ghost"
      >
        90 días
      </Button>
      <Button
        onClick={() => setDaysToRetrieve(180)}
        colorScheme="purple"
        variant="ghost"
      >
        180 días
      </Button>
    </Flex>
  )
}

const TopSoldProductsChart = () => {
  const [daysToRetrieve, setDaysToRetrieve] = useState<number>(30)
  const rangeDate = getDateRange(daysToRetrieve)
  const querySaleItems = useSaleItems(rangeDate)
  const saleItems = querySaleItems.data as ISaleItemFullRelated[]
  const records = getTopProductRecords(saleItems)

  if (querySaleItems.isLoading) return <Loading />
  return <Card variant="outline"><CardBody>
    <Heading size="md" mb={4}>Productos más vendidos</Heading>
    {records.length ? <table className="ranking"><thead><tr><th>Producto</th><th>Unidades</th><th>Total</th></tr></thead>
      <tbody>{records.map((record, index) => <tr key={index}><td>{record.productName}</td><td>{record.quantity}</td><td>{formatCurrency(record.total)}</td></tr>)}</tbody>
    </table> : <Text>No hay productos vendidos en los últimos {daysToRetrieve} días.</Text>}
    <details className="report-range"><summary>Últimos {daysToRetrieve} días</summary><RangeButtons setDaysToRetrieve={setDaysToRetrieve} /></details>
  </CardBody></Card>
}

export default TopSoldProductsChart
