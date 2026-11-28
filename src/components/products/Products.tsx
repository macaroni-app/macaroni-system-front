import {
  Grid,
  Card,
  CardBody,
  Flex,
  Spacer,
  Stack,
  Skeleton,
  // FormLabel,
  Input,
  GridItem,
  Button,
} from "@chakra-ui/react"

import { useNavigate } from "react-router-dom"
import { ChangeEvent, useState } from "react"

// components
// import Dashboard from "../reports/Dashboard";
import WithoutResults from "../common/WithoutResults"
import Product from "./Product"

// custom hooks
// import { useSaleDetails } from "../../hooks/useSaleDetails";
// import { useDebts } from "../../hooks/useDebts";
import { useProducts } from "../../hooks/useProducts"
import { useProductItems } from "../../hooks/useProductItems"

// import { useTodayDate } from "../../hooks/useTodayDate";
// import { useError } from "../../hooks/useError"

// types
import { IProductFullRelated, IProductItemFullRelated } from "./types"

import NewRecordPanel from "../common/NewRecordPanel"

import ProfileBase from "../common/permissions"
import { useCheckRole } from "../../hooks/useCheckRole"

type ProductStatusFilter = "active" | "inactive" | "all"

const Products = () => {
  // const [showFilters, setShowFilters] = useState(
  //   JSON.parse(window.localStorage.getItem("showFilters"))?.showFilters
  // );

  const [searchValue, setSearchValue] = useState<string>("")
  const [statusFilter, setStatusFilter] = useState<ProductStatusFilter>("active")
  const { checkRole } = useCheckRole()

  const queryProducts = useProducts(
    statusFilter === "all"
      ? { all: true }
      : { isActive: statusFilter === "active" },
  )
  const queryProductItems = useProductItems({})
  // const {
  //   query: querySaleDetails,
  //   setRangeDateFilter: setRangeDateFilterSaleDetail,
  // } = useSaleDetails({ all: false });

  // const queryDebts = useDebts();

  // const { throwError } = useError()

  const navigate = useNavigate()

  const handleAddProduct = () => {
    navigate("add")
  }

  const handleBulkPriceUpdate = () => {
    navigate("bulk-price-update")
  }

  const handleSetSearchValue = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value)
  }

  const products = queryProducts?.data as IProductFullRelated[]
  // productItems
  queryProductItems?.data as IProductItemFullRelated[]

  // const saleDetails = querySaleDetails?.data

  // const debts = queryDebts?.data

  // if (querySales?.isError) {
  //   throwError(querySales?.error)
  // }

  const productList = products
    ?.filter((product) => {
      if (product.name !== undefined) {
        return product.name.toLowerCase().includes(searchValue.toLowerCase())
      }
    })
    .map((product) => {
      if (product._id !== undefined && product.createdAt !== undefined) {
        return (
          <Product key={product?._id + product?.createdAt} product={product} />
        )
      }
    })

  return (
    <>
      {queryProducts?.isLoading && (
        <Card variant="outline" mt={5} mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="20px" />
              <Skeleton height="20px" />
              <Skeleton height="20px" />
            </Stack>
          </CardBody>
        </Card>
      )}
      {/* {!querySales?.isError && !querySales?.isLoading && (
        <Dashboard
          querySales={querySales}
          querySaleDetails={querySaleDetails}
        />
      )} */}

      {!queryProducts?.isError && !queryProducts?.isLoading && (
        <>
          <NewRecordPanel
            handleAddRecord={handleAddProduct}
            noRecords={productList?.length}
            toolbar={checkRole(ProfileBase.products.edit) && <Button variant="outline" onClick={handleBulkPriceUpdate}>Actualizar precios</Button>}
            title="productos"
            buttonLabel="Nuevo producto"
            roles={ProfileBase.products.create}
          />
          <div className="list-toolbar"><Input type="search" aria-label="Buscar productos" placeholder="Buscar productos" value={searchValue} onChange={handleSetSearchValue} />
            <select aria-label="Estado del producto" value={statusFilter} onChange={e => setStatusFilter(e.target.value as ProductStatusFilter)}>
              <option value="active">Activos</option><option value="inactive">Inactivos</option><option value="all">Todos</option>
            </select></div>
        </>
      )}

      {queryProducts?.isLoading && (
        <>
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
                <Skeleton height="20px" />
                <Skeleton height="20px" />
              </Stack>
            </CardBody>
          </Card>
          <Card variant="outline" mb={3}>
            <CardBody>
              <Stack>
                <Skeleton height="20px" />
                <Skeleton height="20px" />
              </Stack>
            </CardBody>
          </Card>
          <Card variant="outline" mb={3}>
            <CardBody>
              <Stack>
                <Skeleton height="20px" />
                <Skeleton height="20px" />
              </Stack>
            </CardBody>
          </Card>
          <Card variant="outline" mb={3}>
            <CardBody>
              <Stack>
                <Skeleton height="20px" />
                <Skeleton height="20px" />
              </Stack>
            </CardBody>
          </Card>
          <Card variant="outline" mb={3}>
            <CardBody>
              <Stack>
                <Skeleton height="20px" />
                <Skeleton height="20px" />
              </Stack>
            </CardBody>
          </Card>
        </>
      )}

      <Grid className="record-list" gap={0} templateColumns="repeat(12, 1fr)">
        <GridItem colSpan={12}><div className="product-row row-labels"><span>Nombre</span><span>Categoría y estado</span><span>Precio mayorista</span><span>Precio minorista</span><span>Costo</span><span></span></div></GridItem>
        <GridItem
          colSpan={{ base: 12, md: 12, lg: 12 }}
          colStart={{ base: 1, md: 1, lg: 1 }}
        >
          {queryProducts?.data?.length !== undefined &&
            queryProducts?.data?.length > 0 &&
            !queryProducts?.isLoading &&
            !queryProducts?.isError && <>{productList}</>}
          {productList?.length === 0 &&
            !queryProducts?.isError &&
            !queryProducts?.isLoading && (
              <WithoutResults text={searchValue ? "No hay productos que coincidan con la búsqueda." : "No hay productos para este estado."} />
            )}
        </GridItem>
      </Grid>
    </>
  )
}

export default Products
