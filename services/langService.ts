import { apiRequest } from './api'

export type Language = {
  id: number
  name: string
  native_name: string
  code: string
  client_code: string
  region: string
  direction: "LTR" | "RTL"
  status: string
  created_at: string
  updated_at: string
}

export type LanguageResponse = {
  data: Language[]
}

export async function getLanguages(): Promise<LanguageResponse> {
  return apiRequest('/languages/list/', 'GET')
}
