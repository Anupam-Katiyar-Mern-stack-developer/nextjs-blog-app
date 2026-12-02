"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { commentSchema } from "@/lib/validations";

export type CommentActionState = {
    error?: string;
    successAt?: number;
};

export async function toggleLike(postId: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("You must be logged in to like a post.");
    }

    const userId = session.user.id;

    const post = await db.post.findUnique({
        where: { id: postId, published: true },
        select: { slug: true },
    });

    if (!post) {
        throw new Error("Post not found.");
    }

    // Check karo user ne pehle se like kiya hai ya nahi
    const existingLike = await db.like.findUnique({
        where: {
            postId_userId: { postId, userId },
        },
    });

    if (existingLike) {
        await db.like.delete({
            where: { id: existingLike.id },
        });
    } else {
        await db.like.create({
            data: { postId, userId },
        });
    }

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath(`/blog/${post.slug}`);
}

export async function addComment(
    postId: string,
    prevState: CommentActionState,
    formData: FormData
): Promise<CommentActionState> {
    const session = await auth();
    if (!session?.user?.id) {
        return { error: "Please log in to post a comment." };
    }

    const parsed = commentSchema.safeParse({
        content: formData.get("content"),
    });

    if (!parsed.success) {
        return { error: parsed.error.issues[0].message };
    }

    const post = await db.post.findUnique({
        where: { id: postId, published: true },
        select: { slug: true },
    });

    if (!post) {
        return { error: "Post not found." };
    }

    await db.comment.create({
        data: {
            content: parsed.data.content,
            postId,
            userId: session.user.id,
        },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath(`/blog/${post.slug}`);

    return { successAt: Date.now() };
}

export async function deleteComment(commentId: string) {
    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Unauthorized");
    }

    // Ownership check: sirf comment owner hi delete kar sake
    const comment = await db.comment.findUnique({
        where: { id: commentId },
        include: {
            post: { select: { slug: true } },
        },
    });

    if (!comment || comment.userId !== session.user.id) {
        throw new Error("You are not authorized to delete this comment.");
    }

    await db.comment.delete({
        where: { id: commentId },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath(`/blog/${comment.post.slug}`);
}