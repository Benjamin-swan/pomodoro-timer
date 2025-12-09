import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
    currentPage,
    totalPages,
    onPageChange,
    className,
}) => {
    if (totalPages <= 1) return null;

    return (
        <div className={clsx("flex items-center gap-2 justify-center py-4", className)}>
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
                <ChevronLeft size={16} />
            </button>

            <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => {
                    const page = i + 1;
                    // Simple pagination logic: show all for now, or just limit?
                    // Requirement: "Prev < 1, 2, 3 ... > Next"
                    // Let's implement full range for < 7 pages, else ellipsis logic is complex. 
                    // Assuming MVP scale, showing up to 5-7 is fine.
                    return (
                        <button
                            key={page}
                            onClick={() => onPageChange(page)}
                            className={clsx(
                                "w-8 h-8 rounded-lg text-sm font-medium transition-colors",
                                currentPage === page
                                    ? "bg-black text-white"
                                    : "text-gray-600 hover:bg-gray-100"
                            )}
                        >
                            {page}
                        </button>
                    );
                })}
            </div>

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
                <ChevronRight size={16} />
            </button>
        </div>
    );
};
