import { Metadata } from "next";
import Link from "next/link";
import { Calendar, ChevronRight, BookOpen } from "lucide-react";
import prisma from "@/lib/prisma";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Tin tức & Đánh giá công nghệ | PhoneStore",
  description: "Cập nhật những tin tức mới nhất, đánh giá chuyên sâu về iPhone, Samsung và các sản phẩm công nghệ đỉnh cao tại PhoneStore.",
};

export default async function BlogPage() {
  const posts = await (prisma as any).post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <header className="mb-20 text-center">
          <h1 className="text-4xl md:text-7xl font-bold font-serif tracking-tighter leading-none mb-6">
            THE <span className="gradient-text">JOURNAL.</span>
          </h1>
          <p className="text-white/40 max-w-lg mx-auto text-sm font-light leading-relaxed">
            Khám phá chiều sâu của thế giới công nghệ qua những bài viết, đánh giá và góc nhìn chuyên sâu.
          </p>
        </header>

        {posts.length === 0 ? (
          <div className="text-center py-32 glass-modern rounded-[3rem] border-white/5">
            <BookOpen className="h-12 w-12 text-white/10 mx-auto mb-6" />
            <h3 className="text-xl font-medium text-white/60">Chưa có bài viết mới</h3>
            <p className="text-white/30 text-sm mt-2">Chúng tôi đang chuẩn bị những nội dung hấp dẫn nhất cho bạn.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {posts.map((post: any) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group block">
                <article className="glass-modern rounded-[2.5rem] overflow-hidden border-white/5 group-hover:bg-white/[0.05] transition-all duration-700 h-full flex flex-col group-hover:shadow-[0_40px_80px_rgba(0,0,0,0.4)]">
                   <div className="relative aspect-[16/10] overflow-hidden">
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
                     <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                     <div className="absolute bottom-6 left-6">
                        <div className="flex items-center gap-2 text-[10px] text-white/60 uppercase tracking-widest bg-black/40 backdrop-blur-md px-3 py-1 rounded-full">
                           <Calendar className="h-3 w-3" />
                           {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                        </div>
                     </div>
                   </div>
                   
                   <div className="p-8 flex-1 flex flex-col">
                     <h2 className="text-xl font-bold font-serif mb-4 leading-tight group-hover:text-primary transition-colors">
                       {post.title}
                     </h2>
                     <p className="text-white/40 text-sm line-clamp-3 font-light leading-relaxed mb-8">
                       {post.excerpt}
                     </p>
                     
                     <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest font-medium text-white/20 group-hover:text-white/60 transition-colors">
                           Read Article
                        </span>
                        <ChevronRight className="h-4 w-4 text-white/20 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                     </div>
                   </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
