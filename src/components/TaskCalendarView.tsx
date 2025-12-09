import React, { useState } from 'react';
import type { Task } from '../types';
import { clsx } from 'clsx';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TaskCalendarViewProps {
    tasks: Task[];
    onTaskClick: (id: string, date?: string) => void; // If day clicked, maybe switch to list view for that day?
    className?: string;
}

export const TaskCalendarView: React.FC<TaskCalendarViewProps> = ({
    tasks,
    onTaskClick,
    className,
}) => {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    return (
        <div className={clsx("w-full max-w-lg flex flex-col gap-4 pb-20", className)}>
            {/* Calendar Header */}
            <div className="flex items-center justify-between px-2">
                <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
                    <ChevronLeft size={20} />
                </button>
                <h2 className="text-lg font-bold text-gray-800">
                    {format(currentMonth, 'MMMM yyyy')}
                </h2>
                <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
                    <ChevronRight size={20} />
                </button>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                    <div key={day} className="text-center text-xs font-semibold text-gray-400 py-2">
                        {day}
                    </div>
                ))}

                {calendarDays.map((date, idx) => {
                    const dayString = format(date, 'yyyy-MM-dd');
                    // Find tasks for this day
                    const dayTasks = tasks.filter(t => t.date === dayString);
                    const isCurrentMonth = isSameMonth(date, monthStart);
                    const isToday = isSameDay(date, new Date());

                    return (
                        <div
                            key={dayString + idx}
                            className={clsx(
                                "min-h-[80px] border rounded-lg p-1 flex flex-col gap-1 transition-colors relative cursor-pointer hover:bg-gray-50",
                                isCurrentMonth ? "bg-white border-gray-100" : "bg-gray-50/50 border-transparent text-gray-300",
                                isToday && "ring-1 ring-black"
                            )}
                            onClick={() => {
                                // Interactive: could filter list view to this day
                                // Prompt: "Specific date click -> Switch to List View for that day"
                                // We can pass this up to parent
                                onTaskClick('DAY_CLICK', dayString);
                            }}
                        >
                            <span className={clsx("text-xs font-medium ml-1", !isCurrentMonth && "text-gray-300")}>
                                {format(date, 'd')}
                            </span>

                            {/* Task Bars (Max 3) */}
                            <div className="flex flex-col gap-0.5 mt-1 overflow-hidden">
                                {dayTasks.slice(0, 3).map(task => (
                                    <div
                                        key={task.id}
                                        className={clsx(
                                            "h-1.5 rounded-full w-full",
                                            task.status === 'completed' ? "bg-green-400" : "bg-gray-300"
                                        )}
                                        title={task.title}
                                    />
                                ))}
                                {dayTasks.length > 3 && (
                                    <div className="h-1 w-1 bg-gray-400 rounded-full mx-auto" />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
