import React from 'react';
import type { Task } from '../types';
import { clsx } from 'clsx';
import { X, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

interface TaskDayModalProps {
    date: string | null; // YYYY-MM-DD
    tasks: Task[];
    onClose: () => void;
    onTaskClick: (id: string) => void;
}

export const TaskDayModal: React.FC<TaskDayModalProps> = ({
    date,
    tasks,
    onClose,
    onTaskClick,
}) => {
    if (!date) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-lg text-gray-900">
                        {format(new Date(date), 'yyyy. MM. dd')}
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* List */}
                <div className="max-h-[60vh] overflow-y-auto p-4 flex flex-col gap-3">
                    {tasks.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm">
                            Empty list
                        </div>
                    ) : (
                        tasks.map(task => {
                            const isCompleted = task.status === 'completed';
                            return (
                                <div
                                    key={task.id}
                                    className={clsx(
                                        "p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors active:scale-95",
                                        isCompleted
                                            ? "border-green-200 bg-green-50/30"
                                            : "border-gray-100 hover:bg-gray-50"
                                    )}
                                    onClick={() => onTaskClick(task.id)}
                                >
                                    <div className={clsx(
                                        "mt-0.5",
                                        isCompleted ? "text-green-500" : "text-gray-400"
                                    )}>
                                        {isCompleted ? <CheckCircle2 size={16} /> : <div className="w-4 h-4 rounded-full border-2 border-gray-300" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className={clsx(
                                            "text-sm font-medium truncate",
                                            isCompleted && "line-through text-gray-400"
                                        )}>
                                            {task.title}
                                        </h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-mono">
                                                {Math.ceil(task.remainingSeconds / 60)}m
                                            </span>
                                            {isCompleted && task.completionRating !== undefined && (
                                                <span className="text-[10px] text-green-600 font-bold">
                                                    {task.completionRating}%
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

            </div>
        </div>
    );
};
