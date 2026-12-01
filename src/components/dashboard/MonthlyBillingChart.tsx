import { Box, Card, CardBody, Flex, Heading, Text, useColorModeValue } from "@chakra-ui/react"
import { BarElement, CategoryScale, Chart, LinearScale, Tooltip } from "chart.js"
import { Bar } from "react-chartjs-2"
import type { MonthlyBilling } from "../../services/reports"
import Loading from "../common/Loading"

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip)

const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 })
const shortMonth = new Intl.DateTimeFormat("es-AR", { month: "short", timeZone: "UTC" })
const fullMonth = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" })

export default function MonthlyBillingChart({ months, failed }: { months?: MonthlyBilling[], failed: boolean }) {
  const ink = useColorModeValue("#483b48", "#ddd3e1")
  const grid = useColorModeValue("#e7e1e5", "#383441")
  const bar = useColorModeValue("#146fa4", "#61b9e7")
  const dates = months?.map(row => new Date(row.month + "-01T00:00:00Z")) ?? []
  return <Card variant="outline"><CardBody>
    <Flex align="baseline" justify="space-between" gap={2} wrap="wrap" mb={4}>
      <Heading size="md">Facturación mensual</Heading>
      <Text fontSize="sm">Últimos 12 meses</Text>
    </Flex>
    {failed ? <Text role="alert">No se pudo cargar la facturación mensual.</Text> : !months ? <Loading /> : <>
      <Box h={{ base: "230px", md: "300px" }}>
        <Bar aria-label="Importe facturado por mes en pesos argentinos" role="img" data={{
          labels: dates.map(date => shortMonth.format(date)),
          datasets: [{ label: "Facturado", data: months.map(row => row.total), backgroundColor: bar, borderRadius: 4 }],
        }} options={{
          responsive: true, maintainAspectRatio: false, animation: false,
          interaction: { mode: "index", intersect: false },
          scales: {
            x: { grid: { display: false }, ticks: { color: ink } },
            y: { beginAtZero: true, ticks: { color: ink, callback: value => pesos.format(Number(value)) }, grid: { color: grid } },
          },
          plugins: { legend: { display: false }, tooltip: { callbacks: {
            title: items => fullMonth.format(dates[items[0].dataIndex]),
            label: item => "Facturado " + pesos.format(months[item.dataIndex].total),
            afterLabel: item => "Comprobantes: " + months[item.dataIndex].count,
          } } },
        }} />
      </Box>
      <Text mt={3} fontSize="sm">En curso · {fullMonth.format(dates[dates.length - 1])}</Text>
      {months.some(row => row.unmatched > 0) && <Text mt={2} role="status">
        Hay comprobantes pendientes de conciliar con sus ventas. Los importes incluyen solo los conciliados.
      </Text>}
    </>}
  </CardBody></Card>
}
