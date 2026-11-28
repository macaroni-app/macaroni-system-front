import { Menu, MenuButton, MenuDivider, MenuItem, MenuList, Portal, useColorModeValue } from "@chakra-ui/react"
import { CheckIcon, DeleteIcon, EditIcon, NotAllowedIcon, ViewIcon } from "@chakra-ui/icons"
import ActionMenuButton from "./ActionMenuButton"
import { useCheckRole } from "../../hooks/useCheckRole"

interface Props {
  name?: string
  entity: string
  active?: boolean
  permissions: { viewActions: number[], view: number[], edit: number[], deactivate: number[], delete: number[] }
  onDetails?: () => void
  onEdit: () => void
  onToggle?: () => void
  onDelete: () => void
}

export default function CatalogActions({ name, entity, active, permissions, onDetails, onEdit, onToggle, onDelete }: Props) {
  const { checkRole } = useCheckRole()
  const danger = useColorModeValue("red.600", "red.300")
  if (!checkRole(permissions.viewActions)) return null

  return <td className="asset-actions">
    <Menu placement="bottom-end" isLazy>
      <MenuButton as={ActionMenuButton} ariaLabel={`Acciones de ${name || entity}`}
        boxSize="38px" bg="appAccentSoft" color="appAccent" borderColor="appBorder"
        _hover={{ borderColor: "appAccent" }} _expanded={{ borderColor: "appAccent" }} />
      <Portal>
        <MenuList minW="12rem" p={1.5} bg="appSurfaceAlt" borderColor="appBorder" borderRadius="xl" boxShadow="xl"
          sx={{ "& [role=menuitem]": { bg: "transparent", borderRadius: "md", minH: "40px", fontWeight: 500 },
            "& [role=menuitem]:is(:hover,:focus)": { bg: "appAccentSoft" } }}>
          {onDetails && checkRole(permissions.view) &&
            <MenuItem icon={<ViewIcon />} onClick={onDetails}>Ver detalles</MenuItem>}
          {checkRole(permissions.edit) &&
            <MenuItem icon={<EditIcon />} onClick={onEdit}>Editar {entity}</MenuItem>}
          {onToggle && checkRole(permissions.deactivate) &&
            <MenuItem icon={active ? <NotAllowedIcon /> : <CheckIcon />} onClick={onToggle}>
              {active ? "Desactivar" : "Activar"} {entity}
            </MenuItem>}
          {checkRole(permissions.delete) && <>
            <MenuDivider my={1} borderColor="appBorder" />
            <MenuItem icon={<DeleteIcon />} color={danger} onClick={onDelete}>Eliminar {entity}</MenuItem>
          </>}
        </MenuList>
      </Portal>
    </Menu>
  </td>
}
