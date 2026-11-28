import { forwardRef } from "react"
import { IconButton, type IconButtonProps, useColorModeValue } from "@chakra-ui/react"

interface Props extends Omit<IconButtonProps, "aria-label"> {
  ariaLabel?: string
}

const ActionMenuButton = forwardRef<HTMLButtonElement, Props>(
  ({ ariaLabel = "Acciones", ...props }, ref) => {
    const color = useColorModeValue("gray.600", "gray.100")
    const hoverBg = useColorModeValue("gray.100", "whiteAlpha.120")
    const activeBg = useColorModeValue("gray.200", "whiteAlpha.180")

    return (
      <IconButton
        ref={ref}
        alignSelf="end"
        variant="outline"
        color={color}
        size="md"
        minW="36px"
        h="32px"
        borderRadius="12px"
        _hover={{ bg: hoverBg }}
        _active={{ bg: activeBg }}
        icon={
          <span aria-hidden="true">•••</span>
        }
        aria-label={ariaLabel}
        {...props}
      />
    )
  }
)

ActionMenuButton.displayName = "ActionMenuButton"

export default ActionMenuButton
