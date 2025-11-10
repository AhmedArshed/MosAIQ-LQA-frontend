import { apiRequest } from './api'
import type { Resource as TermBase } from '@/types/resources'

// Backend response shapes
export type TermBaseItem = {
    id: number
    name: string
    source_language: { id: number; code: string; name: string } | null
    target_language: { id: number; code: string; name: string } | null
    is_processed: boolean
    is_saved: boolean
    file_name?: string | null
    total_entries?: number
    src_header?: string | null
    trg_header?: string | null
    created_by?: string | null
    created_at?: string | null
    updated_at?: string | null
}

export type TermBaseListPayload = {
    client_id: number
    client_name?: string
    term_bases: TermBaseItem[]
    count?: number
}

/** Raw request — returns the server envelope. */
export async function getClientTermBasesRaw(clientId: number, token?: string) {
    const url = `/term-base/client/${clientId}/`
    return apiRequest(url, 'GET', undefined, token) as Promise<{
        status?: string
        message?: string
        data?: TermBaseListPayload
        meta?: any
    }>
}

/**
 * Map a backend term base item to our UI Resource type.
 */
function mapItemToResource(item: TermBaseItem): TermBase {
    return {
        id: item.id,
        name: item.name,
        uploadedBy: item.created_by || 'Unknown',
        uploadDate: item.created_at ? item.created_at.slice(0, 10) : '',
        status: item.is_saved || item.is_processed ? 'Active' : 'Processing',
        languages: [
            item.source_language?.name || '',
            item.target_language?.name || '',
        ].filter(Boolean),
    }
}

/**
 * Convenience: return mapped Resource[] for the client term bases.
 */
export async function getClientTermBases(clientId: number, token?: string): Promise<TermBase[]> {
    const raw = await getClientTermBasesRaw(clientId, token)
    const payload = raw?.data
    if (!payload || !Array.isArray(payload.term_bases)) return []
    return payload.term_bases.map(mapItemToResource)
}

export default {
    getClientTermBases,
    getClientTermBasesRaw,
}
