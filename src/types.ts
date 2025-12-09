export interface Task {
    id: string;
    title: string;
    details: string;
    date: string; // YYYY-MM-DD
    durationMinutes: number;
    remainingSeconds: number; // For persistence and context switching
    createdAt: number;
    completedAt?: number; // Timestamp for when rating was submitted
    status: 'pending' | 'running' | 'paused' | 'completed';
    completionRating?: number; // 0-100
}

export type ViewMode = 'list' | 'grid' | 'calendar';
