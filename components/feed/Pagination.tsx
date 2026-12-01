import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    searchParams: {
        q?: string;
        category?: string;
        tag?: string;
    };
}

export function Pagination({
    currentPage,
    totalPages,
    searchParams,
}: PaginationProps) {
    if (totalPages <= 1) return null;

    function createPageUrl(page: number) {
        const params = new URLSearchParams();
        if (searchParams.q) params.set("q", searchParams.q);
        if (searchParams.category) params.set("category", searchParams.category);
        if (searchParams.tag) params.set("tag", searchParams.tag);
        if (page > 1) params.set("page", String(page));

        const queryString = params.toString();
        return queryString ? `/?${queryString}` : "/";
    }

    return (
        <nav
            aria-label="Pagination"
            className="flex items-center justify-center gap-3 pt-4"
        >
            {currentPage > 1 ? (
                <Link
                    href={createPageUrl(currentPage - 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                </Link>
            ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200/60 bg-slate-100/60 text-sm font-medium text-slate-400 cursor-not-allowed">
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                </span>
            )}

            <span className="text-sm font-medium text-slate-600 px-2">
                Page <span className="text-slate-900 font-semibold">{currentPage}</span>{" "}
                of <span className="text-slate-900 font-semibold">{totalPages}</span>
            </span>

            {currentPage < totalPages ? (
                <Link
                    href={createPageUrl(currentPage + 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition"
                >
                    Next
                    <ChevronRight className="w-4 h-4" />
                </Link>
            ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200/60 bg-slate-100/60 text-sm font-medium text-slate-400 cursor-not-allowed">
                    Next
                    <ChevronRight className="w-4 h-4" />
                </span>
            )}
        </nav>
    );
}