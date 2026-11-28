import { Card, CardBody, Flex, Text, useColorModeValue } from "@chakra-ui/react"

import { displayMoney } from "../../utils/displayMoney"

interface Props {
  title: string
  amount: number
  secondary?: { label: string; value: string }
  size?: number
  fontColor: string
}

const SimpleBoard = ({ title, amount, size = 1, fontColor, secondary }: Props) => {
  const titleColor = useColorModeValue("gray.600", "gray.400")
  const valueColor = useColorModeValue(fontColor || "gray.900", "white")

  return (
    <Card variant="outline">
      <CardBody>
        <Flex direction="column" gap={2}>
          <Text color={titleColor} fontSize="sm" fontWeight="semibold">{title}</Text>
          <Text fontSize={{ base: "xl", md: "2xl" }} letterSpacing="-0.035em" sx={{ fontVariantNumeric: "tabular-nums" }} overflowWrap="anywhere" as="b" color={valueColor}>
            {displayMoney.format(size > 0 && Number.isFinite(amount) ? amount : 0)}
          </Text>
          {secondary && (
            <Flex gap={2} align="baseline" wrap="wrap" pt={2} borderTopWidth="1px" borderColor="appBorder">
              <Text fontSize="sm" color="appMutedText">{secondary.label}</Text>
              <Text fontSize="sm" fontWeight="semibold" sx={{ fontVariantNumeric: "tabular-nums" }}>{secondary.value}</Text>
            </Flex>
          )}
        </Flex>
      </CardBody>
    </Card>
  )
}

export default SimpleBoard
