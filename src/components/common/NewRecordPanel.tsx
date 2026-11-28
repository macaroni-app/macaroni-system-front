import type { ReactNode } from "react"
import { AddIcon } from "@chakra-ui/icons"
import { Badge, Button, Heading, Stack } from "@chakra-ui/react"

import { useCheckRole } from "../../hooks/useCheckRole"

interface Props {
  toolbar?: ReactNode
  countLabel?: string
  noRecords: number
  shortcut?: string
  buttonLabel: string
  title: string
  handleAddRecord: () => void
  roles: number[]
  showBulkBtn?: boolean
  handleAddBulkRecords?: () => void
}

const NewRecordPanel = ({
  toolbar,
  noRecords,
  countLabel,
  buttonLabel,
  shortcut,
  title,
  handleAddRecord,
  roles,
  showBulkBtn,
  handleAddBulkRecords,
}: Props) => {
  const { checkRole } = useCheckRole()

  return (
    <Stack className="page-heading" mt={6} mb={5} direction={{ base: "column", lg: "row" }} spacing={4}
      align={{ base: "stretch", lg: "center" }} justify="space-between">
      <Stack direction={{ base: countLabel ? "column" : "row", md: "row" }} align={{ base: countLabel ? "start" : "center", md: "center" }} spacing={{ base: 1, md: 3 }}>
        <Heading as="h1" size={{ base: "lg", md: "xl" }}>{title.charAt(0).toUpperCase() + title.slice(1)}</Heading>
        <Badge data-visible-count={countLabel ? true : undefined} colorScheme="brand" borderRadius="full" px={2.5} py={0.5}
          aria-label={countLabel ?? `${noRecords} registros`}>{countLabel ?? noRecords}</Badge>
      </Stack>
      <div className="heading-tools">{toolbar}
      {checkRole(roles) && (
        <Stack className="page-actions"
          direction={{ base: "column", md: "row" }}
          spacing={3}
          align={{ base: "stretch", md: "center" }}
          justify={{ base: "stretch", md: "flex-end" }}
        >
          {showBulkBtn !== undefined &&
            showBulkBtn &&
            handleAddBulkRecords !== undefined && (
              <Button
                onClick={() => handleAddBulkRecords()}
                colorScheme="brand"
                variant="outline"
                size={{ base: "md", md: "md" }}
                width={{ base: "100%", md: "auto" }}
                leftIcon={<AddIcon boxSize={3} />}
              >
                Masivo
              </Button>
            )}
          <Button
            onClick={() => handleAddRecord()}
            colorScheme="brand"
            variant="solid"
            size={{ base: "md", md: "md" }}
            width={{ base: "100%", md: "auto" }}
            leftIcon={<AddIcon boxSize={3} />}
          >
            {buttonLabel}{shortcut && <kbd className="shortcut">{shortcut}</kbd>}
          </Button>
        </Stack>
      )}</div>
    </Stack>
  )
}

export default NewRecordPanel
