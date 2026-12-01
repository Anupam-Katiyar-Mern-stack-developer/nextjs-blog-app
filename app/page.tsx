import { Suspense } from "react";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { FileSearch, Loader2 } from "lucide-react";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { SearchBar } from "@/components/feed/SearchBar";
import { FilterBar } from "@/components/feed/FilterBar";
import { PostCard } from "@/components/feed/PostCard";
import { Pagination } from "@/components/feed/Pagination";

const POSTS_PER_PAGE = 9;

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tag?: string;
    page?: string;
  }>;
}

async function FeedContent({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q?.trim() || "";
  const category = resolvedParams.category?.trim() || "";
  const tag = resolvedParams.tag?.trim() || "";
  const currentPage = Math.max(1, Number(resolvedParams.page) || 1);

  const where: Prisma.PostWhereInput = {
    published: true,
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { content: { contains: q, mode: "insensitive" } },
      ],
    }),
    ...(category && {
      category: { slug: category },
    }),
    ...(tag && {
      tags: { some: { tag: { slug: tag } } },
    }),
  };

  const [posts, totalPosts, categories, tags] = await Promise.all([
    db.post.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      include: {
        author: { select: { name: true } },
        category: true,
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    db.post.count({ where }),
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.ceil(totalPosts / POSTS_PER_PAGE);

  return (
    <div className="space-y-8">
      <FilterBar
        categories={categories}
        tags={tags}
        activeCategory={category}
        activeTag={tag}
        activeQuery={q}
      />

      {posts.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <FileSearch className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-900">No articles found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            We couldn&apos;t find any published posts matching your current
            search or filter criteria.
          </p>
          <Link
            href="/"
            className="inline-block mt-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-slate-800 transition"
          >
            View All Articles
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            searchParams={{ q, category, tag }}
          />
        </>
      )}
    </div>
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Engineering &amp; Full-Stack Insights
          </div>

          <div className="space-y-3 max-w-2xl mx-auto">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Stories, Tutorials &amp; Deep Dives for Developers
            </h1>
            <p className="text-sm sm:text-base text-slate-500">
              Explore practical guides on Next.js, TypeScript, databases, and
              modern software architecture.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-12 max-w-xl mx-auto rounded-2xl bg-slate-100 animate-pulse" />
            }
          >
            <SearchBar />
          </Suspense>
        </div>
      </section>

      {/* Main Feed */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <Suspense
          fallback={
            <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              Loading articles...
            </div>
          }
        >
          <FeedContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}