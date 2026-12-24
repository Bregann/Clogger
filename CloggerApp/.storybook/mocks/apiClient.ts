import { fn } from 'storybook/test'
import { ApiMock, ApiMocks, ApiRequest, isApiError, isApiLoading } from '../storyApi'

// Stands in for helpers/apiClient (see main.ts): nothing leaves the browser. Each story lists the responses it needs in
// `parameters.api`, keyed by method and path (`'GET /api/home/GetUserHeaderStats'`), and preview.tsx hands them in here.
// Like the real clients, a 4xx (but 401, which the real client turns into a token refresh) comes back as a response with its status and a 5xx is thrown. A GET with no response
// listed is a 404, so a story shows what it would without that data.

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface StoryResponse<T> {
  data: T
  status: number
  statusText: string
}

let mocks: ApiMocks = {}

/** Every request a component made, for a story's play function: `expect(apiCalls).toHaveBeenCalledWith('POST', '/api/...', body)` */
export const apiCalls = fn().mockName('api')

export const setApiMocks = (next: ApiMocks | undefined): void => {
  mocks = Object.fromEntries(Object.entries(next ?? {}).map(([key, value]) => [key.toLowerCase(), value]))
}

const findMock = (method: HttpMethod, url: string): ApiMock | undefined => {
  const path = url.split('?')[0]
  return mocks[`${method} ${url}`.toLowerCase()] ?? mocks[`${method} ${path}`.toLowerCase()]
}

const never = <T>(): Promise<T> => new Promise<T>(() => undefined)

async function respond<T> (method: HttpMethod, url: string, body?: unknown): Promise<StoryResponse<T>> {
  apiCalls(method, url, body)
  const mock = findMock(method, url)

  if (mock === undefined) {
    return method === 'GET'
      ? { status: 404, statusText: 'Not Found', data: `No story response for GET ${url.split('?')[0]}` as T }
      : { status: 200, statusText: 'OK', data: undefined as T }
  }

  const request: ApiRequest = { method, endpoint: url, body }
  const value = typeof mock === 'function' ? await mock(request) : mock

  if (isApiLoading(value)) {
    return never()
  }

  if (isApiError(value)) {
    if (value.status >= 500) {
      throw Object.assign(new Error(value.message), { response: { status: value.status, data: value.message } })
    }

    return { status: value.status, statusText: value.message, data: value.message as T }
  }

  return { status: 200, statusText: 'OK', data: value as T }
}

// The real clients are axios instances; these are the calls the hooks make
const storyClient = {
  get: <T>(url: string): Promise<StoryResponse<T>> => respond<T>('GET', url),
  delete: <T>(url: string, config?: { data?: unknown }): Promise<StoryResponse<T>> => respond<T>('DELETE', url, config?.data),
  post: <T>(url: string, body?: unknown): Promise<StoryResponse<T>> => respond<T>('POST', url, body),
  put: <T>(url: string, body?: unknown): Promise<StoryResponse<T>> => respond<T>('PUT', url, body),
  patch: <T>(url: string, body?: unknown): Promise<StoryResponse<T>> => respond<T>('PATCH', url, body),
}

export const authApiClient = storyClient
export const noAuthApiClient = storyClient
