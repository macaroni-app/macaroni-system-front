import { Icon } from "@chakra-ui/react"

const paths: Record<string, string> = {
  "/": "M3 10 12 3l9 7v10h-6v-7H9v7H3z",
  "/sales": "M2 3h3l3 12h11l3-9H6 M10 20h.01 M18 20h.01",
  "/orderRequests": "M7 4h11a2 2 0 0 1 2 2v15H4V6a2 2 0 0 1 2-2h1 M8 3h8v4H8z M8 11h8 M8 15h5",
  "/inventories": "m12 3 9 5-9 5-9-5z M3 8v9l9 5 9-5V8 M12 13v9",
  "/products": "M3 4h9l9 9-8 8-10-10z M7.5 8h.01",
  "/clients": "M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21v-2a7 7 0 0 1 14 0v2 M18 5a4 4 0 0 1 0 7 M20 15a5 5 0 0 1 2 5",
}

export default function NavigationIcon({ path }: { path: string }) {
  return <Icon viewBox="0 0 24 24" boxSize="1.15em" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={paths[path]} />
  </Icon>
}
