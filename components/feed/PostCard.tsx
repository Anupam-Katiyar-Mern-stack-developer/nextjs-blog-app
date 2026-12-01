import Link from "next/link";
import { Heart, MessageSquare, Clock, BookOpen } from "lucide-react";

export interface PostCardData {
    id: string;
    title: string;
    slug: string;
    content: string;
    coverImage: string | null;
    createdAt: Date;
    author: {
        name: string;
    };
    category: {
        name: string;
        slug: string;
    };
    tags: {
        tag: {
            id: string;
            name: string;
            slug: string;
        };
    }[];
    _count: {
        likes: number;
        comments: number;
    };
}

function getExcerpt(markdown: string, maxLength = 125) {
    const plainText = markdown
        .replace(/[#>*`_~\-\[\]]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    if (plainText.length <= maxLength) return plainText;
    return `${plainText.slice(0, maxLength).trim()}...`;
}

function getReadingTime(content: string) {
    const words = content.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 200));
}

export function PostCard({ post }: { post: PostCardData }) {
    const initials = post.author.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    const readMinutes = getReadingTime(post.content);

    return (
        <article className="group flex flex-col bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
            {/* Cover Image or Clean Fallback */}
            <Link
                href={`/blog/${post.slug}`}
                className="block relative aspect-video w-full overflow-hidden bg-slate-100"
            >
                {post.coverImage ? (
                    <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 flex items-center justify-center p-6">
                        <BookOpen className="w-10 h-10 text-slate-400/70 group-hover:scale-110 transition-transform" />
                    </div>
                )}
            </Link>

            {/* Card Body */}
            <div className="flex-1 flex flex-col justify-between p-5 space-y-4">
                <div className="space-y-2.5">
                    {/* Category + Reading Time */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                        <Link
                            href={`/?category=${post.category.slug}`}
                            className="font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition"
                        >
                            {post.category.name}
                        </Link>

                        <span className="inline-flex items-center gap-1 text-slate-400">
                            <Clock className="w-3.5 h-3.5" />
                            {readMinutes} min read
                        </span>
                    </div>

                    {/* Title */}
                    <Link href={`/blog/${post.slug}`} className="block">
                        <h2 className="text-lg font-bold text-slate-900 group-hover:text-slate-700 line-clamp-2 leading-snug transition">
                            {post.title}
                        </h2>
                    </Link>

                    {/* Excerpt */}
                    <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">
                        {getExcerpt(post.content)}
                    </p>

                    {/* Tags */}
                    {post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                            {post.tags.slice(0, 3).map(({ tag }) => (
                                <Link
                                    key={tag.id}
                                    href={`/?tag=${tag.slug}`}
                                    className="text-xs text-slate-500 hover:text-slate-900 bg-slate-50 border border-slate-200/70 px-2 py-0.5 rounded-md transition"
                                >
                                    #{tag.name}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer: Author + Engagement */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-7 w-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-800 truncate">
                                {post.author.name}
                            </p>
                            <p className="text-[11px] text-slate-400">
                                {new Date(post.createdAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                })}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 shrink-0">
                        <span className="inline-flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 text-rose-500" />
                            {post._count.likes}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                            {post._count.comments}
                        </span>
                    </div>
                </div>
            </div>
        </article>
    );
}