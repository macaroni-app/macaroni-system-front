import { DeleteIcon } from "@chakra-ui/icons"
import { useState } from "react"

import {
  Badge,
  GridItem,
  Text,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  useColorModeValue,
  Button,
  Portal,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from "@chakra-ui/react"

import { useNavigate } from "react-router-dom"

import ActionMenuButton from "../common/ActionMenuButton"

import { useDeleteInventory } from "../../hooks/useDeleteInventory"
import { useMessage } from "../../hooks/useMessage"

import { IInventoryFullRelated } from "./types"

import { AlertColorScheme, AlertStatus } from "../../utils/enums"

import { useCheckRole } from "../../hooks/useCheckRole"
import ProfileBase from "../common/permissions"
import {
  getInventoryDisplayName,
  getInventoryVariantLabel,
} from "../../utils/variants"

interface Props {
  inventory: IInventoryFullRelated
}

const Inventory = ({ inventory }: Props) => {
  const danger = useColorModeValue("red.600", "red.300")
  const dangerHover = useColorModeValue("red.50", "whiteAlpha.100")
  const navigate = useNavigate()

  const { checkRole } = useCheckRole()

  const [isLoading, setIsLoading] = useState(false)

  const { deleteInventory } = useDeleteInventory()

  const { showMessage } = useMessage()

  // const handleEdit = () => {
  //   navigate(`${inventory._id}/edit`)
  // }

  const handleDelete = async () => {
    setIsLoading(true)

    if (inventory === undefined) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }

    let response = undefined

    if (inventory !== undefined && inventory._id !== undefined) {
      response = await deleteInventory(inventory._id)
    }

    if (response?.isDeleted) {
      showMessage(
        "Inventario eliminado.",
        AlertStatus.Success,
        AlertColorScheme.Purple
      )
      setIsLoading(false)
    }

    if (!response?.isDeleted) {
      showMessage("Ocurrió un error", AlertStatus.Error, AlertColorScheme.Red)
      setIsLoading(false)
    }
    navigate("/inventories")
  }

  const { isOpen, onOpen, onClose } = useDisclosure()
  const quantityAvailable = Number(inventory.quantityAvailable ?? 0)
  const quantityReserved = Number(inventory.quantityReserved ?? 0)
  const quantitySellable = quantityAvailable - quantityReserved
  const inventoryDisplayName = getInventoryDisplayName({
    asset: inventory.asset,
    assetVariant: inventory.assetVariant,
  })
  const variantLabel = getInventoryVariantLabel(inventory.assetVariant)
  const baseAssetName =
    typeof inventory.asset === "string" ? inventory.asset : inventory.asset?.name

  return (
    <GridItem minW={0}>
      <article className="inventory-row record">
<strong className="identity"><span className="catalog-mark" aria-hidden="true">▦</span>{baseAssetName || inventoryDisplayName}</strong>
<span><Badge colorScheme="purple">{variantLabel || "Sin variante"}</Badge></span>
<span><small>Disponible</small>{quantitySellable}</span>
<span><small>Reservado</small>{quantityReserved}</span>
<span><small>Físico</small>{quantityAvailable}</span>
        <div className="record-actions">
          {checkRole(ProfileBase.inventories.viewActions) && checkRole(ProfileBase.inventories.delete) && (
            <Menu placement="bottom-end" isLazy>
              <MenuButton as={ActionMenuButton} aria-label={`Acciones del inventario: ${inventoryDisplayName}`}
                boxSize="38px" bg="appAccentSoft" color="appAccent" borderColor="appBorder"
                _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
              <Portal>
                <MenuList minW="0" p={1.5} bg="appSurfaceAlt" borderColor="appBorder" borderRadius="xl" boxShadow="xl">
                  <MenuItem icon={<DeleteIcon />} color={danger} bg="transparent" borderRadius="md"
                    minH="40px" fontWeight={500} _focus={{ bg: dangerHover }} _hover={{ bg: dangerHover }}
                    onClick={onOpen}>
                    Eliminar registro
                  </MenuItem>
                </MenuList>
              </Portal>
            </Menu>
          )}
        </div>
      </article>
      <Modal
        closeOnOverlayClick={false}
        isCentered
        size={{ base: "xs", md: "lg" }}
        isOpen={isOpen}
        onClose={onClose}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Eliminar registro de inventario</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <p>
              ¿Querés eliminar el registro de inventario de{" "}
              <Text as={"b"}>{inventoryDisplayName}</Text>?
            </p>
          </ModalBody>
          <ModalFooter>
            <Button
              isLoading={isLoading}
              colorScheme="red"
              mr={3}
              onClick={() => handleDelete()}
            >
              Eliminar registro
            </Button>
            <Button onClick={onClose} variant="ghost">
              Cancelar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </GridItem>
  )
}

export default Inventory
