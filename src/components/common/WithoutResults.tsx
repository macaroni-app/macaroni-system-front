import { SearchIcon } from "@chakra-ui/icons"
import { Flex, Text } from "@chakra-ui/react"

export default function WithoutResults({ text }: { text: string }) {
  return (
    <Flex role="status" align="center" justify="center" gap={3} py={8} px={4} color="appMutedText">
      <SearchIcon aria-hidden="true" />
      <Text>{text}</Text>
    </Flex>
  )
}
