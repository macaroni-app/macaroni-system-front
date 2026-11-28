import { useState } from "react"

import {
  GridItem,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Portal,
  useColorModeValue,
  useDisclosure,
  Badge,
} from "@chakra-ui/react"

import { CheckIcon, DeleteIcon, EditIcon, NotAllowedIcon, ViewIcon } from "@chakra-ui/icons"
import { useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"

import { useMessage } from "../../hooks/useMessage"
import { useDeleteProduct } from "../../hooks/useDeleteProduct"
import { useDeleteManyProductItem } from "../../hooks/useDeleteManyProductItem"

import ActionMenuButton from "../common/ActionMenuButton"

// import { format } from "date-fns";
// import { es } from "date-fns/locale";

import CustomModal from "../common/CustomModal"

// types
import {
  IProductFullRelated,
  IProductItemFullRelated,
  IProductItemPreview,
} from "./types"

import { PRODUCT_DELETED } from "../../utils/constants"
import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import { useCheckRole } from "../../hooks/useCheckRole"
import { useChangeIsActiveProduct } from "../../hooks/useChangeIsActiveProduct"
import ProfileBase from "../common/permissions"

const price = new Intl.NumberFormat("es-AR", { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: 2 })

interface Props {
  product: IProductFullRelated
}

const Product = ({ product }: Props) => {
  const danger = useColorModeValue("red.600", "red.300")
  const navigate = useNavigate()

  const { checkRole } = useCheckRole()

  const [isLoading, setIsLoading] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)

  const { deleteProduct } = useDeleteProduct()
  const { deleteManyProductItem } = useDeleteManyProductItem()
  const { showMessage } = useMessage()
  const { changeIsActiveProduct } = useChangeIsActiveProduct()

  const handleEdit = () => {
    navigate(`${product._id}/edit`)
  }

  const handleChangeIsActive = async (isActive: boolean) => {
    setIsLoading(true)

    if (product === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
      setDeleteModal(false)
    }

    let response = undefined

    if (product !== undefined && product._id !== undefined) {
      response = await changeIsActiveProduct({
        productId: product._id,
        isActive,
      })
    }

    if (response?.isUpdated) {
      showMessage(
        isActive ? "Producto activado." : "Producto desactivado.",
        AlertStatus.Success,
        AlertColorScheme.Purple
      )
      setIsLoading(false)
      onClose()
      setDeleteModal(false)
    }

    if (!response?.isUpdated) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
      setDeleteModal(false)
    }

    navigate("/products")
  }

  const handleDetails = () => {
    navigate(`/products/${product._id}/details`)
  }

  const { isOpen, onOpen, onClose } = useDisclosure()

  const queryClient = useQueryClient()

  const productItems = queryClient.getQueryData([
    "productItems",
    { filters: {} },
  ]) as IProductItemFullRelated[]

  const handleDelete = async () => {
    setIsLoading(true)

    // delete product
    const response = await deleteProduct({ productId: product._id })

    const productItemsToDelete: IProductItemPreview[] = []
    productItems.forEach((productItem) => {
      if (productItem.product?._id === product._id) {
        productItemsToDelete.push({
          asset: productItem.asset?._id,
          id: productItem._id,
          quantity: productItem.quantity,
        })
      }
    })

    if (response.isDeleted && response.status === 200) {
      // delete productItems
      const response = await deleteManyProductItem(
        productItemsToDelete as IProductItemPreview[]
      )

      if (
        response.isDeleted &&
        response.status === 200 &&
        response.data.deletedCount > 0
      ) {
        showMessage(
          PRODUCT_DELETED,
          AlertStatus.Success,
          AlertColorScheme.Purple
        )

        setDeleteModal(false)
      }
    }
  }

  return (
    <>
      {product && (
        <GridItem minW={0}>
          <article className="product-row record">
            <strong className="identity"><span className="catalog-mark" aria-hidden="true">◇</span>{product.name}</strong>
            <div className="product-badges">
              <Badge colorScheme="purple">{product.category?.name || product.productType?.name || "Sin categoría"}</Badge>
              <Badge colorScheme={product.isActive ? "green" : "gray"}>{product.isActive ? "Activo" : "Inactivo"}</Badge>
            </div>
            <span><small>Mayorista</small>{price.format(Number(product.wholesalePrice ?? 0))}</span>
            <span><small>Minorista</small>{price.format(Number(product.retailsalePrice ?? 0))}</span>
            <span><small>Costo</small>{price.format(Number(product.costPrice ?? 0))}</span>
            <div className="record-actions">
              {checkRole(ProfileBase.products.viewActions) && (
                <Menu placement="bottom-end" isLazy>
                  <MenuButton as={ActionMenuButton} aria-label={`Acciones del producto: ${product.name}`}
                    boxSize="38px" bg="appAccentSoft" color="appAccent" borderColor="appBorder"
                    _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
                  <Portal>
                    <MenuList minW="12rem" p={1.5} bg="appSurfaceAlt" borderColor="appBorder" borderRadius="xl" boxShadow="xl"
                      sx={{ "& [role=menuitem]": { bg: "transparent", borderRadius: "md", minH: "40px", fontWeight: 500 },
                        "& [role=menuitem]:is(:hover,:focus)": { bg: "appAccentSoft" } }}>
                      {checkRole(ProfileBase.products.view) && (
                        <MenuItem icon={<ViewIcon />} onClick={handleDetails}>Ver detalles</MenuItem>
                      )}
                      {checkRole(ProfileBase.products.edit) && (
                        <MenuItem icon={<EditIcon />} onClick={handleEdit}>Editar producto</MenuItem>
                      )}
                      {checkRole(ProfileBase.products.deactivate) && (
                        <MenuItem icon={product.isActive ? <NotAllowedIcon /> : <CheckIcon />}
                          onClick={() => { setDeleteModal(false); onOpen() }}>
                          {product.isActive ? "Desactivar producto" : "Activar producto"}
                        </MenuItem>
                      )}
                      {checkRole(ProfileBase.products.delete) && (
                        <>
                          <MenuDivider my={1} borderColor="appBorder" />
                          <MenuItem icon={<DeleteIcon />} color={danger}
                            onClick={() => { setDeleteModal(true); onOpen() }}>Eliminar producto</MenuItem>
                        </>
                      )}
                    </MenuList>
                  </Portal>
                </Menu>
              )}
            </div>
          </article>
          <CustomModal
            deleteModal={deleteModal}
            handleChangeIsActive={handleChangeIsActive}
            handleDelete={handleDelete}
            isLoading={isLoading}
            isOpen={isOpen}
            model={product}
            modelName="Producto"
            onClose={onClose}
            key={product._id}
          />
        </GridItem>
      )}
    </>
  )
}

export default Product
