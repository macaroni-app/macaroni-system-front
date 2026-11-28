import { displayMoney } from "../../utils/displayMoney";
import DailySalesChart from "./DailySalesChart";
import { Button, Flex, Grid, GridItem, Heading, Text } from "@chakra-ui/react";

import { Link } from "react-router-dom";

// custom hooks
import { useInventories } from "../../hooks/useInventories";
import { useCheckRole } from "../../hooks/useCheckRole";
import { useFixedCostsReport } from "../../hooks/useFixedCostsReport";
import { useSalesReport } from "../../hooks/useSalesReport";

// components
import QuickInventoryReport from "./QuickInventoryReport";
import SimpleBoard from "./SimpleBoard";
import SimpleBoardSkeleton from "./SimpleBoardSkeleton";
import InventoryTransactionReport from "./InventoryTransactionReport";
import LineChart from "./LineChart";
import BarChart from "./BarChart";
import SalesCostsProfitChart from "./SalesCostsProfitChart";
import SalesByPaymentChannelChart from "./SalesByPaymentChannelChart";
import SellableReservedStockChart from "./SellableReservedStockChart";
import PendingOrderPaymentsChart from "./PendingOrderPaymentsChart";
import TopSoldProductsChart from "./TopSoldProductsChart";
import InventoryMovementsByReasonChart from "./InventoryMovementsByReasonChart";

// types
import { ISaleFullRelated } from "../sales/types";
import { IInventoryFullRelated } from "../inventories/types";
import { IFixedCost } from "../fixedCosts/types";

import ProfileBase from "../common/permissions";

const Dashboard = () => {
  const { checkRole } = useCheckRole();

  // sales
  const querySales = useSalesReport({ historyMonthToRetrieve: 1 });
  const sales = querySales?.data as ISaleFullRelated[];

  const billings = sales
    ?.filter((sale) => sale.status === "PAID")
    ?.map((sale) => sale?.total) as number[];

  const totalBillings = Number.parseFloat(
    billings?.reduce((acc, currentValue) => acc + currentValue, 0).toFixed(2),
  );
  const billedAmounts = sales
    ?.filter((sale) => sale.status === "PAID" && sale.isBilled === true)
    ?.map((sale) => sale?.total) as number[];

  const totalBilled = Number.parseFloat(
    billedAmounts?.reduce((acc, currentValue) => acc + currentValue, 0).toFixed(2),
  );

  const totalCosts = Number(
    sales
      ?.filter((sale) => sale.status === "PAID")
      ?.map((sale) => sale.costTotal)
      .reduce((acc, currentValue) => Number(acc) + Number(currentValue), 0),
  );

  // profit
  const totalRevenues = Number(totalBillings - totalCosts);

  // assets costs
  const queryInventories = useInventories({});
  const inventories = queryInventories?.inventories as IInventoryFullRelated[];

  const assetCosts = inventories
    ?.filter((inventory) => inventory.asset?.isActive)
    ?.map(
      (inventory) =>
        Number(inventory?.asset?.costPrice) *
        Number(inventory?.quantityAvailable),
    ) as number[];

  const totalAssetCosts = Number.parseFloat(
    assetCosts?.reduce((acc, currentValue) => acc + currentValue, 0).toFixed(2),
  );

  // Net costs
  const queryFixedCosts = useFixedCostsReport({ historyMonthToRetrieve: 1 });
  const fixedCosts = queryFixedCosts?.data as IFixedCost[];
  const fixedCostAmounts = fixedCosts?.map(
    (fixedCost) => fixedCost.amount,
  ) as number[];

  const totalFixedCosts = Number.parseFloat(
    fixedCostAmounts
      ?.reduce((acc, currentValue) => acc + currentValue, 0)
      .toFixed(2),
  );

  // Net revenues
  const netRevenue = Number(totalRevenues - totalFixedCosts);

  const canViewStats = checkRole(ProfileBase.dashboard.stats);
  const fixedCostsReady = queryFixedCosts.isSuccess;
  const metrics = [
    { title: "Ventas cobradas", amount: totalBillings,
      secondary: { label: "Total facturado", value: querySales.isSuccess ? displayMoney.format(totalBilled) : "—" } },
    { title: "Costo de ventas", amount: totalCosts,
      secondary: { label: "Costo fijo", value: fixedCostsReady ? displayMoney.format(totalFixedCosts) : "—" } },
    { title: "Ganancia bruta", amount: totalRevenues,
      secondary: { label: "Ganancia neta", value: fixedCostsReady && querySales.isSuccess ? displayMoney.format(netRevenue) : "—" } },
  ];

  return (
    <Grid templateColumns="repeat(12, minmax(0, 1fr))" gap={{ base: 3, md: 4 }}>
      <GridItem colSpan={12}>
        <Flex align="center" justify="space-between" gap={3} wrap="wrap">
          <Heading as="h1" size={{ base: "lg", md: "xl" }}>Tablero</Heading>
          <Flex className="dashboard-tools" align="center" gap={4} wrap="wrap">
            <Text className="period-label">
              {new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric" }).format(new Date())}
            </Text>
            {checkRole(ProfileBase.sales.create) && (
              <Button as={Link} to="/sales/add" colorScheme="brand">+ Nueva venta</Button>
            )}
          </Flex>
        </Flex>
      </GridItem>
      {canViewStats && (
        <>
          <GridItem colSpan={12}>
            <Grid templateColumns="repeat(12, minmax(0, 1fr))" gap={{ base: 2, md: 0 }}
              bg={{ md: "appSurface" }} borderRadius="xl" overflow="hidden"
              borderWidth={{ md: "1px" }} borderColor="appBorder"
              sx={{ "@media (min-width: 48em)": { "& .chakra-card": { border: 0, boxShadow: "none", borderRadius: 0 }, "& > div + div": { borderInlineStartWidth: "1px", borderColor: "appBorder" } } }}>
          {metrics.map(({ title, amount, secondary }, index) => (
            <GridItem key={title} colSpan={{ base: index === 0 ? 12 : 6, md: 4 }}>
              {querySales.isLoading ? <SimpleBoardSkeleton numberRows={2} /> :
                <SimpleBoard title={title} amount={amount} secondary={secondary} fontColor="appText" />}
            </GridItem>
          ))}
            </Grid>
          </GridItem>
        </>
      )}
      {checkRole(ProfileBase.dashboard.stockTab) && (
        <GridItem colSpan={{ base: 12, xl: canViewStats ? 8 : 12 }} minW={0}>
          {queryInventories.isLoading ? <SimpleBoardSkeleton numberRows={4} /> :
            <QuickInventoryReport inventories={inventories} failed={queryInventories.isError}
              stockCost={canViewStats && queryInventories.isSuccess ? displayMoney.format(totalAssetCosts) : undefined} />}
        </GridItem>
      )}
      {canViewStats && (
        <>
          <GridItem colSpan={{ base: 12, xl: 4 }} minW={0}><SalesByPaymentChannelChart /></GridItem>
          <GridItem colSpan={12}><TopSoldProductsChart /></GridItem>
          <GridItem colSpan={12}><DailySalesChart sales={sales} /></GridItem>
          <GridItem colSpan={12}><SalesCostsProfitChart /></GridItem>
          <GridItem colSpan={12}><LineChart /></GridItem>
        </>
      )}
      {checkRole(ProfileBase.dashboard.stockTab) && (
        <>
          <GridItem colSpan={12} minW={0}>
            <details>
              <summary>Ver gráficos de costo y reservas del inventario</summary>
              <Grid templateColumns={{ base: "minmax(0, 1fr)", xl: "repeat(2, minmax(0, 1fr))" }} gap={4} mt={3}>
                <GridItem minW={0}><BarChart /></GridItem>
                <GridItem minW={0}><SellableReservedStockChart /></GridItem>
              </Grid>
            </details>
          </GridItem>
          <GridItem colSpan={{ base: 12 }}>
            <InventoryMovementsByReasonChart />
          </GridItem>
        </>
      )}
      {canViewStats && (
        <>
          <GridItem colSpan={{ base: 12 }}>
            <PendingOrderPaymentsChart />
          </GridItem>
          <GridItem colSpan={{ base: 12 }}>
            <InventoryTransactionReport />
          </GridItem>
        </>
      )}
    </Grid>
  );
};

export default Dashboard;
