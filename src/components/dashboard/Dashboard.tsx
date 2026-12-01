import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import reportsService from "../../services/reports";
import MonthlyBillingChart from "./MonthlyBillingChart";
import { displayMoney } from "../../utils/displayMoney";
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
import LineChart from "./LineChart";
import SalesByPaymentChannelChart from "./SalesByPaymentChannelChart";

// types
import { ISaleFullRelated } from "../sales/types";
import { IInventoryFullRelated } from "../inventories/types";
import { monthlyProfit } from "../../utils/reports";

import ProfileBase from "../common/permissions";

const Dashboard = () => {
  const { checkRole } = useCheckRole();

  // sales
  const querySales = useSalesReport({ historyMonthToRetrieve: 1 });
  const sales = querySales?.data as ISaleFullRelated[];

  const queryFixedCosts = useFixedCostsReport({ historyMonthToRetrieve: 1 });
  const [month] = monthlyProfit(sales ?? [], queryFixedCosts.data ?? [], 1);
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

  const canViewStats = checkRole(ProfileBase.dashboard.stats);
  const axiosPrivate = useAxiosPrivate();
  const billing = useQuery({
    queryKey: ["monthlyBilling"],
    queryFn: () => reportsService.getMonthlyBilling(axiosPrivate),
    enabled: canViewStats,
    staleTime: 60_000,
  });
  const currentBilling = billing.data?.[billing.data.length - 1];
  const fixedCostsReady = queryFixedCosts.isSuccess;
  const metrics = [
    { title: "Ventas cobradas", amount: month.total,
      secondary: { label: "Total facturado", value: billing.isSuccess && currentBilling ? displayMoney.format(currentBilling.total) : "—" } },
    { title: "Costo de ventas", amount: month.costCotal,
      secondary: { label: "Costo fijo", value: fixedCostsReady ? displayMoney.format(month.fixedCosts) : "—" } },
    { title: "Ganancia bruta", amount: month.profit,
      secondary: { label: "Ganancia neta", value: fixedCostsReady && querySales.isSuccess ? displayMoney.format(month.netProfit) : "—" } },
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
          <GridItem colSpan={12}><LineChart /></GridItem>
          <GridItem colSpan={12}><MonthlyBillingChart months={billing.data} failed={billing.isError} /></GridItem>
        </>
      )}
    </Grid>
  );
};

export default Dashboard;
