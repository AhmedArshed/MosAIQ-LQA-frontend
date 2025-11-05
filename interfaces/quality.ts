export interface Thresholds {
    minPass?: number;
    maxEPT?: number;
}

export interface Framework {
    id: number;
    name: string;
    summary?: string;
    model?: string;
    normalization?: string;
    thresholds: Thresholds;
    status?: string;
    isDefault?: boolean;
}
