import { useEffect, useMemo, useRef, useState } from "react"

import {
  AreaSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  type ISeriesMarkersPluginApi,
  type Time,
  type AreaData,
} from "lightweight-charts"
import {
  Button,
  ButtonGroup,
  Text,
  Card,
  CardBody,
  CardFooter,
  Divider,
  Flex,
  IconButton,
  Select,
  CardHeader,
  Heading,
  Box,
  Link,
  useColorModeValue,
} from "@chakra-ui/react"

import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons"

// custom hooks
import { useSalesReport } from "../../hooks/useSalesReport"

// components
import Loading from "../common/Loading"

// types
import { useFixedCostsReport } from "../../hooks/useFixedCostsReport"

import { monthlyProfit, MonthData } from "../../utils/reports"

interface ProfitAreaChartProps {
  profitRecords: MonthData[]
  chartTextColor: string
  selectedIndex: number
  onSelect: (index: number) => void
  gridColor: string
}

const currency = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const getMonthTime = (profitRecord: MonthData) => {
  return `${profitRecord.year}-${String(profitRecord.month).padStart(2, "0")}-01`
}

const ProfitAreaChart = ({
  profitRecords,
  chartTextColor,
  gridColor,
  selectedIndex,
  onSelect,
}: ProfitAreaChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement | null>(null)

  const markers = useRef<ISeriesMarkersPluginApi<Time> | null>(null)

  useEffect(() => {
    if (!chartContainerRef.current) return

    const chart = createChart(chartContainerRef.current, {
      height: 320,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: chartTextColor,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: gridColor },
        horzLines: { color: gridColor },
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
        timeVisible: false,
        secondsVisible: false,
      },
      localization: {
        priceFormatter: (price: number) => currency.format(price),
      },
    })

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: "#805AD5",
      topColor: "rgba(128, 90, 213, 0.35)",
      bottomColor: "rgba(128, 90, 213, 0.02)",
      lineWidth: 3,
      priceLineVisible: false,
      lastValueVisible: false,
    })

    const chartData: AreaData[] = profitRecords.map((profitRecord) => ({
      time: getMonthTime(profitRecord),
      value: Number(profitRecord.total.toFixed(2)),
    }))

    areaSeries.createPriceLine({ price: 0, color: chartTextColor, lineWidth: 1, axisLabelVisible: false, title: "" })
    areaSeries.setData(chartData)
    markers.current = createSeriesMarkers(areaSeries)
    chart.subscribeClick(({ logical, time }) => {
      if (time === undefined || logical === undefined) return
      const index = Math.round(logical)
      if (index >= 0 && index < chartData.length) onSelect(index)
    })
    chart.timeScale().fitContent()

    const resizeObserver = new ResizeObserver(([entry]) => {
      chart.applyOptions({
        width: Math.floor(entry.contentRect.width),
      })
    })

    resizeObserver.observe(chartContainerRef.current)

    return () => {
      resizeObserver.disconnect()
      markers.current = null
      chart.remove()
    }
  }, [chartTextColor, gridColor, profitRecords, onSelect])

  useEffect(() => {
    markers.current?.setMarkers([{
      time: getMonthTime(profitRecords[selectedIndex]),
      position: "inBar",
      shape: "circle",
      color: "#B794F4",
      size: 1,
    }])
  }, [selectedIndex, profitRecords, chartTextColor, gridColor, onSelect])

  return <Box ref={chartContainerRef} minH="320px" w="100%" />
}


const LineChart = () => {
  const chartTextColor = useColorModeValue("#4A5568", "#E2E8F0")
  const gridColor = useColorModeValue("#EDF2F7", "rgba(255,255,255,0.08)")
  const helperTextColor = useColorModeValue("gray.500", "gray.400")
  const linkColor = useColorModeValue("purple.500", "purple.300")

  const [numberOfMonth, setNumberOfMonth] = useState<number>(12)

  const [selection, setSelection] = useState<number | null>(null)
  const query = useSalesReport({ historyMonthToRetrieve: numberOfMonth })
  const [mode, setMode] = useState<"Neta" | "Bruta">("Neta")
  const expenses = useFixedCostsReport({ historyMonthToRetrieve: numberOfMonth })
  const records = useMemo(() => monthlyProfit(query.data ?? [], expenses.data ?? [], numberOfMonth)
    .map(month => ({ ...month, total: mode === "Neta" ? month.netProfit : month.profit })),
    [query.data, expenses.data, numberOfMonth, mode])
  const index = selection ?? records.length - 1
  const month = records[index]

  const failed = query.isError || (mode === "Neta" && expenses.isError)
  const loading = query.isLoading || (mode === "Neta" && expenses.isLoading)

  return (
    <Card variant="outline" mb={3}>
      <CardHeader>
        <Flex align="center" justify="space-between" gap={2} wrap="wrap">
          <Heading size="md">Ganancia mensual</Heading>
          <Flex gap={2} wrap="wrap">
            <ButtonGroup size="sm" isAttached aria-label="Tipo de ganancia">
              {(["Neta", "Bruta"] as const).map(option => (
                <Button key={option} aria-pressed={mode === option} colorScheme={mode === option ? "brand" : "gray"}
                  onClick={() => setMode(option)}>{option}</Button>
              ))}
            </ButtonGroup>
          <Select
            aria-label="Período de ganancia mensual"
            size="sm" w="auto" rounded="md" value={numberOfMonth}
            onChange={event => {
              setNumberOfMonth(Number(event.target.value))
              setSelection(null)
            }}
          >
            {[3, 6, 12, 18, 24].map(count => (
              <option key={count} value={count}>Últimos {count} meses</option>
            ))}
          </Select>
          </Flex>
        </Flex>
      </CardHeader>
      {failed ? <CardBody role="alert">No se pudo cargar la ganancia {mode.toLowerCase()}.</CardBody>
        : loading ? <CardBody><Loading /></CardBody> : <>
      <CardBody pt={0}>
        <ProfitAreaChart profitRecords={records} selectedIndex={index} onSelect={setSelection}
          chartTextColor={chartTextColor} gridColor={gridColor} />
        <Text mt={2} fontSize="xs" color={helperTextColor} textAlign="right">
          Gráfico por <Link href="https://www.tradingview.com/" isExternal color={linkColor}>TradingView</Link>
        </Text>
      </CardBody>
      <Divider />
      <CardFooter alignItems="center" gap={1} px={{ base: 2, md: 5 }}>
        <IconButton aria-label="Mes anterior" variant="ghost" size="sm" icon={<ChevronLeftIcon boxSize={5} />}
          isDisabled={index === 0} onClick={() => setSelection(index - 1)} />
        <Flex align="center" justify="space-between" gap={2} flex={1} minW={0} aria-live="polite" aria-atomic="true">
          <Text fontSize={{ base: "sm", md: "md" }}>{month.monthName} {month.year}</Text>
          <Box textAlign="right">
            {mode === "Neta" && <Text fontSize="sm" color={helperTextColor}>
              Bruta {currency.format(month.profit)} · Gastos fijos {currency.format(month.fixedCosts)}
            </Text>}
            <Text fontWeight="bold" color={linkColor}>{mode} {currency.format(month.total)}</Text>
          </Box>
        </Flex>
        <IconButton aria-label="Mes siguiente" variant="ghost" size="sm" icon={<ChevronRightIcon boxSize={5} />}
          isDisabled={index === records.length - 1} onClick={() => setSelection(index + 1)} />
      </CardFooter>
      </>}
    </Card>
  )
}

export default LineChart
