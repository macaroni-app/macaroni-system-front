import { useEffect, useState } from "react";
import PeriodFilter from "../common/PeriodFilter";
import { useNavigate } from "react-router-dom";

import {
  Grid,
  Flex,

  Text,
  Stack,
  Skeleton,
  GridItem,
  Button,
} from "@chakra-ui/react";

// components
import WithoutResults from "../common/WithoutResults";
import Sale from "./Sale";
import SimpleBoard from "../dashboard/SimpleBoard";
import SimpleBoardSkeleton from "../dashboard/SimpleBoardSkeleton";

import { IProductItemFullRelated } from "../products/types";

// custom hooks
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import saleItemService from "../../services/saleItem";

import { useProductItems } from "../../hooks/useProductItems";
import { useInventories } from "../../hooks/useInventories";
import { useTodayDate } from "../../hooks/useTodayDate";
import { useCheckRole } from "../../hooks/useCheckRole";

// types
import { ISaleFullRelated, ISaleItemFullRelated } from "./types";
import { IInventoryFullRelated } from "../inventories/types";

import NewRecordPanel from "../common/NewRecordPanel";

import ProfileBase from "../common/permissions";

const Sales = () => {
  const { checkRole } = useCheckRole();
  const today = useTodayDate();
  const [rangeDate, setRangeDate] = useState({
    startDate: today,
    endDate: today,
  });
  const axios = useAxiosPrivate();
  const [requestedPage, setPage] = useState(1);
  const summary = useQuery({
    queryKey: ["sales", "summary", rangeDate, checkRole(ProfileBase.dashboard.stats)],
    queryFn: async () => (await axios.get<{ total: number; billing?: number; cost?: number }>(
      "/api/v1/sales/summary", { params: rangeDate }
    )).data,
  });
  const total = summary.data?.total ?? 0;
  const countPeriod = rangeDate.startDate !== rangeDate.endDate ? "en el período"
    : rangeDate.startDate === today ? "hoy" : "ese día";
  const pages = Math.max(1, Math.ceil(total / 10));
  const page = Math.min(requestedPage, pages);
  const querySales = useQuery({
    queryKey: ["sales", "page", rangeDate, page],
    queryFn: async () => (await axios.get<{ data: ISaleFullRelated[] }>(
      "/api/v1/sales/page", { params: { ...rangeDate, page } }
    )).data.data,
  });
  const loadSaleItems = async (id: string): Promise<ISaleItemFullRelated[]> =>
    (await saleItemService.getAll({ id }, axios)).data;
  const queryProductItems = useProductItems({});
  const queryInventories = useInventories({});

  const inventoriesByAsset = queryInventories.inventoriesByAssetId;
  const inventoriesByAssetVariant = queryInventories.inventoriesByAssetVariantId;

  const productItems = queryProductItems.data as IProductItemFullRelated[];
  const inventories = queryInventories.inventories as IInventoryFullRelated[];

  // const { throwError } = useError()

  const navigate = useNavigate();

  const handleAddSale = () => {
    navigate("add");
  };

  useEffect(() => {
    if (!checkRole(ProfileBase.sales.create)) {
      return;
    }

    const handleKeyboardShortcut = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }

      if (event.key === "F2") {
        event.preventDefault();
        handleAddSale();
      }
    };

    window.addEventListener("keydown", handleKeyboardShortcut);
    return () => {
      window.removeEventListener("keydown", handleKeyboardShortcut);
    };
  }, [checkRole]);

  const sales = querySales.data;
  const totalBillings = summary.data?.billing ?? 0;
  const totalCosts = summary.data?.cost ?? 0;
  const totalRevenues = totalBillings - totalCosts;
  const visiblePages = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter(value => value >= 1 && value <= pages).sort((a, b) => a - b);

  const saleList = sales?.map((sale) => {
    if (sale._id !== undefined && sale.createdAt !== undefined) {
      return (
        <Sale
          key={sale?._id + sale?.createdAt}
          sale={sale}
          productItems={productItems}
          inventories={inventories}
          inventoriesByAsset={inventoriesByAsset}
          inventoriesByAssetVariant={inventoriesByAssetVariant}
          loadSaleItems={loadSaleItems}
        />
      );
    }
  });

  return (
    <>
        <NewRecordPanel
          handleAddRecord={handleAddSale}
          noRecords={total}
          countLabel={summary.data
            ? `${total} ${total === 1 ? "venta" : "ventas"} ${countPeriod}`
            : summary.isError ? "Cantidad no disponible" : "Contando ventas…"}
          toolbar={<PeriodFilter label="Período de ventas" today={today} value={rangeDate} onChange={period => {
            setPage(1);
            setRangeDate(period);
          }} />}
          title="ventas"
          buttonLabel="Nueva venta"
          shortcut="F2"
          roles={ProfileBase.sales.create}
        />

      {/* stats */}
      <Grid className="sales-metrics" templateColumns="repeat(12, minmax(0, 1fr))" gap={0}>
        {checkRole(ProfileBase.dashboard.stats) && (
          <>
            <GridItem colSpan={4}>
              {summary.isLoading && <SimpleBoardSkeleton numberRows={3} />}
              {summary.isSuccess && (
                <SimpleBoard
                  title="Facturación"
                  amount={totalBillings}
                  fontColor="black"
                />
              )}
            </GridItem>
            <GridItem colSpan={4}>
              {summary.isLoading && <SimpleBoardSkeleton numberRows={3} />}
              {summary.isSuccess && (
                <SimpleBoard
                  title="Costo"
                  amount={totalCosts}
                  fontColor="black"
                />
              )}
            </GridItem>
            <GridItem colSpan={4}>
              {summary.isLoading && <SimpleBoardSkeleton numberRows={3} />}
              {summary.isSuccess && (
                <SimpleBoard
                  title="Ganancia"
                  amount={totalRevenues}
                  fontColor="black"
                />
              )}
            </GridItem>
          </>
        )}
      </Grid>

      {/* end stats */}

      <Stack spacing={3} mt={3}>
        <Text as="h2" fontSize="xl" fontWeight="bold">Listado de ventas</Text>
        <Grid>
          {querySales.isLoading && <Skeleton height="72px" />}
          {(querySales.isError || summary.isError) && <Text role="alert">No se pudieron cargar todos los datos de ventas.</Text>}
          <Grid className="record-list" gap={0} templateColumns="repeat(12, 1fr)">
            <GridItem colSpan={12}><div className="sale-row row-labels"><span>Fecha</span><span>Cliente</span><span>Canal de cobro</span><span>Estado</span><span>Total</span><span aria-label="Acciones" /></div></GridItem>
            <GridItem
              colSpan={{ base: 12, md: 12, lg: 12 }}
              colStart={{ base: 1, md: 1, lg: 1 }}
            >
              {querySales?.data?.length !== undefined &&
                querySales?.data?.length > 0 &&
                !querySales?.isLoading &&
                !querySales?.isError && <>{saleList}</>}
              {querySales?.data?.length === 0 &&
                !querySales?.isError &&
                !querySales?.isLoading && (
                  <WithoutResults text={"No se encontró resultados."} />
                )}
            </GridItem>
          </Grid>
        </Grid>
        {pages > 1 && (
          <Flex as="nav" aria-label="Páginas de ventas" justify="space-between" align="center" gap={2} wrap="wrap">
            <Text role="status" fontSize="sm" color="appMutedText">
              {(page - 1) * 10 + 1}–{Math.min(page * 10, total)} de {total} ventas
            </Text>
            <Flex align="center" gap={1}>
              <Button size="sm" variant="outline" aria-label="Página anterior" isDisabled={page === 1} onClick={() => setPage(page - 1)}>‹</Button>
              <Flex gap={1} align="center" display={{ base: "none", md: "flex" }}>
                {visiblePages.map((value, index) => (
                  <Flex key={value} align="center" gap={1}>
                    {index > 0 && value - visiblePages[index - 1] > 1 && <Text aria-hidden="true">…</Text>}
                    <Button size="sm" aria-label={`Página ${value}`} aria-current={page === value ? "page" : undefined}
                      variant={page === value ? "solid" : "ghost"} colorScheme="purple" onClick={() => setPage(value)}>{value}</Button>
                  </Flex>
                ))}
              </Flex>
              <Button size="sm" variant="outline" aria-label="Página siguiente" isDisabled={page === pages} onClick={() => setPage(page + 1)}>›</Button>
            </Flex>
          </Flex>
        )}
      </Stack>
    </>
  );
};

export default Sales;
