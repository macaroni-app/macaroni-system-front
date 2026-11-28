import NavigationIcon from "./NavigationIcon"
import {
  AddIcon,
  ChevronDownIcon,
  HamburgerIcon,
  MoonIcon,
  SunIcon,
} from "@chakra-ui/icons"
import {
  Box,
  Button,
  Divider,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  SimpleGrid,
  Text,
  VStack,
  useColorMode,
  useColorModeValue,
  useDisclosure,
} from "@chakra-ui/react"

import { useLocation, useNavigate } from "react-router-dom"
import { useLogout } from "../../hooks/useLogout"
import { useCheckRole } from "../../hooks/useCheckRole"

import { useAuthContext } from "../../hooks/useAuthContext"
import { IUserContext } from "../../context/types"
import ProfileBase from "./permissions"

type NavigationItem = {
  label: string
  path: string
  permission: number[]
}

const navigationItems: NavigationItem[] = [
  {
    label: "Tablero",
    path: "/",
    permission: ProfileBase.home.view,
  },
  {
    label: "Nueva venta",
    path: "/sales/add",
    permission: ProfileBase.sales.create,
  },
  {
    label: "Ventas",
    path: "/sales",
    permission: ProfileBase.sales.view,
  },
  {
    label: "Nuevo pedido",
    path: "/orderRequests/add",
    permission: ProfileBase.orderRequests.create,
  },
  {
    label: "Pedidos",
    path: "/orderRequests",
    permission: ProfileBase.orderRequests.view,
  },
  {
    label: "Productos",
    path: "/products",
    permission: ProfileBase.products.view,
  },
  {
    label: "Insumos",
    path: "/assets",
    permission: ProfileBase.assets.view,
  },
  {
    label: "Atributos de variante",
    path: "/variantAttributes",
    permission: ProfileBase.variantAttributes.view,
  },
  {
    label: "Valores de variante",
    path: "/variantAttributeValues",
    permission: ProfileBase.variantAttributeValues.view,
  },
  {
    label: "Variantes de insumo",
    path: "/assetVariants",
    permission: ProfileBase.assetVariants.view,
  },
  {
    label: "Inventario",
    path: "/inventories",
    permission: ProfileBase.inventories.view,
  },
  {
    label: "Historial de inventario",
    path: "/inventoryTransactions",
    permission: ProfileBase.inventoryTransactions.view,
  },
  {
    label: "Categorías",
    path: "/categories",
    permission: ProfileBase.categories.view,
  },
  {
    label: "Tipos de productos",
    path: "/productTypes",
    permission: ProfileBase.productTypes.view,
  },
  {
    label: "Clientes",
    path: "/clients",
    permission: ProfileBase.clients.view,
  },
  {
    label: "Métodos de pago",
    path: "/paymentMethods",
    permission: ProfileBase.paymentMethods.view,
  },
  {
    label: "Gastos fijos",
    path: "/fixedCosts",
    permission: ProfileBase.fixedCosts.view,
  },
  {
    label: "Negocios",
    path: "/businesses",
    permission: ProfileBase.businesses.view,
  },
  {
    label: "Usuarios",
    path: "/users",
    permission: ProfileBase.users.view,
  },
]

const primaryPaths = ["/", "/sales", "/orderRequests", "/inventories", "/products", "/clients"]
const sections = [
  { label: "Catálogo", paths: ["/categories", "/productTypes", "/variantAttributes", "/variantAttributeValues"] },
  { label: "Stock", paths: ["/assets", "/assetVariants", "/inventoryTransactions"] },
  { label: "Administración", paths: ["/paymentMethods", "/fixedCosts", "/businesses", "/users"] },
]

const HeaderMenu = (): JSX.Element => {
  const navigate = useNavigate()
  const location = useLocation()
  const drawer = useDisclosure()
  const { colorMode, toggleColorMode } = useColorMode()

  const { auth } = useAuthContext() as IUserContext
  const { logout } = useLogout()
  const { checkRole } = useCheckRole()

  const surfaceColor = useColorModeValue("white", "gray.900")
  const borderColor = useColorModeValue("gray.200", "gray.700")
  const inactiveColor = useColorModeValue("gray.600", "gray.300")
  const mobileSurface = useColorModeValue(
    "rgba(255, 255, 255, 0.96)",
    "rgba(23, 25, 35, 0.96)"
  )
  const colorModeLabel = colorMode === "light" ? "Tema oscuro" : "Tema claro"
  const colorModeIcon = colorMode === "light" ? <MoonIcon /> : <SunIcon />

  const allowedItems = navigationItems.filter((item) =>
    checkRole(item.permission)
  )
  const itemsForPaths = (paths: string[]) =>
    paths.flatMap(path => allowedItems.filter(item => item.path === path))
  const primaryItems = itemsForPaths(primaryPaths)
  const activeItemPath = [...allowedItems]
    .sort((current, next) => next.path.length - current.path.length)
    .find((item) => {
      if (item.path === "/") return location.pathname === item.path
      return (
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)
      )
    })?.path

  const handleLogout = async () => {
    await logout()
    drawer.onClose()
    navigate("/login")
  }

  const goTo = (path: string) => {
    drawer.onClose()
    navigate(path)
  }

  const isActive = (path: string) => {
    return activeItemPath === path
  }
  const profilePath = `/users/${auth.id}/details`
  const isUserProfileActive = location.pathname === profilePath
  const canCreateSale = checkRole(ProfileBase.sales.create)
  const isCreateSaleActive = isActive("/sales/add")
  const isMobileMenuActive =
    drawer.isOpen ||
    isUserProfileActive ||
    !["/", "/sales", "/sales/add", "/orderRequests", "/orderRequests/add"].includes(activeItemPath ?? "")

  const renderNavButton = (item: NavigationItem) => {
    const active = isActive(item.path) || location.pathname.startsWith(item.path + "/")

    return (
      <Button
        key={item.path}
        justifyContent="flex-start"
        leftIcon={<NavigationIcon path={item.path} />}
        aria-current={active ? "page" : undefined}
        bg={active ? "#79448b" : "transparent"}
        color="white"
        _hover={{ bg: "whiteAlpha.200" }}
        _active={{ bg: "whiteAlpha.300" }}
        onClick={() => goTo(item.path)}
        whiteSpace="nowrap"
      >
        {item.label}
      </Button>
    )
  }

  const renderDrawerButton = (item: NavigationItem) => {
    const active = isActive(item.path)

    return (
      <Button
        key={item.path}
        justifyContent="flex-start"
        minH="44px"
        size="md"
        variant={active ? "solid" : "ghost"}
        colorScheme={active ? "purple" : "gray"}
        onClick={() => goTo(item.path)}
      >
        {item.label}
      </Button>
    )
  }

  const renderSections = () => sections.map(({ label, paths }) => {
    const items = itemsForPaths(paths)
    if (!items.length) return null
    const active = !isUserProfileActive && items.some(item => isActive(item.path))
    return (
      <details className="nav-section" key={label + location.pathname} open={active}>
        <summary>{label}<ChevronDownIcon aria-hidden="true" /></summary>
        <div className="nav-links">
          {items.map(item => (
            <button type="button" key={item.path} onClick={() => goTo(item.path)}
              aria-current={active && isActive(item.path) ? "page" : undefined}>
              {item.label}
            </button>
          ))}
        </div>
      </details>
    )
  })

  const renderAccount = () => (
    <details className="nav-section nav-account" key={profilePath + location.pathname} open={isUserProfileActive}>
      <summary>
        <span className="account-initials" aria-hidden="true">{auth.firstName?.[0]}{auth.lastName?.[0]}</span>
        Mi cuenta<ChevronDownIcon aria-hidden="true" />
      </summary>
      <div className="nav-links">
        <button type="button" aria-current={isUserProfileActive ? "page" : undefined} onClick={() => goTo(profilePath)}>Mi perfil</button>
        <button type="button" onClick={toggleColorMode}>{colorModeIcon} {colorModeLabel}</button>
        <button type="button" onClick={handleLogout}>Salir</button>
      </div>
    </details>
  )

  const renderMobileTab = (
    label: string,
    path: string
  ) => {
    const active = isActive(path) || (path === "/orderRequests" && isActive("/orderRequests/add"))

    return (
      <Button
        flex={1}
        minW={0}
        h="58px"
        px={1}
        borderRadius="18px"
        aria-current={active ? "page" : undefined}
        variant="ghost"
        bg={active ? "appAccentSoft" : undefined}
        color={active ? "appAccent" : inactiveColor}
        onClick={() => goTo(path)}
      >
        <VStack spacing={1}>
          <NavigationIcon path={path} />
          <Text fontSize="10px" fontWeight="bold" lineHeight={1} noOfLines={1}>
            {label}
          </Text>
        </VStack>
      </Button>
    )
  }

  return (
    <>
      <Flex
        flex={1}
        minH={0}
        as="nav"
        aria-label="Navegación principal"
        display={{ base: "none", lg: "flex" }}
        direction="column"
        align="stretch"
        gap={2}
        w="100%"
      >
        <Box minH={0} overflowY="auto" flex="1" className="nav-scroll">
          <VStack align="stretch" spacing={1}>{primaryItems.map(renderNavButton)}</VStack>
          <Divider my={3} />
          {renderSections()}
        </Box>
        {renderAccount()}
      </Flex>

      <Box display={{ base: "block", lg: "none" }}>
        <HStack className="mobile-nav"
          position="fixed"
          left={0}
          right={0}
          bottom={0} pb="env(safe-area-inset-bottom)"
          zIndex="docked"
          spacing={1}
          w="100%"
          mx="auto"
          bg={mobileSurface}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="0"
          boxShadow="0 16px 40px rgba(15, 23, 42, 0.2)"
          px={2}
          py={2}
          justifyContent="space-between"
        >
          {primaryItems.some(item => item.path === "/") && renderMobileTab("Inicio", "/")}
          {primaryItems.some(item => item.path === "/sales") && renderMobileTab("Ventas", "/sales")}
          {canCreateSale && (
            <Button
              aria-label="Crear nueva venta"
              flex={1}
              minW={0}
              h="58px"
              px={1}
              borderRadius="18px"
              variant="ghost"
              onClick={() => goTo("/sales/add")}
            >
              <Flex
                alignItems="center"
                justifyContent="center"
                w="46px"
                h="46px"
                borderRadius="full"
                bg="#7416c4"
                color="white"
                boxShadow="0 14px 30px rgba(128, 90, 213, 0.35)"
                transform={isCreateSaleActive ? "translateY(-2px)" : undefined}
              >
                <AddIcon boxSize={4} />
              </Flex>
            </Button>
          )}
          {primaryItems.some(item => item.path === "/orderRequests") && renderMobileTab("Pedidos", "/orderRequests")}
          <Button
            flex={1}
            minW={0}
            h="58px"
            px={1}
            borderRadius="18px"
            aria-expanded={drawer.isOpen}
            bg={isMobileMenuActive ? "appAccentSoft" : undefined}
            color={isMobileMenuActive ? "appAccent" : inactiveColor}
            variant="ghost"
            onClick={drawer.onOpen}
          >
            <VStack spacing={1}>
              <HamburgerIcon boxSize={4} />
              <Text
                fontSize="10px"
                fontWeight="bold"
                lineHeight={1}
                noOfLines={1}
              >
                Menú
              </Text>
            </VStack>
          </Button>
        </HStack>

        <Drawer
          isOpen={drawer.isOpen}
          placement="bottom"
          onClose={drawer.onClose}
        >
          <DrawerOverlay />
          <DrawerContent maxH="85dvh"
            borderTopRadius="28px"
            bg={surfaceColor}
            pb="calc(env(safe-area-inset-bottom) + 16px)"
          >
            <DrawerCloseButton />
            <DrawerHeader pt={6}>Menú</DrawerHeader>
            <DrawerBody>
              <VStack alignItems="stretch" spacing={4}>
                <SimpleGrid columns={2} spacing={2}>
                  {primaryItems.map(renderDrawerButton)}
                </SimpleGrid>

                <Divider />

                <Box>{renderSections()}</Box>
                {renderAccount()}
              </VStack>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </Box>
    </>
  )
}

export default HeaderMenu
