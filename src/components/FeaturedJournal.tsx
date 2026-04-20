"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight, Calendar, BookOpen } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  imageUrl: string | null;
  createdAt: string;
}

export default function FeaturedJournal() {
  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ["featured_posts"],
    queryFn: async () => {
      const res = await fetch("/api/posts?featured=true&limit=3");
      if (!res.ok) throw new Error();
      return res.json();
    },
  });

  if (isLoading) return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-6">
       {[1, 2, 3].map(i => <div key={i} className="aspect-[4/5] glass-modern rounded-[2.5rem] animate-pulse" />)}
    </div>
  );

  if (!posts || posts.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
        <div className="max-w-xl">
          <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] uppercase tracking-widest mb-4">
             Editor's Picks
          </div>
          <h2 className="text-4xl md:text-5xl font-bold font-serif tracking-tight">THE JOURNAL.</h2>
          <p className="text-white/40 mt-4 font-light leading-relaxed">
            Khám phá những bài viết chuyên sâu về công nghệ và phong cách sống được chọn lọc bởi đội ngũ biên tập.
          </p>
        </div>
        <Link 
          href="/blog"
          className="group flex items-center gap-2 text-white/60 hover:text-white transition-colors text-[10px] uppercase tracking-[0.3em] font-medium border-b border-white/20 pb-1"
        >
          View all stories <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {posts.map((post, idx) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
          >
            <Link href={`/blog/${post.slug}`} className="group block">
              <article className="glass-modern rounded-[2.5rem] overflow-hidden border-white/5 hover:bg-white/[0.05] transition-all duration-700 h-full flex flex-col hover:shadow-[0_40px_80px_rgba(0,0,0,0.4)]">
                <div className="relative aspect-[4/5] overflow-hidden">
                  {post.imageUrl ? (
                    <Image 
                      src={post.imageUrl} 
                      alt={post.title} 
                      fill 
                      className="object-cover group-hover:scale-110 transition-transform duration-1000"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center">
                      <BookOpen className="h-10 w-10 text-primary/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-8 left-8 right-8">
                     <div className="flex items-center gap-2 text-[10px] text-white/50 uppercase tracking-widest mb-3">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                     </div>
                     <h3 className="text-2xl font-bold font-serif leading-tight group-hover:text-primary transition-colors">
                        {post.title}
                     </h3>
                  </div>
                </div>
              </article>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
