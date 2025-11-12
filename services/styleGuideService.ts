import { apiRequest } from './api'
import type { Resource as StyleGuide } from '@/types/resources'

// Backend response shapes - keep flexible as server shape may vary
export type StyleGuideItem = {
    id: number
    name: string
    // optional language fields — server may provide an array or source/target
    languages?: Array<{ id?: number; code?: string; name?: string }> | null
    source_language?: { id?: number; code?: string; name?: string } | null
    target_language?: { id?: number; code?: string; name?: string } | null
    is_processed?: boolean
    is_saved?: boolean
    created_by?: string | null
    created_at?: string | null
    updated_at?: string | null
    // any other status flags
    status?: string | null
}

export type StyleGuideListPayload = {
    client_id?: number
    client_name?: string
    style_guides?: StyleGuideItem[]
    count?: number
}

/** Raw request — returns the server envelope. */
export async function getClientStyleGuidesRaw(clientId: number, token?: string) {
    const url = `/style-guide/client/${clientId}/`
    return apiRequest(url, 'GET', undefined, token) as Promise<{
        status?: string
        message?: string
        data?: StyleGuideListPayload
        meta?: any
    }>
}

function extractLanguages(item: StyleGuideItem): string[] {
    // Prefer explicit languages array
    if (Array.isArray(item.languages) && item.languages.length > 0) {
        return item.languages.map((l) => l?.name || l?.code || '').filter(Boolean)
    }

    // Fallback to source/target pair
    const src = item.source_language?.name || item.source_language?.code
    const trg = item.target_language?.name || item.target_language?.code
    const pair = [src, trg].filter(Boolean) as string[]
    if (pair.length > 0) return pair

    // Last resort: use status or name of the item as a single-language placeholder
    return []
}

function mapItemToResource(item: StyleGuideItem): StyleGuide {
    return {
        id: item.id,
        name: item.name,
        uploadedBy: item.created_by || 'Unknown',
        uploadDate: item.created_at ? item.created_at.slice(0, 10) : '',
        // infer status from is_saved / is_processed like termBaseService
        status: item.is_saved || item.is_processed ? 'Active' : 'Processing',
        languages: extractLanguages(item),
    }
}

/** Convenience: return mapped Resource[] for the client style guides. */
export async function getClientStyleGuides(clientId: number, token?: string): Promise<StyleGuide[]> {
    const raw = await getClientStyleGuidesRaw(clientId, token)
    const payload = raw?.data
    if (!payload) return []
    const list = payload.style_guides || []
    if (!Array.isArray(list)) return []
    return list.map(mapItemToResource)
}

/** Raw delete request — delete a style guide by id */
export async function deleteStyleGuideRaw(styleGuideId: number, token?: string) {
    const url = `/style-guide/${styleGuideId}/`
    return apiRequest(url, 'DELETE', undefined, token) as Promise<{
        status?: string
        message?: string
        data?: any
        meta?: any
    }>
}

/** Convenience: delete and return whether the server reported success */
export async function deleteStyleGuide(styleGuideId: number, token?: string): Promise<boolean> {
    const res = await deleteStyleGuideRaw(styleGuideId, token)
    // consider status 'success' or HTTP 204 scenarios — be permissive
    const ok = res && (res.status === 'success' || res.status === 'ok' || (res.message && /deleted/i.test(res.message)))
    return Boolean(ok)
}

/** Raw request to get style guide text content */
export async function getStyleGuideTextRaw(styleGuideId: number, token?: string) {
    const url = `/style-guide/${styleGuideId}/text/`
    return apiRequest(url, 'GET', undefined, token) as Promise<{
        status?: string
        message?: string
        data?: {
            id?: number
            name?: string
            // server may provide content in different fields
            text?: string
            content?: string
            content_backup?: string
        }
        meta?: any
    }>
}

/** Convenience: get style guide text content */
export async function getStyleGuideText(styleGuideId: number, token?: string): Promise<string> {
    const res = await getStyleGuideTextRaw(styleGuideId, token)
    // Return the first available content field. The backend may return
    // `text`, `content`, or `content_backup` depending on processing.
    const content = res?.data?.text || res?.data?.content || res?.data?.content_backup || ''
    return content
}

export default {
    getClientStyleGuides,
    getClientStyleGuidesRaw,
    deleteStyleGuide,
    deleteStyleGuideRaw,
    getStyleGuideText,
    getStyleGuideTextRaw,
}
