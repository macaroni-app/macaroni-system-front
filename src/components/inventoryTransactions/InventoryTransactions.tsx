import "./TransactionList.css"
import { format, subDays } from "date-fns"
import { es } from "date-fns/locale"
import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Skeleton,
  Stack,
  Text,
} from "@chakra-ui/react"

// components
import InventoryTransaction from "./InventoryTransaction"
import WithoutResults from "../common/WithoutResults"
import NewRecordPanel from "../common/NewRecordPanel"
import PeriodFilter from "../common/PeriodFilter"

// custom hooks
import { useInventoryTransactions } from "../../hooks/useInventoryTransactions"
import { IInventoryTransactionFullRelated } from "./types"
import { useTodayDate } from "../../hooks/useTodayDate"
import { useCheckRole } from "../../hooks/useCheckRole"
// import { useError } from "../../hooks/useError"

import ProfileBase from "../common/permissions"

const InventoryTransactions = (): JSX.Element => {
  const today = useTodayDate()
  const [rangeDate, setRangeDate] = useState({
    startDate: today,
    endDate: today,
  })

  const queryInventoryTransactions = useInventoryTransactions({
    startDate: rangeDate.startDate,
    endDate: rangeDate.endDate,
  })

  const inventoryTransactions =
    queryInventoryTransactions?.data as IInventoryTransactionFullRelated[]

  const navigate = useNavigate()

  const { checkRole } = useCheckRole()

  // const { throwError } = useError()

  // if (queryCategories?.isError) {
  //   throwError(queryCategories?.error)
  // }

  const handleAddInventoryTransaction = () => {
    navigate("/inventoryTransactions/add")
  }

  const handleAddBulkInventoryTransaction = () => {
    navigate("/inventoryTransactions/bulk-add")
  }

  const days = useMemo(() => {
    const groups = new Map<string, IInventoryTransactionFullRelated[]>()
    const sorted = (inventoryTransactions ?? [])
      .filter(row => row._id && row.createdAt && Number.isFinite(new Date(row.createdAt).getTime()))
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    for (const row of sorted) {
      const day = format(new Date(row.createdAt!), "yyyy-MM-dd")
      const group = groups.get(day)
      if (group) group.push(row)
      else groups.set(day, [row])
    }
    return Array.from(groups)
  }, [inventoryTransactions])
  const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd")
  const hasActions = checkRole(ProfileBase.inventoryTransactions.viewActions)
  return (
    <>
      <NewRecordPanel
        handleAddRecord={handleAddInventoryTransaction}
        noRecords={inventoryTransactions?.length ?? 0}
        title="transacciones"
        buttonLabel="Nueva transacción"
        roles={ProfileBase.inventoryTransactions.create}
        showBulkBtn={true}
        handleAddBulkRecords={handleAddBulkInventoryTransaction}
      />
      <Stack spacing={3}>
        <PeriodFilter label="Período de transacciones" today={today} value={rangeDate} onChange={setRangeDate} />
        {queryInventoryTransactions.isLoading && <Skeleton height="72px" />}
        {queryInventoryTransactions.isError && <Text role="alert">No se pudieron cargar las transacciones.</Text>}
        {!queryInventoryTransactions?.isError &&
          queryInventoryTransactions?.data?.length !== undefined &&
          queryInventoryTransactions?.data?.length > 0 &&
          !queryInventoryTransactions?.isLoading && (
            <div className="tx-ledger"><table aria-label="Transacciones de inventario">
              <thead><tr><th>Insumo</th><th>Movimiento</th><th className="tx-qty">Cantidad</th>
                <th>Stock antes → después</th>{hasActions && <th aria-label="Acciones" />}</tr></thead>
              {days.map(([day, rows]) => (
                <tbody key={day}>
                  <tr className="tx-day"><th scope="rowgroup" colSpan={hasActions ? 5 : 4}>
                    {day === today ? "Hoy · " : day === yesterday ? "Ayer · " : ""}
                    {format(new Date(rows[0].createdAt!), day.startsWith(today.slice(0, 4)) ? "d MMM" : "d MMM yyyy", { locale: es })}
                  </th></tr>
                  {rows.map(row => <InventoryTransaction key={row._id} inventoryTransaction={row} />)}
                </tbody>
              ))}
            </table></div>
          )}

        {!queryInventoryTransactions?.isError &&
          queryInventoryTransactions?.data?.length !== undefined &&
          queryInventoryTransactions?.data?.length === 0 &&
          !queryInventoryTransactions?.isLoading && (
            <WithoutResults text="No se encontraron transacciones." />
          )}
      </Stack>
    </>
  )
}

export default InventoryTransactions
