import { Card, CardBody, Heading, useColorModeValue } from "@chakra-ui/react"
import { Chart, CategoryScale, LinearScale, LineElement, PointElement, Legend, Tooltip } from "chart.js"
import { Line } from "react-chartjs-2"
import type { ISaleFullRelated } from "../sales/types"

Chart.register(CategoryScale, LinearScale, LineElement, PointElement, Legend, Tooltip)

export default function DailySalesChart({ sales = [] }: { sales?: ISaleFullRelated[] }) {
  const today = new Date()
  const days = Array.from({ length: today.getDate() }, (_, i) => i + 1)
  const totals = days.map(() => ({ revenue: 0, cost: 0 }))
  const revenueColor = useColorModeValue("#8b41da", "#C6A2FF")
  const costColor = useColorModeValue("#88b879", "#76D5B3")
  const ink = useColorModeValue("#483b48", "#ddd3e1")
  const grid = useColorModeValue("#e7e1e5", "#383441")
  for (const sale of sales) {
    const date = new Date(String(sale.createdAt))
    if (sale.status !== "PAID" || date.getMonth() !== today.getMonth() || date.getFullYear() !== today.getFullYear()) continue
    const day = totals[date.getDate() - 1]
    if (day) {
      day.revenue += Number(sale.total ?? 0)
      day.cost += Number(sale.costTotal ?? 0)
    }
  }
  return <Card variant="outline" h="100%"><CardBody>
    <Heading size="md" mb={4}>Ventas y costos</Heading>
    <div className="daily-chart"><Line aria-label="Ventas y costos por día del mes" data={{
      labels: days.map(d => String(d)),
      datasets: [
        { label: "Ventas", data: totals.map(d => d.revenue), borderColor: revenueColor },
        { label: "Costos", data: totals.map(d => d.cost), borderColor: costColor },
      ],
    }} options={{ animation: false, maintainAspectRatio: false, elements: { point: { radius: 0, hitRadius: 12 }, line: { tension: 0.25 } },
      scales: { x: { grid: { display: false }, ticks: { color: ink, maxTicksLimit: 8 } }, y: { beginAtZero: true, grid: { color: grid }, ticks: { color: ink, maxTicksLimit: 7, callback: n => "$ " + Number(n).toLocaleString("es-AR") } } },
      plugins: { legend: { position: "bottom", labels: { color: ink, usePointStyle: true, pointStyle: "line" } } },
    }} /></div>
  </CardBody></Card>
}
