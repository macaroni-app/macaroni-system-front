import { useState } from "react"
import {
  Input,
  Card,
  CardBody,
  Flex,
  Spacer,
  Stack,
  Skeleton,
} from "@chakra-ui/react"

import { useNavigate } from "react-router-dom"

// components
import Client from "./Client"
import WithoutResults from "../common/WithoutResults"
import NewRecordPanel from "../common/NewRecordPanel"

// custom hooks
import { useClients } from "../../hooks/useClients"
import { IClient } from "./types"
// import { useError } from "../../hooks/useError"

import ProfileBase from "../common/permissions"

const Clients = (): JSX.Element => {
  const queryClients = useClients({})

  const navigate = useNavigate()

  // const { throwError } = useError()

  // if (queryCategories?.isError) {
  //   throwError(queryCategories?.error)
  // }

  const handleAddClient = () => {
    navigate("/clients/add")
  }

  const clients = queryClients?.data as IClient[]

  const [search, setSearch] = useState("")
  const term = search.trim().toLocaleLowerCase()
  const matchingClients = clients?.filter(client =>
    [client.name, client.documentNumber, client.address].some(value =>
      String(value ?? "").toLocaleLowerCase().includes(term)
    )
  )
  const clientList = matchingClients?.map((client) => {
    if (client._id !== undefined && client.createdAt !== undefined) {
      return <Client key={client?._id + client?.createdAt} client={client} />
    }
  })

  if (queryClients?.isLoading) {
    return (
      <>
        <Card variant="outline" mt={5} mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="20px" />
              <Skeleton height="20px" />
              <Skeleton height="20px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="filled" mb={3}>
          <CardBody>
            <Flex>
              <Spacer />
              <Skeleton
                width={"170px"}
                startColor="purple.500"
                endColor="purple.300"
                height="40px"
                borderRadius={"5px"}
              />
            </Flex>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
        <Card variant="outline" mb={3}>
          <CardBody>
            <Stack>
              <Skeleton height="10px" />
              <Skeleton height="10px" />
              <Skeleton height="10px" />
            </Stack>
          </CardBody>
        </Card>
      </>
    )
  }

  return (
    <>
      {!queryClients?.isError && !queryClients?.isLoading && (
        <NewRecordPanel
          handleAddRecord={handleAddClient}
          noRecords={clientList?.length}
          title="clientes"
          buttonLabel="Nuevo cliente"
          roles={ProfileBase.clients.create}
        />
      )}

      <h2 className="list-title">Directorio de clientes</h2>
      {!queryClients.isError && <Input mb={4} type="search" aria-label="Buscar clientes" placeholder="Buscar por nombre, documento o dirección" value={search} onChange={event => setSearch(event.target.value)} />}
      {term && clients?.length > 0 && !clientList?.length && <WithoutResults text="No se encontraron clientes." />}
      {!queryClients?.isError &&
        queryClients?.data?.length !== undefined &&
        queryClients?.data?.length > 0 &&
        !queryClients?.isLoading && <div className="record-list"><div className="client-row row-labels"><span>Nombre</span><span>Documento</span><span>Dirección</span><span>Estado</span><span></span></div>{clientList}</div>}
      {!queryClients?.isError &&
        queryClients?.data?.length === 0 &&
        !queryClients?.isLoading && (
          <WithoutResults text={"No hay clientes cargados."} />
        )}
    </>
  )
}

export default Clients
