import { Box, Flex, Text } from "@chakra-ui/react"

import HeaderMenu from "./HeaderMenu"

const Header = (): JSX.Element => (
  <Box display={{ lg: "flex" }} flexDirection="column" as="header" className="app-masthead" bg="#300c33" color="white" position={{ lg: "fixed" }}
    insetInlineStart={0} top={0} w={{ lg: "clamp(208px, 16vw, 248px)" }} h={{ lg: "100dvh" }} zIndex="docked"
    px={{ base: 4, lg: 4 }} py={{ base: 3, lg: 7 }}>
    <Flex align="center" gap={3} mb={{ base: 0, lg: 8 }}>
      <Box aria-hidden="true" w={9} h={7} bgGradient="linear(115deg, #A066D7 12%, #E9D1FF 42%, #AA66D4 58%, #D7A6FF 84%)"
        sx={{ clipPath: "polygon(0 100%, 17% 5%, 34% 5%, 50% 48%, 67% 5%, 84% 5%, 100% 100%, 77% 100%, 70% 58%, 56% 88%, 44% 88%, 30% 58%, 23% 100%)" }} />
      <Text fontFamily="heading" fontSize="xl" fontWeight="bold" letterSpacing="-0.04em">
        Macaroni
      </Text>
    </Flex>
    <HeaderMenu />
  </Box>
)

export default Header
