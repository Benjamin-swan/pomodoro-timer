import { LayoutList, LayoutGrid, Calendar } from 'lucide-react';
import { clsx } from 'clsx';
import type { ViewMode } from '../types';

interface ViewSwitcherProps {
    currentMode: ViewMode;
    onModeChange: (mode: ViewMode) => void;
    className?: string;
}

export const ViewSwitcher: React.FC<ViewSwitcherProps> = ({
    currentMode,
    onModeChange,
    className,
}) => {
    const modes: { id: ViewMode; icon: React.ElementType; label: string }[] = [
        { id: 'list', icon: LayoutList, label: 'List' },
        { id: 'grid', icon: LayoutGrid, label: 'Grid' },
        { id: 'calendar', icon: Calendar, label: 'Calendar' },
    ];

    return (
        // Match height context of ControlPanel buttons (approx h-10 equivalent in wrapper?)
        // Buttons are h-10. This wrapper has padding. 
        // Let's use h-12 container to house h-10 buttons? Or just fit content.
        // The requirement is "Visual Balance".
        <div className={clsx("flex p-1 bg-gray-100/80 rounded-full backdrop-blur-sm", className)}>
            {modes.map(({ id, icon: Icon, label }) => (
                <button
                    key={id}
                    onClick={() => onModeChange(id)}
                    className={clsx(
                        "flex items-center justify-center gap-2 px-4 h-9 rounded-full text-xs font-medium transition-all",
                        currentMode === id
                            ? "bg-white text-black shadow-sm"
                            : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                    )}
                    title={label}
                >
                    <Icon size={14} />
                    <span className="hidden sm:inline">{label}</span>
                </button>
            ))}
        </div>
    );
};
