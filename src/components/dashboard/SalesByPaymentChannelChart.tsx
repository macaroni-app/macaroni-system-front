import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js"
import { Doughnut } from "react-chartjs-2"
import { Box, Card, CardBody, CardHeader, Flex, Heading, Text, useColorModeValue } from "@chakra-ui/react"

import Loading from "../common/Loading"
import { useSalesReport } from "../../hooks/useSalesReport"
import { SalePaymentChannel } from "../sales/types"

ChartJS.register(ArcElement, Legend, Tooltip)

type PaymentChannelKey =
  | SalePaymentChannel.CASH
  | SalePaymentChannel.BANK_TRANSFER
  | SalePaymentChannel.QR
  | SalePaymentChannel.CARD
  | "UNSPECIFIED"

type ChannelConfig = {
  key: PaymentChannelKey
  label: string
  color: string
}

const channels: ChannelConfig[] = [
  {
    key: SalePaymentChannel.CASH,
    label: "Efectivo",
    color: "#38A169",
  },
  {
    key: SalePaymentChannel.BANK_TRANSFER,
    label: "Transferencia",
    color: "#8047BA",
  },
  {
    key: SalePaymentChannel.QR,
    label: "QR",
    color: "#805AD5",
  },
  {
    key: SalePaymentChannel.CARD,
    label: "Tarjeta",
    color: "#DD6B20",
  },
  {
    key: "UNSPECIFIED",
    label: "Sin canal",
    color: "#A0AEC0",
  },
]

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: 2,
    currency: "USD",
  }).format(amount)

const buildEmptyTotals = (): Record<PaymentChannelKey, number> => ({
  CASH: 0,
  BANK_TRANSFER: 0,
  QR: 0,
  CARD: 0,
  UNSPECIFIED: 0,
})

const SalesByPaymentChannelChart = () => {
  const darkColors = useColorModeValue(undefined, ["#76D5B3", "#C6A2FF", "#82B5F5", "#EABF87", "#A9A6B6"])
  const channelConfigs = channels.map((channel, index) => ({ ...channel, color: darkColors?.[index] ?? channel.color }))
  const querySalesReport = useSalesReport({ historyMonthToRetrieve: 1 })
  if (querySalesReport.isLoading) return <Loading />

  const totals = buildEmptyTotals()
  const now = new Date()
  for (const sale of querySalesReport.data ?? []) {
    const date = new Date(String(sale.createdAt))
    if (sale.status === "PAID" && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
      totals[sale.paymentChannel ?? "UNSPECIFIED"] += Number(sale.total ?? 0)
    }
  }
  const currentMonthTotal = channels.reduce((sum, channel) => sum + totals[channel.key], 0)

  return (
    <Card variant="outline" mb={3}>
      <CardHeader pb={2}><Heading size="md">Ventas por medio de pago</Heading>
      </CardHeader>
      <CardBody>
        {currentMonthTotal === 0 && <Text fontSize="sm" color="appMutedText">Este mes no se registraron cobros.</Text>}
        <div className="payment-mix">
        {currentMonthTotal > 0 && (
          <Box className="payment-ring">
            <span>{formatCurrency(currentMonthTotal)}<small>Total de ventas</small></span>
            <Doughnut aria-label="Distribución por canal de cobro" data={{
              labels: channelConfigs.map(channel => channel.label),
              datasets: [{ data: channelConfigs.map(channel => totals[channel.key]),
                backgroundColor: channelConfigs.map(channel => channel.color), borderWidth: 0, spacing: 2 }],
            }} options={{ animation: false, maintainAspectRatio: false, cutout: "72%", plugins: { legend: { display: false } } }} />
          </Box>
        )}
        <div>{channelConfigs.filter(channel => totals[channel.key]).map(channel => {
          const amount = Number(totals[channel.key])
          return <Flex key={channel.key} align="center" gap={2} mb={2} wrap="wrap">
            <Box boxSize={2.5} bg={channel.color} borderRadius="full" />
            <Text flex={1} fontSize="sm">{channel.label}</Text>
            <Text fontSize="sm">{currentMonthTotal ? Math.round(amount / currentMonthTotal * 100) : 0}%</Text>
          </Flex>
        })}</div></div>
      </CardBody>
    </Card>
  )
}

export default SalesByPaymentChannelChart
