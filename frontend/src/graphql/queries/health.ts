import { gql, type TypedDocumentNode } from '@apollo/client'

export type HealthQueryData = {
  health: string
}

export const HEALTH_QUERY: TypedDocumentNode<HealthQueryData> = gql`
  query Health {
    health
  }
`
