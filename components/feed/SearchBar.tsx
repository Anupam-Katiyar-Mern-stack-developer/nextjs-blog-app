"use client";


import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";


export function SearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get("q") ?? "";
    const [query, setQuery] = useState(initialQuery);

    useEffect(() => {
        setQuery(searchParams.get("q") ?? "");

    }, [searchParams]);

    function handleSearch(e: React.FormEvent) {
        e.preventDefault();
        const params = new URLSearchParams(searchParams.toString());

        if (query.trim()) {
            params.set("q", query.trim());

        } else {
            params.delete("q");
        }

        params.delete("page");

        router.push(`/?${params.toString()}`);

    }

    function handleClear() {
        setQuery("");
        const params = new URLSearchParams(searchParams.toString());
        params.delete("q");
        params.delete("page");
        router.push(`/?${params.toString()}`);
    }

    return (
        <form onSubmit={handleSearch} className="relative w-full max-w-xl mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />

            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles by title or topic..."
                className="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-24 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition"
            />

            {query && (
                <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Clear search"
                    className="absolute right-20 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                    <X className="w-4 h-4" />
                </button>
            )}

            <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
                Search
            </button>
        </form>
    )
}