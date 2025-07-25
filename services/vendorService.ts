import { apiRequest } from './api'
import { Vendor } from '@/interfaces/vendors'

export async function getVendors(): Promise<Vendor[]> {
  return apiRequest<Vendor[]>('/vendors/list', 'GET')
}

export async function getVendor(id: number): Promise<Vendor> {
  return apiRequest<Vendor>(`/vendors/${id}/`, 'GET')
}

export async function createVendor(vendorData: Partial<Vendor>): Promise<Vendor> {
  return apiRequest<Vendor>('/vendors/', 'POST', vendorData)
}

export async function updateVendor(id: number, vendorData: Partial<Vendor>): Promise<Vendor> {
  return apiRequest<Vendor>(`/vendors/${id}/`, 'PUT', vendorData)
}

export async function deleteVendor(id: number): Promise<void> {
  return apiRequest<void>(`/vendors/${id}/`, 'DELETE')
}


