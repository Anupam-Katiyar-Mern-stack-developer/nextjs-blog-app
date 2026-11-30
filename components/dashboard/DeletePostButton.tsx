"use client";

import { useState, useTransition } from "react";
import { Trash2, Loader2, X } from "lucide-react";
import { deletePost } from "@/actions/post.actions";

interface DeletePostButtonProps {
    postId: string;
}

export function DeletePostButton({ postId }: DeletePostButtonProps) {
    const [confirming, setConfirming] = useState(false);
    const [isPending, startTransaction] = useTransition();

    function handleDelete() {
        startTransaction(async () => {
            await deletePost(postId);
        });
    }

    if (confirming) {
        return (
            <div className="inline-flex items-center gap-2">
                <button
                    type="button"
                    onClick={handleDelete}
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-medium transition disabled:opacity-50 cursor-pointer"
                >
                    {isPending ? (
                        <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Deleting...
                        </>
                    ) : (
                        <>
                            <Trash2 className="w-3.5 h-3.5" />
                            Confirm Delete
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    disabled={isPending}
                    className="inline-flex items-center gap-1 border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer"
                >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                </button>
            </div>
        )
    }

    return (
        <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-1.5 border border-red-200 bg-red-50/60 hover:bg-red-600 hover:text-white hover:border-red-600 text-red-600 px-3.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer"
        >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Post
        </button>
    );
}