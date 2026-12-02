import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar, Loader2, Pencil } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { LikeButton } from "@/components/blog/LikeButton";
import { CommentSection } from "@/components/blog/CommentSection";

interface BlogPostPageProps {
    params: Promise<{ slug: string }>;
}

function getExcerpt(markdown: string, maxLength = 155) {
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

// Dynamic SEO & Open Graph Metadata
export async function generateMetadata({
    params,
}: BlogPostPageProps): Promise<Metadata> {
    const { slug } = await params;

    const post = await db.post.findUnique({
        where: { slug, published: true },
        select: {
            title: true,
            content: true,
            coverImage: true,
            author: { select: { name: true } },
        },
    });

    if (!post) {
        return {
            title: "Post Not Found | DevBlog",
        };
    }

    const description = getExcerpt(post.content);

    return {
        title: `${post.title} | DevBlog`,
        description,
        authors: [{ name: post.author.name }],
        openGraph: {
            title: post.title,
            description,
            type: "article",
            ...(post.coverImage && { images: [post.coverImage] }),
        },
    };
}

async function PostDetailLoader({ slug }: { slug: string }) {
    const [session, post] = await Promise.all([
        auth(),
        db.post.findUnique({
            where: { slug, published: true },
            include: {
                author: { select: { id: true, name: true } },
                category: true,
                tags: { include: { tag: true } },
                comments: {
                    orderBy: { createdAt: "desc" },
                    include: {
                        user: { select: { name: true } },
                    },
                },
                _count: {
                    select: { likes: true },
                },
            },
        }),
    ]);

    if (!post) {
        notFound();
    }

    const currentUserId = session?.user?.id;

    // Check karo current logged-in user ne is post ko like kiya hai ya nahi
    const userLike = currentUserId
        ? await db.like.findUnique({
            where: {
                postId_userId: { postId: post.id, userId: currentUserId },
            },
            select: { id: true },
        })
        : null;

    const isAuthor = currentUserId === post.author.id;
    const readMinutes = getReadingTime(post.content);

    const initials = post.author.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return (
        <article className="space-y-8">
            {/* Header Metadata */}
            <header className="space-y-5">
                <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
                    <Link
                        href={`/?category=${post.category.slug}`}
                        className="font-semibold text-slate-800 bg-slate-200/80 hover:bg-slate-200 px-3 py-1 rounded-full transition"
                    >
                        {post.category.name}
                    </Link>

                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <Clock className="w-4 h-4" />
                        {readMinutes} min read
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                        <Calendar className="w-4 h-4" />
                        {new Date(post.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        })}
                    </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                    {post.title}
                </h1>

                {/* Author Bar + Action Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 pb-4 border-b border-slate-200">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-slate-900 text-white text-sm font-bold flex items-center justify-center">
                            {initials}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-900">
                                {post.author.name}
                            </p>
                            <p className="text-xs text-slate-500">Author</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {isAuthor && (
                            <Link
                                href={`/dashboard/edit/${post.id}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium transition"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit Post
                            </Link>
                        )}

                        <LikeButton
                            postId={post.id}
                            initialCount={post._count.likes}
                            initialLiked={Boolean(userLike)}
                            isLoggedIn={Boolean(currentUserId)}
                        />
                    </div>
                </div>
            </header>

            {/* Cover Image */}
            {post.coverImage && (
                <div className="rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100 shadow-xs">
                    <img
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full max-h-[460px] object-cover"
                    />
                </div>
            )}

            {/* Article Body */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-xs">
                <div className="text-slate-800 text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words">
                    {post.content}
                </div>

                {/* Tags */}
                {post.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-slate-100">
                        {post.tags.map(({ tag }) => (
                            <Link
                                key={tag.id}
                                href={`/?tag=${tag.slug}`}
                                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition"
                            >
                                #{tag.name}
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Comments Section */}
            <CommentSection
                postId={post.id}
                comments={post.comments}
                currentUserId={currentUserId}
            />
        </article>
    );
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
    const { slug } = await params;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Feed
                </Link>

                <Suspense
                    fallback={
                        <div className="py-24 flex items-center justify-center gap-2 text-sm text-slate-500">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Loading article...
                        </div>
                    }
                >
                    <PostDetailLoader slug={slug} />
                </Suspense>
            </main>
        </div>
    );
}