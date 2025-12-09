import React from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface ControlPanelProps {
    onCreateClick: () => void;
    onDeleteClick: () => void;
    isDeleteMode: boolean;
    className?: string;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
    onCreateClick,
    onDeleteClick,
    isDeleteMode,
    className,
}) => {
    return (
        <div className={clsx("flex items-center gap-4", className)}>
            <button
                onClick={onCreateClick}
                // Height matching, Standardized padding
                className="flex items-center justify-center gap-2 px-6 h-10 bg-black text-white rounded-full text-sm font-medium hover:scale-105 active:scale-95 transition-all shadow-lg hover:shadow-xl"
            >
                <Plus size={16} strokeWidth={3} />
                <span>Create</span>
            </button>

            <button
                onClick={onDeleteClick}
                className={clsx(
                    "flex items-center justify-center gap-2 px-6 h-10 rounded-full text-sm font-medium transition-all shadow-sm border",
                    isDeleteMode
                        ? "bg-red-500 text-white border-red-500 hover:bg-red-600 shadow-md animate-pulse" // Visual feedback for active mode
                        : "bg-white text-gray-700 border-gray-200 hover:border-gray-400 hover:bg-gray-50"
                )}
            >
                {isDeleteMode ? <Check size={16} strokeWidth={3} /> : <Trash2 size={16} />}
                <span>{isDeleteMode ? "Confirm" : "Delete"}</span>
            </button>
        </div>
    );
};
