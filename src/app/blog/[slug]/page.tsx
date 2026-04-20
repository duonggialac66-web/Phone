import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Calendar, User, ArrowLeft, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import prisma from "@/lib/prisma";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug, published: true } });

  if (!post) return { title: "Post Not Found" };

  return {
    title: `${post.title} | PhoneStore Journal`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.imageUrl ? [post.imageUrl] : [],
      type: "article",
      publishedTime: post.createdAt.toISOString(),
    },
  };
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug, published: true },
  });

  if (!post) notFound();

  // JSON-LD for Search Engines
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": post.title,
    "image": post.imageUrl,
    "datePublished": post.createdAt.toISOString(),
    "dateModified": post.updatedAt.toISOString(),
    "description": post.excerpt,
    "author": {
      "@type": "Organization",
      "name": "PhoneStore",
    },
  };

  return (
    <div className="min-h-screen pt-32 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-4xl mx-auto px-6">
        {/* Back Link */}
        <Link href="/blog" className="inline-flex items-center gap-2 text-white/40 hover:text-primary transition-colors text-xs uppercase tracking-widest mb-12 group">
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Journal
        </Link>

        {/* Hero Meta */}
        <header className="mb-16">
          <h1 className="text-4xl md:text-6xl font-bold font-serif leading-tight tracking-tighter mb-8">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-6 text-sm text-white/40">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {new Date(post.createdAt).toLocaleDateString("vi-VN", { dateStyle: "long" })}
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              PhoneStore Editorial
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Share2 className="h-4 w-4 cursor-pointer hover:text-white" />
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.imageUrl && (
          <div className="relative aspect-video rounded-[3rem] overflow-hidden mb-16 shadow-2xl border border-white/5">
            <Image 
              src={post.imageUrl} 
              alt={post.title} 
              fill 
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Content */}
        <div className="prose prose-invert prose-lg max-w-none prose-headings:font-serif prose-headings:tracking-tighter prose-p:leading-relaxed prose-p:text-white/70 prose-strong:text-white prose-a:text-primary mb-24">
           {/* In a real CMS, we would use a markdown renderer here.
               For now, we replace newlines with line breaks to handle simple text. */}
           <div className="whitespace-pre-wrap">
             {post.content}
           </div>
        </div>

        {/* Footer info */}
        <footer className="pt-12 border-t border-white/5">
           <div className="glass-modern p-10 rounded-[2.5rem] flex items-center justify-between">
              <div className="space-y-2">
                 <h4 className="font-serif text-lg font-bold">Thích bài viết này?</h4>
                 <p className="text-white/40 text-sm font-light">Đăng ký để nhận những tin tức công nghệ mới nhất từ chúng tôi.</p>
              </div>
              <Button className="rounded-full px-8 bg-white text-black hover:bg-white/90">
                 Subscribe
              </Button>
           </div>
        </footer>
      </article>
    </div>
  );
}
