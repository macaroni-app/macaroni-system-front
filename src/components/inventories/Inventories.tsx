import {
  Button,
  Grid,
  Card,
  CardBody,
  Flex,
  GridItem,
  Spacer,
  Stack,
  Skeleton,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
} from "@chakra-ui/react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// components
import Inventory from "./Inventory";
import WithoutResults from "../common/WithoutResults";
import NewRecordPanel from "../common/NewRecordPanel";

// custom hooks
import { useInventories } from "../../hooks/useInventories";
import { IInventoryFullRelated } from "./types";
// import { useError } from "../../hooks/useError"

import { useCheckRole } from "../../hooks/useCheckRole"
import ProfileBase from "../common/permissions";

const Inventories = (): JSX.Element => {
  const queryInventories = useInventories({});
  const [category, setCategory] = useState("")
  const [search, setSearch] = useState("")
  const [showOnlyReserved, setShowOnlyReserved] = useState(false)

  const { checkRole } = useCheckRole()
  const navigate = useNavigate();

  // const { throwError } = useError()

  // if (queryCategories?.isError) {
  //   throwError(queryCategories?.error)
  // }

  const handleAddInventory = () => {
    navigate("/inventories/add");
  };

  const inventories = queryInventories?.inventories as IInventoryFullRelated[];
  const filteredInventories = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return inventories?.filter(item =>
      (!category || item.asset?.category?.name === category) &&
      (!showOnlyReserved || Number(item.quantityReserved ?? 0) > 0) &&
      [item.asset?.name, item.assetVariant?.name].some(name => !term || name?.toLocaleLowerCase().includes(term)))
  }, [inventories, showOnlyReserved, search, category])

  const inventorySummary = useMemo(() => {
    return (inventories ?? []).reduce(
      (accumulator, inventory) => {
        const quantityAvailable = Number(inventory.quantityAvailable ?? 0)
        const quantityReserved = Number(inventory.quantityReserved ?? 0)
        const quantitySellable = quantityAvailable - quantityReserved

        accumulator.totalPhysical += quantityAvailable
        accumulator.totalReserved += quantityReserved
        accumulator.totalSellable += quantitySellable
        if (quantityReserved > 0) {
          accumulator.assetsWithReservations += 1
        }

        return accumulator
      },
      {
        totalPhysical: 0,
        totalReserved: 0,
        totalSellable: 0,
        assetsWithReservations: 0,
      },
    )
  }, [inventories])

  const inventoryList = filteredInventories?.map((inventory) => {
    if (inventory._id !== undefined && inventory.createdAt !== undefined) {
      return (
        <Inventory
          key={inventory?._id + inventory?.createdAt}
          inventory={inventory}
        />
      );
    }
  });

  if (queryInventories?.isLoading) {
    return (
      <>
        <Card variant="outline" mt={5} mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="20px" />
              <Skeleton height="20px" />
              <Skeleton height="20px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="filled" mb={3}>
          <CardBody>
            <Flex>
              <Spacer />
              <Skeleton
                width={"170px"}
                startColor="purple.500"
                endColor="purple.300"
                height="40px"
                borderRadius={"5px"}
              />
            </Flex>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
      </>
    );
  }

  return (
    <>
      {!queryInventories?.isError && !queryInventories?.isLoading && (
        <NewRecordPanel
          handleAddRecord={handleAddInventory}
          noRecords={filteredInventories?.length}
          title="Inventario"
          buttonLabel="Nuevo inventario"
          roles={ProfileBase.inventories.create}
        />
      )}

      {!queryInventories?.isError && !queryInventories?.isLoading && (
        <>
          <div className="inventory-tabs"><strong>Existencias</strong>{checkRole(ProfileBase.inventoryTransactions.view) &&
            <Button variant="ghost" onClick={() => navigate("/inventoryTransactions")}>Movimientos</Button>}</div>
          <div className="list-toolbar"><input type="search" aria-label="Buscar insumo o variante" placeholder="Buscar insumo o variante" value={search} onChange={e => setSearch(e.target.value)} />
            <select aria-label="Categoría de insumo" value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas las categorías</option>{Array.from(new Set((inventories ?? []).map(item => item.asset?.category?.name).filter(Boolean))).map(name => <option key={name} value={name}>{name}</option>)}</select>
            <select aria-label="Filtrar reservas" value={showOnlyReserved ? "reserved" : "all"} onChange={e => setShowOnlyReserved(e.target.value === "reserved")}>
              <option value="all">Todas las existencias</option><option value="reserved">Solo con reserva</option></select></div>
          <details className="stock-summary"><summary>Resumen de stock</summary>
          <Grid templateColumns="repeat(12, minmax(0, 1fr))" gap={3} mb={3}>
            <GridItem colSpan={{ base: 6, lg: 3 }}>
              <Card variant="outline">
                <CardBody>
                  <Stat>
                    <StatLabel>Stock fisico total</StatLabel>
                    <StatNumber>{inventorySummary.totalPhysical}</StatNumber>
                    <StatHelpText>Suma total cargada en inventario</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>
            </GridItem>
            <GridItem colSpan={{ base: 6, lg: 3 }}>
              <Card variant="outline">
                <CardBody>
                  <Stat>
                    <StatLabel>Total reservado</StatLabel>
                    <StatNumber color={inventorySummary.totalReserved > 0 ? "orange.500" : undefined}>
                      {inventorySummary.totalReserved}
                    </StatNumber>
                    <StatHelpText>No disponible para vender</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>
            </GridItem>
            <GridItem colSpan={{ base: 6, lg: 3 }}>
              <Card variant="outline">
                <CardBody>
                  <Stat>
                    <StatLabel>Total vendible</StatLabel>
                    <StatNumber color={inventorySummary.totalSellable > 0 ? "green.600" : "red.500"}>
                      {inventorySummary.totalSellable}
                    </StatNumber>
                    <StatHelpText>Stock disponible ahora</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>
            </GridItem>
            <GridItem colSpan={{ base: 6, lg: 3 }}>
              <Card variant="outline">
                <CardBody>
                  <Stat>
                    <StatLabel>Insumos con reserva</StatLabel>
                    <StatNumber>{inventorySummary.assetsWithReservations}</StatNumber>
                    <StatHelpText>Pedidos que bloquean stock</StatHelpText>
                  </Stat>
                </CardBody>
              </Card>
            </GridItem>
          </Grid>

          </details>
          <h2 className="list-title">Stock por insumo y variante</h2>
        </>
      )}

      {!queryInventories?.isError &&
        filteredInventories?.length !== undefined &&
        filteredInventories?.length > 0 &&
        !queryInventories?.isLoading && <div className="record-list"><div className="inventory-row row-labels"><span>Insumo</span><span>Variante</span><span>Disponible</span><span>Reservado</span><span>Físico</span><span></span></div>{inventoryList}</div>}
      {!queryInventories?.isError &&
        filteredInventories?.length === 0 &&
        !queryInventories?.isLoading && (
          <WithoutResults text={showOnlyReserved ? "No hay insumos con stock reservado." : "No hay inventarios cargados."} />
        )}
    </>
  );
};

export default Inventories;
