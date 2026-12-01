import Link from "next/link";
import { Tag as TagIcon, RotateCcw } from "lucide-react";

interface FilterItem {
    id: string;
    name: string;
    slug: string;
}

interface FilterBarProps {
    categories: FilterItem[];
    tags: FilterItem[];
    activeCategory?: string;
    activeTag?: string;
    activeQuery?: string;
}

export function FilterBar({
    categories,
    tags,
    activeCategory,
    activeTag,
    activeQuery,
}: FilterBarProps) {
    function buildUrl(updates: { category?: string; tag?: string }) {
        const params = new URLSearchParams();
        if (activeQuery) params.set("q", activeQuery);

        const nextCategory =
            updates.category !== undefined ? updates.category : activeCategory;
        const nextTag = updates.tag !== undefined ? updates.tag : activeTag;

        if (nextCategory) params.set("category", nextCategory);
        if (nextTag) params.set("tag", nextTag);

        const queryString = params.toString();
        return queryString ? `/?${queryString}` : "/";
    }

    const hasActiveFilters = Boolean(activeCategory || activeTag || activeQuery);

    return (
        <div className="space-y-4">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={buildUrl({ category: "" })}
                        className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition ${!activeCategory
                                ? "bg-slate-900 text-white shadow-xs"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                            }`}
                    >
                        All Posts
                    </Link>

                    {categories.map((cat) => {
                        const isActive = activeCategory === cat.slug;
                        return (
                            <Link
                                key={cat.id}
                                href={buildUrl({ category: isActive ? "" : cat.slug })}
                                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition ${isActive
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                                    }`}
                            >
                                {cat.name}
                            </Link>
                        );
                    })}
                </div>

                {hasActiveFilters && (
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 transition"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset filters
                    </Link>
                )}
            </div>

            {/* Tag Pills */}
            {tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 mr-1">
                        <TagIcon className="w-3.5 h-3.5" />
                        Topics:
                    </span>

                    {tags.map((tag) => {
                        const isActive = activeTag === tag.slug;
                        return (
                            <Link
                                key={tag.id}
                                href={buildUrl({ tag: isActive ? "" : tag.slug })}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${isActive
                                        ? "bg-slate-800 text-white"
                                        : "bg-slate-200/60 text-slate-600 hover:bg-slate-200"
                                    }`}
                            >
                                #{tag.name}
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}