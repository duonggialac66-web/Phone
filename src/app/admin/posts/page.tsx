"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Eye, EyeOff, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

interface Post {
  id: number;
  title: string;
  slug: string;
  published: boolean;
  createdAt: string;
}

export default function AdminPostsPage() {
  const router = useRouter();
  const { toast } = useToast();

  const { data: posts, isLoading, refetch } = useQuery<Post[]>({
    queryKey: ["admin_posts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/posts");
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
  });

  const handleDelete = async (postId: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) return;

    try {
      const res = await fetch(`/api/admin/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "Đã xóa bài viết" });
        refetch();
      } else {
        throw new Error();
      }
    } catch (err) {
      toast({ title: "Lỗi khi xóa bài viết", variant: "destructive" });
    }
  };

  if (isLoading) return <div className="p-8">Loading posts...</div>;

  return (
    <div className="pt-32 pb-20 px-8 space-y-6">
      <div className="flex justify-between items-center bg-card p-6 rounded-2xl border border-border shadow-sm">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            Quản lý bài viết
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Viết lời giới thiệu, đánh giá và tin tức để tối ưu SEO.</p>
        </div>
        <Link href="/admin/posts/new">
          <Button className="gap-2 rounded-full px-6">
            <Plus className="h-4 w-4" />
            Viết bài mới
          </Button>
        </Link>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left bg-transparent">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-semibold">Bài viết</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-semibold">Trạng thái</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-semibold">Ngày tạo</th>
                <th className="px-6 py-4 text-xs uppercase tracking-wider font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts?.map((post) => (
                <tr key={post.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-medium">{post.title}</span>
                      <span className="text-xs text-muted-foreground">/{post.slug}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {post.published ? (
                      <Badge className="bg-green-500/20 text-green-500 border-green-500/30 gap-1 rounded-full">
                        <Eye className="h-3 w-3" /> Xuất bản
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1 rounded-full">
                        <EyeOff className="h-3 w-3" /> Nháp
                      </Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="ghost" onClick={() => router.push(`/admin/posts/edit/${post.id}`)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(post.id)} className="text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {posts?.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground italic">
                    Chưa có bài viết nào. Hãy tạo bài viết đầu tiên của bạn!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
