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
        // map optional headers and saved flag into UI Resource
        srcHeader: item.src_header || null,
        trgHeader: item.trg_header || null,
        isSaved: Boolean(item.is_saved),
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

/** Raw delete request — delete a term-base data entry by termBaseId and dataId */
export async function deleteTermBaseDataRaw(termBaseId: number, dataId: number, token?: string) {
    const url = `/term-base/${termBaseId}/data/${dataId}/`
    return apiRequest(url, 'DELETE', undefined, token) as Promise<{
        status?: string
        message?: string
        data?: any
        meta?: any
    }>
}

/** Convenience: delete and return whether the server reported success */
export async function deleteTermBaseData(termBaseId: number, dataId: number, token?: string): Promise<boolean> {
    const res = await deleteTermBaseDataRaw(termBaseId, dataId, token)
    // Server may return a message like "Entry deleted successfully" or provide deleted_index
    const anyRes = res as any
    const ok = Boolean(
        (res && (res.status === 'success' || res.status === 'ok')) ||
        (res && res.message && /deleted/i.test(String(res.message))) ||
        (typeof anyRes.deleted_index === 'number') ||
        (anyRes.data && (anyRes.data.deleted_index !== undefined))
    )
    return ok
}

/** Raw request — update term base metadata or flags (server expects this shape) */
export type UpdateTermBasePayload = {
    term_base_id: number
    name?: string
    src_header?: string | null
    trg_header?: string | null
    is_saved?: boolean
}

export async function updateTermBaseRaw(payload: UpdateTermBasePayload, token?: string) {
    const url = `/term-base/update-terms/`
    // Backend may return either an envelope { status, message, data }
    // or a flat object with the updated fields including `success`.
    return apiRequest(url, 'PUT', payload, token) as Promise<
        | {
            status?: string
            message?: string
            data?: any
            meta?: any
        }
        | (UpdateTermBasePayload & {
            success?: boolean
            term_base_id?: number
            is_processed?: boolean
            file_path?: string
            file_name?: string
            term_pairs_count?: number
            message?: string
        })
    >
}

/** Convenience: call update and return whether server reported success */
export async function updateTermBase(payload: UpdateTermBasePayload, token?: string): Promise<boolean> {
    const res = await updateTermBaseRaw(payload, token)
    // Accept multiple server shapes: `success: true`, `status: 'success'`, or message text
    const anyRes = res as any
    const ok = Boolean(
        (anyRes && anyRes.success === true) ||
        (anyRes && (anyRes.status === 'success' || anyRes.status === 'ok')) ||
        (anyRes && anyRes.message && /updated|success/i.test(String(anyRes.message)))
    )
    return ok
}

/** Raw request — delete a term base by id */
export async function deleteTermBaseRaw(termBaseId: number, token?: string) {
    const url = `/term-base/${termBaseId}/delete/`
    return apiRequest(url, 'DELETE', undefined, token) as Promise<{
        status?: string
        message?: string
        data?: any
        meta?: any
    }>
}

/** Convenience: delete a term base and return whether the server reported success */
export async function deleteTermBase(termBaseId: number, token?: string): Promise<boolean> {
    const res = await deleteTermBaseRaw(termBaseId, token)
    const anyRes = res as any
    const ok = Boolean(
        (anyRes && (anyRes.status === 'success' || anyRes.status === 'ok')) ||
        (anyRes && anyRes.message && /deleted|success/i.test(String(anyRes.message))) ||
        (anyRes && anyRes.data && anyRes.data.deleted_index !== undefined)
    )
    return ok
}

export default {
    getClientTermBases,
    getClientTermBasesRaw,
    deleteTermBaseData,
    deleteTermBaseDataRaw,
    updateTermBase,
    updateTermBaseRaw,
}
