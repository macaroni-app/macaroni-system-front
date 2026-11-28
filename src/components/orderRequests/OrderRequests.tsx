import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Flex,
  Select,
  Input,
  Skeleton,
  Text,
} from "@chakra-ui/react";
import WithoutResults from "../common/WithoutResults";
import NewRecordPanel from "../common/NewRecordPanel";
import PeriodFilter from "../common/PeriodFilter";
import ProfileBase from "../common/permissions";
import { useOrderRequests } from "../../hooks/useOrderRequests";
import { useTodayDate } from "../../hooks/useTodayDate";
import OrderRequest from "./OrderRequest";
import { IOrderRequestFullRelated } from "./types";

const OrderRequests = () => {
  const [mode, setMode] = useState("code");
  const today = useTodayDate();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState<
    { kind: "active" } | { kind: "code" | "client"; term: string } |
    { kind: "period"; startDate: string; endDate: string }
  >({ kind: "active" });

  const queryOrderRequests = useOrderRequests({
    activeOnly: filter.kind === "active",
    orderCode: filter.kind === "code" ? filter.term : undefined,
    clientName: filter.kind === "client" ? filter.term : undefined,
    startDate: filter.kind === "period" ? filter.startDate : undefined,
    endDate: filter.kind === "period" ? filter.endDate : undefined,
  });

  const orderRequests = queryOrderRequests.data as IOrderRequestFullRelated[];

  const handleAddOrderRequest = () => {
    navigate("add");
  };

  const orderRequestList = orderRequests?.map((orderRequest) => {
    if (orderRequest._id === undefined) {
      return null;
    }

    return <OrderRequest key={orderRequest._id} orderRequest={orderRequest} />;
  });

  return (
    <>
      <NewRecordPanel
        handleAddRecord={handleAddOrderRequest}
        noRecords={orderRequestList?.filter(Boolean).length ?? 0}
        title="pedidos"
        buttonLabel="Nuevo pedido"
        roles={ProfileBase.orderRequests.create}
      />
      <Flex mb={4} gap={3} wrap="wrap" align="center" justify="space-between">
        <Flex as="form" role="search" aria-label="Buscar pedidos" gap={1} align="center"
          width={{ base: "100%", md: "auto" }} onSubmit={event => {
            event.preventDefault();
            const search = term.trim();
            setFilter(search ? { kind: mode === "code" ? "code" : "client", term: search } : { kind: "active" });
          }}>
          <Select size="sm" rounded="md" w="auto" flexShrink={0} aria-label="Buscar pedidos por" value={mode}
            onChange={event => { setMode(event.target.value); setTerm(""); if (filter.kind === "code" || filter.kind === "client") setFilter({ kind: "active" }); }}>
            <option value="code">Pedido</option><option value="client">Cliente</option>
          </Select>
          <Input size="sm" rounded="md" minW={0} w={{ base: "100%", md: "14rem" }} type="search"
            aria-label={mode === "code" ? "Número de pedido" : "Nombre del cliente"}
            placeholder={mode === "code" ? "Número de pedido" : "Nombre del cliente"}
            value={term} onChange={event => setTerm(event.target.value)} />
          <Button type="submit" size="sm" variant="outline" flexShrink={0}>Buscar</Button>
        </Flex>
        <Flex align="center" wrap="wrap" gap={1}>
          <Button size="sm" variant="ghost" aria-pressed={filter.kind === "active"}
            bg={filter.kind === "active" ? "appAccentSoft" : undefined}
            color={filter.kind === "active" ? "appAccent" : undefined}
            onClick={() => { setTerm(""); setFilter({ kind: "active" }); }}>Activos</Button>
          <PeriodFilter label="Período de pedidos" today={today} value={filter.kind === "period" ? filter : undefined}
            onChange={period => { setTerm(""); setFilter({ kind: "period", ...period }); }} />
        </Flex>
      </Flex>
      {queryOrderRequests.isLoading && <Skeleton height="56px" />}
      {queryOrderRequests.isError && <Text role="alert">No se pudieron cargar los pedidos.</Text>}
      <div className="record-list">
        <div className="order-row row-labels"><span>Pedido</span><span>Cliente</span><span>Estado</span><span>Total</span><span>Cobrado</span><span>Saldo</span><span /></div>
          {!queryOrderRequests.isLoading &&
            !queryOrderRequests.isError &&
            orderRequestList?.filter(Boolean).length === 0 && (
              <WithoutResults
                text={
                  filter.kind === "code"
                    ? "No se encontraron pedidos con ese código."
                    : filter.kind === "client"
                      ? "No se encontraron pedidos borrador o confirmados para ese cliente."
                    : filter.kind === "period"
                      ? "No se encontraron pedidos para ese rango de fechas."
                    : "No se encontraron resultados."
                }
              />
            )}
          {!queryOrderRequests.isLoading &&
            !queryOrderRequests.isError &&
            orderRequestList}
      </div>
    </>
  );
};

export default OrderRequests;
