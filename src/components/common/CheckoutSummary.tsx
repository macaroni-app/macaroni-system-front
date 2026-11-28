import type { ReactNode } from "react"
import { Button, Card, CardBody, Heading, Stack, Text } from "@chakra-ui/react"

interface Props {
  title: string
  children?: ReactNode
  total: string
  details?: string
  submitLabel: string
  onCancel: () => void
  readOnly?: boolean
}

export default function CheckoutSummary({ title, children, total, details, submitLabel, onCancel, readOnly }: Props) {
  return (
    <Card as="aside" variant="outline" alignSelf="start" position={{ xl: "sticky" }} top={6}>
      <CardBody>
        <Stack spacing={3}>
          <Heading size="md">{title}</Heading>
          {details && <Text color="appMutedText" fontSize="sm">{details}</Text>}
          {children}
          <div className="checkout-total"><strong>Total</strong>
          <Text fontWeight="bold" fontSize="2xl" lineHeight="short">{total}</Text></div>
          {!readOnly && <Button type="submit" colorScheme="brand">{submitLabel}</Button>}
          <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        </Stack>
      </CardBody>
    </Card>
  )
}
