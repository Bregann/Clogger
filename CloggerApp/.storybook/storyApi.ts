// What a story can answer an API request with, in `parameters.api`:
//   'GET /api/collections/GetCollections': { collections: [...] }     the response body
//   'GET /api/collections/GetCollections': apiError(500, 'Down')      a failed request, with its message
//   'GET /api/collections/GetCollections': apiLoading                 a request that never finishes
//   'POST /api/collections/AddNewCollection': (request) => 7          worked out from the request
// Keys are matched without regard to case, first with the query string and then without it.

export interface ApiRequest {
  method: string
  endpoint: string
  body: unknown
}

interface ApiErrorValue {
  kind: 'apiError'
  status: number
  message: string
}

const loading = { kind: 'apiLoading' } as const

export type ApiValue = unknown
export type ApiMock = ApiValue | ((_request: ApiRequest) => ApiValue | Promise<ApiValue>)
export type ApiMocks = Record<string, ApiMock>

export const apiLoading = loading

export const apiError = (status: number, message: string): ApiErrorValue => ({ kind: 'apiError', status, message })

export const isApiError = (value: unknown): value is ApiErrorValue =>
  typeof value === 'object' && value !== null && (value as { kind?: string }).kind === 'apiError'

// Checked by kind, not identity: Storybook merges a story's `parameters.api` into the meta's key by key, so a story's
// apiLoading over a meta's response body arrives as a copy with the body's fields too
export const isApiLoading = (value: unknown): value is typeof loading =>
  typeof value === 'object' && value !== null && (value as { kind?: string }).kind === 'apiLoading'
