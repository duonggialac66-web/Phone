"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2, Globe, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { toast } = useToast();
  const { id } = use(params);
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    imageUrl: "",
    published: false,
    featured: false,
  });

  useEffect(() => {
    fetch(`/api/admin/posts/${id}`)
      .then(res => res.json())
      .then(data => {
        setFormData({
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          content: data.content,
          imageUrl: data.imageUrl || "",
          published: data.published,
          featured: data.featured,
        });
        setFetching(false);
      })
      .catch(() => {
        toast({ title: "Lỗi", description: "Không thể tải bài viết", variant: "destructive" });
        router.push("/admin/posts");
      });
  }, [id, router, toast]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/[\s-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData(prev => ({
      ...prev,
      title,
      slug: generateSlug(title)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast({ title: "Đã cập nhật bài viết" });
        router.push("/admin/posts");
        router.refresh();
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to update post");
      }
    } catch (err: any) {
      toast({ title: "Lỗi", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-8">Loading post...</div>;

  return (
    <div className="pt-32 pb-20 px-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <Link href="/admin/posts" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-4">
            <Label htmlFor="featured">Ghim lên trang chủ</Label>
            <Switch 
              id="featured" 
              checked={formData.featured} 
              onCheckedChange={(val) => setFormData(p => ({ ...p, featured: val }))} 
            />
          </div>
          <div className="flex items-center gap-2 mr-4">
            <Label htmlFor="published">Xuất bản</Label>
            <Switch 
              id="published" 
              checked={formData.published} 
              onCheckedChange={(val) => setFormData(p => ({ ...p, published: val }))} 
            />
          </div>
          <Button onClick={handleSubmit} disabled={loading} className="gap-2 rounded-full px-8">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Cập nhật bài viết
          </Button>
        </div>
      </div>

      <form className="grid gap-8" onSubmit={handleSubmit}>
        <div className="bg-card rounded-3xl p-8 border border-border shadow-sm space-y-6">
          <div className="space-y-2">
            <Label className="text-lg font-bold">Tiêu đề bài viết</Label>
            <Input 
              placeholder="Nhập tiêu đề hấp dẫn..." 
              value={formData.title} 
              onChange={handleTitleChange}
              className="text-2xl h-16 rounded-2xl font-serif"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> SEO Slug (URL)</Label>
            <Input 
              placeholder="url-bai-viet-seo" 
              value={formData.slug} 
              onChange={(e) => setFormData(p => ({ ...p, slug: e.target.value }))}
              className="font-mono text-sm bg-muted/30"
              required
            />
          </div>

          <div className="space-y-2">
             <Label className="flex items-center gap-2"><ImageIcon className="h-4 w-4 text-primary" /> Ảnh đại diện (URL)</Label>
             <Input 
               placeholder="https://example.com/image.jpg" 
               value={formData.imageUrl} 
               onChange={(e) => setFormData(p => ({ ...p, imageUrl: e.target.value }))}
             />
          </div>

          <div className="space-y-2">
            <Label>Mô tả ngắn (Excerpt)</Label>
            <Textarea 
              placeholder="Mô tả ngắn gọn nội dung bài viết..." 
              value={formData.excerpt} 
              onChange={(e) => setFormData(p => ({ ...p, excerpt: e.target.value }))}
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-lg font-bold">Nội dung bài viết</Label>
            <Textarea 
              placeholder="Viết nội dung bài viết ở đây..." 
              value={formData.content} 
              onChange={(e) => setFormData(p => ({ ...p, content: e.target.value }))}
              rows={20}
              className="rounded-2xl font-light leading-relaxed"
              required
            />
          </div>
        </div>
      </form>
    </div>
  );
}
