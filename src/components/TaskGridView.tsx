import React from 'react';
import type { Task } from '../types';
import { clsx } from 'clsx';

interface TaskGridViewProps {
    tasks: Task[];
    activeTaskId: string | null;
    onTaskClick: (id: string) => void;
    className?: string;
}

export const TaskGridView: React.FC<TaskGridViewProps> = ({
    tasks,
    activeTaskId,
    onTaskClick,
    className,
}) => {
    if (tasks.length === 0) {
        return <div className="text-center text-gray-400 py-10 w-full">No tasks to display.</div>;
    }

    return (
        <div className={clsx("grid grid-cols-2 sm:grid-cols-3 gap-4 pb-20", className)}>
            {tasks.map((task) => {
                const isActive = task.id === activeTaskId;
                const isCompleted = task.status === 'completed';

                return (
                    <div
                        key={task.id}
                        onClick={() => !isCompleted && onTaskClick(task.id)}
                        className={clsx(
                            "aspect-square flex flex-col justify-between p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group",
                            isCompleted
                                ? "bg-green-50/30 border-green-200"
                                : isActive
                                    ? "bg-black text-white border-black scale-105 shadow-xl"
                                    : "bg-white border-gray-200 hover:border-gray-400 hover:shadow-md"
                        )}
                    >
                        {/* Duration Emphasis */}
                        <div className="flex flex-col items-center justify-center flex-1">
                            <span className={clsx(
                                "text-3xl font-bold tracking-tighter",
                                isCompleted ? "text-green-600" : isActive ? "text-white" : "text-gray-900"
                            )}>
                                {Math.ceil(task.remainingSeconds / 60)}
                                <span className="text-base font-medium ml-0.5">m</span>
                            </span>
                            {isCompleted && <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full mt-2">Done</span>}
                        </div>

                        {/* Title */}
                        <div className="mt-2 text-center w-full px-1">
                            <h4 className={clsx(
                                "text-sm line-clamp-1 mb-1",
                                isCompleted ? "text-gray-500 line-through font-normal" : isActive ? "text-gray-200 font-medium" : "text-gray-900 font-normal"
                            )}>
                                {task.title}
                            </h4>
                            <span className={clsx(
                                "text-xs font-light block",
                                isActive ? "text-gray-400" : "text-gray-400"
                            )}>
                                {task.date}
                            </span>
                        </div>

                        {/* Hover Detail Overlay (Optional) */}
                        {!isCompleted && !isActive && (
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                    </div>
                );
            })}
        </div>
    );
};
