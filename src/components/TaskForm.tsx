import React, { useState } from 'react';
import type { Task } from '../types';
import { clsx } from 'clsx';
import { X } from 'lucide-react';

interface TaskFormProps {
    initialData?: Partial<Task>;
    onSave: (task: Omit<Task, 'id' | 'createdAt'>, isUpdate?: boolean) => void;
    onCancel: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ initialData, onSave, onCancel }) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [details, setDetails] = useState(initialData?.details || '');
    const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
    const [duration, setDuration] = useState<string>(initialData?.durationMinutes?.toString() || '25');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) return;

        // Validate duration
        const durationNum = parseInt(duration, 10);
        if (isNaN(durationNum) || durationNum < 1 || durationNum > 60) {
            setError('1-60까지 올바른 숫자를 입력해주세요');
            return;
        }

        onSave({
            title,
            details,
            date,
            durationMinutes: durationNum,
            // Status and remainingSeconds are managed by App for updates, 
            // or defaulted for new tasks in App. We managed editable fields only here.
            // If updating, we trust App to merge. But passing relevant fields helps.
            status: initialData?.status || 'pending',
            remainingSeconds: initialData?.remainingSeconds ?? durationNum * 60,
        }, !!initialData);
    };



    return (
        <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold tracking-tight">
                    {initialData ? 'Edit Task' : 'New Task'}
                </h2>
                <button
                    onClick={onCancel}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                >
                    <X size={20} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                {/* Date Row */}
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Date</label>
                    <input
                        type="date"
                        required
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

                {/* Title Input */}
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Title</label>
                    <input
                        type="text"
                        placeholder="What are you working on?"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all placeholder:text-gray-400"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        autoFocus
                    />
                </div>

                {/* Details Input */}
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Note (Optional)</label>
                    <textarea
                        placeholder="Add details..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none h-24 placeholder:text-gray-400"
                        value={details}
                        onChange={(e) => setDetails(e.target.value)}
                    />
                </div>

                {/* Duration Input */}
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Duration (Minutes)</label>

                    <div className="relative">
                        <input
                            type="number"
                            min="1"
                            max="60"
                            value={duration}
                            onChange={(e) => {
                                setDuration(e.target.value);
                                setError(null);
                            }}
                            className={clsx(
                                "w-full bg-gray-50 border rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 transition-all",
                                error ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:ring-black/5"
                            )}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">min</span>
                    </div>

                    {error && (
                        <p className="text-xs text-red-500 ml-1">{error}</p>
                    )}

                    {/* Quick Duration Buttons (4x2 Grid) */}
                    <div className="grid grid-cols-4 gap-2">
                        {[5, 10, 15, 20, 25, 30, 45, 60].map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => {
                                    setDuration(m.toString());
                                    setError(null);
                                }}
                                className={clsx(
                                    "px-3 py-2 rounded-full text-sm font-medium transition-all text-center",
                                    duration === m.toString()
                                        ? "bg-black text-white shadow-md scale-105"
                                        : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                                )}
                            >
                                {m}m
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={!title}
                    className="mt-2 w-full bg-black text-white font-bold py-4 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-xl"
                >
                    {initialData ? 'Update Task' : 'Create Task'}
                </button>

            </form>
        </div>
    );
};
