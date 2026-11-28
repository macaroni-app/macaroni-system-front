import { useFixedCosts } from "../../hooks/useFixedCosts"
import CatalogList from "../common/CatalogList"
import ProfileBase from "../common/permissions"
import FixedCost from "./FixedCost"
import { IFixedCost } from "./types"
import { useState } from "react"
import { useTodayDate } from "../../hooks/useTodayDate"
import { Box } from "@chakra-ui/react"
import PeriodFilter from "../common/PeriodFilter"

export default function FixedCosts() {
  const today = useTodayDate()
  const [range, setRange] = useState({ startDate: today, endDate: today })
  const query = useFixedCosts(range)

  return <CatalogList title="Gastos fijos" addLabel="Nuevo gasto fijo" searchLabel="Buscar gasto fijo"
    permissions={ProfileBase.fixedCosts} columns={["Gasto fijo", "Fecha", "Importe"]}
    records={query.data as IFixedCost[] | undefined} loading={query.isLoading} failed={query.isError}
    searchText={record => record.name}
    filters={<Box mb={3}>
      <PeriodFilter label="Período de gastos fijos" today={today} value={range} onChange={setRange} />
    </Box>}
    renderRow={record => <FixedCost key={record._id} fixedCost={record} />} />
}
