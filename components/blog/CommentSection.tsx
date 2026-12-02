"use client";

import { useActionState, useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { MessageSquare, Send, Trash2, Loader2, LogIn } from "lucide-react";
import { addComment, deleteComment } from "@/actions/engagement.actions";

export interface CommentItem {
    id: string;
    content: string;
    createdAt: Date;
    userId: string;
    user: {
        name: string;
    };
}

interface CommentSectionProps {
    postId: string;
    comments: CommentItem[];
    currentUserId?: string;
}

function CommentRow({
    comment,
    canDelete,
}: {
    comment: CommentItem;
    canDelete: boolean;
}) {
    const [isDeleting, startDelete] = useTransition();

    const initials = comment.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    function handleDelete() {
        startDelete(async () => {
            await deleteComment(comment.id);
        });
    }

    return (
        <div
            className={`p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 space-y-2.5 transition ${isDeleting ? "opacity-50" : ""
                }`}
        >
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                            {comment.user.name}
                        </p>
                        <p className="text-xs text-slate-400">
                            {new Date(comment.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </p>
                    </div>
                </div>

                {canDelete && (
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        title="Delete comment"
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                    >
                        {isDeleting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span className="hidden sm:inline">Delete</span>
                    </button>
                )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap pl-10.5">
                {comment.content}
            </p>
        </div>
    );
}

export function CommentSection({
    postId,
    comments,
    currentUserId,
}: CommentSectionProps) {
    const addCommentWithPostId = addComment.bind(null, postId);
    const [state, formAction, isPending] = useActionState(
        addCommentWithPostId,
        {}
    );
    const [text, setText] = useState("");

    // Comment submit hone par textarea clear karo
    useEffect(() => {
        if (state.successAt) {
            setText("");
        }
    }, [state.successAt]);

    return (
        <section id="comments" className="space-y-6 pt-8 border-t border-slate-200">
            <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-slate-700" />
                <h2 className="text-xl font-bold text-slate-900">
                    Discussion ({comments.length})
                </h2>
            </div>

            {/* Add Comment Form OR Login Prompt */}
            {currentUserId ? (
                <form
                    action={formAction}
                    className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3"
                >
                    <textarea
                        name="content"
                        rows={3}
                        required
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Share your thoughts or ask a question..."
                        className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition resize-y"
                    />

                    {state.error && (
                        <p className="text-xs text-red-600">{state.error}</p>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isPending || !text.trim()}
                            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition disabled:opacity-50 cursor-pointer"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Posting...
                                </>
                            ) : (
                                <>
                                    <Send className="w-4 h-4" />
                                    Post Comment
                                </>
                            )}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 text-center space-y-3">
                    <p className="text-sm text-slate-600">
                        Want to join the conversation? Log in to leave a comment.
                    </p>
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition"
                    >
                        <LogIn className="w-4 h-4" />
                        Log in to Comment
                    </Link>
                </div>
            )}

            {/* Comments List */}
            {comments.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                    No comments yet. Be the first to share your thoughts!
                </p>
            ) : (
                <div className="space-y-3">
                    {comments.map((comment) => (
                        <CommentRow
                            key={comment.id}
                            comment={comment}
                            canDelete={comment.userId === currentUserId}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}