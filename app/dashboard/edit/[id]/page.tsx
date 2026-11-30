import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { updatePost } from "@/actions/post.actions";
import { Navbar } from "@/components/Navbar";
import { PostForm } from "@/components/dashboard/PostForm";
import { DeletePostButton } from "@/components/dashboard/DeletePostButton";

interface EditPostPageProps {
    params: Promise<{ id: string }>;
}

async function EditPostLoader({ postId }: { postId: string }) {
    const session = await auth();
    if (!session?.user?.id) redirect("/login");

    const [post, categories, tags] = await Promise.all([
        db.post.findUnique({
            where: { id: postId },
            include: { tags: { select: { tagId: true } } },
        }),
        db.category.findMany({ orderBy: { name: "asc" } }),
        db.tag.findMany({ orderBy: { name: "asc" } }),
    ]);

    // Post exist nahi karta ya kisi aur author ka hai toh 404
    if (!post || post.authorId !== session.user.id) {
        notFound();
    }

    // .bind() se postId ko Server Action ke pehle argument mein lock kar dete hain
    const updatePostWithId = updatePost.bind(null, post.id);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        Edit Post
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Update your article content, cover image, tags, or publish status.
                    </p>
                </div>

                <DeletePostButton postId={post.id} />
            </div>

            <PostForm
                action={updatePostWithId}
                categories={categories}
                tags={tags}
                submitLabel="Save Changes"
                initialData={{
                    title: post.title,
                    content: post.content,
                    categoryId: post.categoryId,
                    coverImage: post.coverImage ?? "",
                    published: post.published,
                    tagIds: post.tags.map((t) => t.tagId),
                }}
            />
        </div>
    );
}

export default async function EditPostPage({ params }: EditPostPageProps) {
    const { id } = await params;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </Link>

                <Suspense
                    fallback={
                        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading post editor...
                        </div>
                    }
                >
                    <EditPostLoader postId={id} />
                </Suspense>
            </main>
        </div>
    );
}