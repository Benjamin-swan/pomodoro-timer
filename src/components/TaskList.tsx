import React, { useState } from 'react';
import type { Task } from '../types';
import { clsx } from 'clsx';
import { Clock, ChevronDown, ChevronUp, Edit2, Trash2, CheckCircle2, RotateCcw, CheckSquare, Square } from 'lucide-react';
import { format } from 'date-fns';

interface TaskListProps {
    tasks: Task[];
    activeTaskId: string | null;
    selectedTaskIds: Set<string>;
    isDeleteMode: boolean; // New prop
    onToggleSelect?: (id: string) => void; // New optional prop (handled by App)
    onTaskClick: (id: string) => void;
    onUpdateTask: (id: string, updates: Partial<Task>) => void;
    onDeleteTask: (id: string) => void;
    onEditTask: (task: Task) => void;
    className?: string;
}

export const TaskList: React.FC<TaskListProps> = ({
    tasks,
    activeTaskId,
    selectedTaskIds,
    isDeleteMode,
    onToggleSelect,
    onTaskClick,
    onUpdateTask,
    onDeleteTask,
    onEditTask,
    className,
}) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [ratingModeId, setRatingModeId] = useState<string | null>(null);

    const toggleExpand = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setExpandedId(prev => prev === id ? null : id);
        setRatingModeId(null);
    };

    const groupedTasks = tasks.reduce((acc, task) => {
        const dateKey = task.date;
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(task);
        return acc;
    }, {} as Record<string, Task[]>);

    const sortedDates = Object.keys(groupedTasks).sort((a, b) => b.localeCompare(a));

    return (
        <div className={clsx("w-full max-w-md flex flex-col gap-6 pb-20", className)}>
            {sortedDates.map((dateKey) => {
                let headerLabel = dateKey;
                const today = new Date().toISOString().split('T')[0];
                if (dateKey === today) headerLabel = "Today";

                return (
                    <div key={dateKey} className="flex flex-col gap-3">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">{headerLabel}</h3>

                        {groupedTasks[dateKey].map((task) => {
                            const isActive = task.id === activeTaskId;
                            const isCompleted = task.status === 'completed';
                            const isExpanded = expandedId === task.id;
                            const isRated = task.completionRating !== undefined;
                            const isRatingMode = ratingModeId === task.id;
                            const isSelected = selectedTaskIds.has(task.id);

                            return (
                                <div
                                    key={task.id}
                                    className={clsx(
                                        "relative flex group transition-all duration-300",
                                        isDeleteMode ? "gap-3 items-center" : ""
                                    )}
                                >
                                    {/* Delete Checkbox - Appears in Delete Mode */}
                                    {isDeleteMode && (
                                        <button
                                            onClick={() => onToggleSelect && onToggleSelect(task.id)}
                                            className="text-gray-300 hover:text-red-500 transition-colors shrink-0"
                                        >
                                            {isSelected ? (
                                                <CheckSquare size={24} className="text-red-500" />
                                            ) : (
                                                <Square size={24} />
                                            )}
                                        </button>
                                    )}

                                    {/* Card Content */}
                                    <div
                                        className={clsx(
                                            "flex-1 relative flex flex-col rounded-2xl border backdrop-blur-sm transition-all duration-300 overflow-hidden",
                                            // V3.7 Polish: Increase Padding (p-4 -> p-5)
                                            "p-5",
                                            isCompleted
                                                ? "border-green-400 bg-green-50/10"
                                                : isActive
                                                    ? "border-black bg-white shadow-lg scale-[1.01] z-10"
                                                    : "border-gray-100 bg-white/50 hover:bg-white/80"
                                        )}
                                        onClick={() => {
                                            if (isDeleteMode) {
                                                onToggleSelect && onToggleSelect(task.id);
                                            } else if (!isCompleted) {
                                                onTaskClick(task.id);
                                            }
                                        }}
                                    >
                                        {/* Header Row: Flex Aligned */}
                                        <div className="flex items-center justify-between gap-4">

                                            {/* Title & Badge */}
                                            <div className="flex-1 min-w-0 flex items-center gap-3">
                                                <h4 className={clsx(
                                                    "font-medium truncate transition-colors leading-none pb-0.5", // Polish: leading-none for alignment
                                                    isCompleted ? "text-gray-500 line-through decoration-gray-300" : "text-gray-900"
                                                )}>
                                                    {task.title}
                                                </h4>

                                                {/* Badge - Adjusted placement */}
                                                <div className="flex items-center gap-2 text-xs shrink-0">
                                                    {isCompleted && <CheckCircle2 size={14} className="text-green-500" />}
                                                    <span className={clsx(
                                                        "font-mono px-2 py-1 rounded-full flex items-center gap-1 text-[10px] font-bold tracking-wide",
                                                        isCompleted ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                                                    )}>
                                                        <Clock size={10} />
                                                        {isCompleted ? "Done" : `${Math.ceil(task.remainingSeconds / 60)}m`}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Expand Chevron */}
                                            <button
                                                onClick={(e) => toggleExpand(e, task.id)}
                                                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors shrink-0"
                                            >
                                                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                            </button>
                                        </div>

                                        {/* Expanded Content */}
                                        {(isExpanded || (isCompleted && expandedId === task.id)) && (
                                            <div className="mt-4 pt-4 border-t border-gray-100/50 flex flex-col gap-4 animate-in slide-in-from-top-2 fade-in">
                                                {task.details && (
                                                    <div className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
                                                        {task.details}
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                                                        onClick={(e) => { e.stopPropagation(); onEditTask(task); }}
                                                    >
                                                        <Edit2 size={12} /> Edit
                                                    </button>
                                                    <button
                                                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                                        onClick={(e) => { e.stopPropagation(); onDeleteTask(task.id); }}
                                                    >
                                                        <Trash2 size={12} /> Delete
                                                    </button>
                                                </div>

                                                {/* Completion UI - Real Slider */}
                                                {isCompleted && (
                                                    <div className="bg-green-50/50 rounded-xl p-4 transition-all" onClick={(e) => e.stopPropagation()}>
                                                        <div className="flex justify-between items-center mb-3">
                                                            <span className="text-xs font-bold text-green-700 uppercase tracking-wider">Self-Rating</span>
                                                            {task.completedAt && (
                                                                <span className="text-[10px] text-green-600/70 font-mono">
                                                                    {format(task.completedAt, "PM h:mm")}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {isRated && !isRatingMode ? (
                                                            <div className="flex justify-between items-center group cursor-pointer p-1" onClick={() => setRatingModeId(task.id)}>
                                                                <span className="text-lg font-bold text-green-800">
                                                                    {task.completionRating}% <span className="text-sm font-normal text-green-600">Completeness</span>
                                                                </span>
                                                                <span className="text-[10px] text-gray-400 group-hover:text-green-600 flex items-center gap-1 transition-colors uppercase font-bold tracking-wide">
                                                                    <RotateCcw size={10} /> Change
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col gap-3">
                                                                {/* Live Feedback Display */}
                                                                <div className="flex justify-center">
                                                                    <span className="text-3xl font-bold text-green-600 tabular-nums">
                                                                        {task.completionRating ?? 50}<span className="text-lg">%</span>
                                                                    </span>
                                                                </div>

                                                                {/* Real Slider Input */}
                                                                <input
                                                                    type="range"
                                                                    min="0"
                                                                    max="100"
                                                                    defaultValue={task.completionRating ?? 50}
                                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-500 hover:accent-green-400 active:accent-green-600 transition-all"
                                                                    onChange={(e) => onUpdateTask(task.id, { completionRating: Number(e.target.value) })}
                                                                />

                                                                <div className="flex justify-between text-[10px] text-gray-400 font-medium px-1">
                                                                    <span>0%</span>
                                                                    <span>50%</span>
                                                                    <span>100%</span>
                                                                </div>

                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onUpdateTask(task.id, { completedAt: Date.now() });
                                                                        setRatingModeId(null);
                                                                    }}
                                                                    className="w-full py-2.5 mt-2 bg-green-500 hover:bg-green-600 text-white text-xs font-bold rounded-lg shadow-sm hover:shadow-md transition-all active:scale-95"
                                                                >
                                                                    Confirm Rating
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
};
