"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toggleLike } from "@/actions/engagement.actions";

interface LikeButtonProps {
    postId: string;
    initialCount: number;
    initialLiked: boolean;
    isLoggedIn: boolean;
}

export function LikeButton({
    postId,
    initialCount,
    initialLiked,
    isLoggedIn,
}: LikeButtonProps) {
    const [isPending, startTransition] = useTransition();

    const [optimisticState, setOptimisticState] = useOptimistic(
        { count: initialCount, liked: initialLiked },
        (state) => ({
            count: state.liked ? state.count - 1 : state.count + 1,
            liked: !state.liked,
        })
    );

    // Guest user ko login page par bhejo
    if (!isLoggedIn) {
        return (
            <Link
                href="/login"
                title="Log in to like this post"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-600 text-sm font-medium transition"
            >
                <Heart className="w-4 h-4" />
                <span>{initialCount}</span>
            </Link>
        );
    }

    function handleToggle() {
        startTransition(async () => {
            setOptimisticState(undefined);
            await toggleLike(postId);
        });
    }

    return (
        <button
            type="button"
            onClick={handleToggle}
            disabled={isPending}
            aria-pressed={optimisticState.liked}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition cursor-pointer active:scale-95 ${optimisticState.liked
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
                }`}
        >
            <Heart
                className={`w-4 h-4 transition ${optimisticState.liked ? "fill-rose-500 text-rose-500" : ""
                    }`}
            />
            <span>{optimisticState.count}</span>
        </button>
    );
}