"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Package, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CldUploadWidget } from 'next-cloudinary';
import {
  useGetProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  getGetProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function AdminProducts() {
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useGetProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [showAdd, setShowAdd] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  
  const defaultForm = {
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    brand: "",
    images: [] as string[],
    avatarIndex: 0,
    stock: "0",
    featured: false,
    specs: "",
  };
  const [form, setForm] = useState(defaultForm);
  const [tempImageUrl, setTempImageUrl] = useState("");

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center glass rounded-2xl p-12">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-4">Không có quyền truy cập</h2>
          <Button onClick={() => router.push("/")} data-testid="button-go-home">Về trang chủ</Button>
        </div>
      </div>
    );
  }

  const handleSubmit = () => {
    if (!form.name || !form.price || !form.brand || form.images.length === 0) {
      toast({ title: "Vui lòng nhập tên, giá, hãng và tối thiểu 1 ảnh", variant: "destructive" });
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : undefined,
      brand: form.brand,
      imageUrl: form.images[form.avatarIndex] || form.images[0],
      images: form.images.filter((_, i) => i !== form.avatarIndex),
      stock: parseInt(form.stock, 10),
      featured: form.featured,
      specs: form.specs || undefined,
    };

    if (editingProductId) {
      updateProduct.mutate(
        { id: editingProductId, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
            handleCloseDialog();
            toast({ title: "Đã cập nhật sản phẩm!" });
          },
          onError: () => {
            toast({ title: "Cập nhật sản phẩm thất bại", variant: "destructive" });
          },
        }
      );
    } else {
      const slug = form.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now();
      createProduct.mutate(
        {
          data: {
            ...payload,
            slug,
          },
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
            handleCloseDialog();
            toast({ title: "Đã thêm sản phẩm!" });
          },
          onError: () => {
            toast({ title: "Thêm sản phẩm thất bại", variant: "destructive" });
          },
        }
      );
    }
  };

  const handleCloseDialog = () => {
    setShowAdd(false);
    setEditingProductId(null);
    setForm(defaultForm);
  };

  const handleEditClick = (product: any) => {
    let parsedImages: string[] = [];
    try {
      parsedImages = typeof product.images === 'string' ? JSON.parse(product.images) : (product.images || []);
    } catch(e) {}
    
    // Combine avatar + images for editing
    const combinedImages = [product.imageUrl, ...parsedImages].filter(Boolean);

    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price.toString(),
      originalPrice: product.originalPrice ? product.originalPrice.toString() : "",
      brand: product.brand,
      images: combinedImages,
      avatarIndex: 0,
      stock: product.stock.toString(),
      featured: product.featured || false,
      specs: product.specs || "",
    });
    setEditingProductId(product.id);
    setShowAdd(true);
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`Xác nhận xóa sản phẩm "${name}"?`)) return;
    deleteProduct.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() });
          toast({ title: "Đã xóa sản phẩm" });
        },
      }
    );
  };

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mt-4 mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-serif">Quản lý sản phẩm</h1>
            <p className="text-muted-foreground">{products?.length ?? 0} sản phẩm trong hệ thống</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push("/admin")} data-testid="button-back-admin">
              Dashboard
            </Button>
            <Button onClick={() => setShowAdd(true)} className="gap-2 glow-blue-sm" data-testid="button-add-product">
              <Plus className="h-4 w-4" />
              Thêm sản phẩm
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : (
          <div className="glass rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Sản phẩm</th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Thương hiệu</th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Giá</th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Tồn kho</th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Trạng thái</th>
                    <th className="text-left text-xs font-medium text-muted-foreground uppercase px-4 py-3">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {products?.map((p) => (
                    <tr key={p.id} className="border-b border-border/30 hover:bg-muted/5" data-testid={`admin-product-${p.id}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-10 h-10 object-cover rounded-lg"
                            onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/40x40/1a2744/60a5fa?text=P"; }}
                          />
                          <span className="text-sm font-medium max-w-[200px] truncate">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{p.brand}</td>
                      <td className="px-4 py-3 text-sm font-medium text-primary">{p.price.toLocaleString("vi-VN")}đ</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={p.stock > 0 ? "text-green-400" : "text-destructive"}>{p.stock}</span>
                      </td>
                      <td className="px-4 py-3">
                        {p.featured && <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">Nổi bật</Badge>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-blue-500 hover:text-blue-600"
                            onClick={() => handleEditClick(p)}
                            data-testid={`button-edit-${p.id}`}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(p.id, p.name)}
                            data-testid={`button-delete-${p.id}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit product dialog */}
      <Dialog open={showAdd} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProductId ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="col-span-2">
              <Label>Tên sản phẩm</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="iPhone 15 Pro Max..."
                className="mt-1"
                data-testid="input-product-name"
              />
            </div>
            <div>
              <Label>Giá (VND)</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="29990000"
                className="mt-1"
                data-testid="input-product-price"
              />
            </div>
            <div>
              <Label>Giá gốc (tùy chọn)</Label>
              <Input
                type="number"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                placeholder="34990000"
                className="mt-1"
                data-testid="input-product-original-price"
              />
            </div>
            <div>
              <Label>Thương hiệu</Label>
              <Input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Apple"
                className="mt-1"
                data-testid="input-product-brand"
              />
            </div>

            <div className="col-span-2">
              <Label>Hình sản phẩm (Tối đa 3 ảnh)</Label>
              <div className="flex flex-col sm:flex-row gap-2 mt-1 mb-3">
                <Input
                  value={tempImageUrl}
                  onChange={(e) => setTempImageUrl(e.target.value)}
                  placeholder="Nhập link ảnh (https://...)"
                  className="flex-1"
                  disabled={form.images.length >= 3}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (tempImageUrl && form.images.length < 3) {
                        setForm(prev => ({ ...prev, images: [...prev.images, tempImageUrl] }));
                        setTempImageUrl("");
                      }
                    }
                  }}
                />
                <div className="flex gap-2">
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => {
                      if (tempImageUrl && form.images.length < 3) {
                        setForm(prev => ({ ...prev, images: [...prev.images, tempImageUrl] }));
                        setTempImageUrl("");
                      }
                    }}
                    disabled={form.images.length >= 3 || !tempImageUrl}
                  >
                    Thêm URL
                  </Button>
                  <CldUploadWidget 
                  uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "ml_default"}
                  onSuccess={(result: { info?: string | { secure_url?: string } }) => {
                    if (result.info && typeof result.info !== 'string' && result.info.secure_url) {
                      setForm(prev => {
                        if (prev.images.length >= 3) return prev;
                        return { ...prev, images: [...prev.images, (result.info as { secure_url: string }).secure_url] };
                      });
                    }
                  }}
                >
                  {({ open }) => (
                    <Button type="button" variant="outline" onClick={() => open()} disabled={form.images.length >= 3} className="gap-2 whitespace-nowrap">
                      <Upload className="h-4 w-4" />
                      {form.images.length >= 3 ? "Đã đủ 3 ảnh" : "Tải từ thiết bị"}
                    </Button>
                  )}
                </CldUploadWidget>
                </div>
              </div>
              
              {form.images.length > 0 && (
                <div className="flex gap-3 mt-2 overflow-x-auto pb-2">
                  {form.images.map((img, i) => (
                    <div 
                      key={i} 
                      className={`relative rounded-lg overflow-hidden border-2 aspect-square w-24 flex-shrink-0 cursor-pointer ${form.avatarIndex === i ? "border-primary" : "border-border hover:border-muted-foreground"}`}
                      onClick={() => setForm({ ...form, avatarIndex: i })}
                    >
                      <img src={img} alt="Preview" className="w-full h-full object-cover" />
                      {form.avatarIndex === i && (
                        <div className="absolute top-0 left-0 w-full bg-primary text-primary-foreground text-[10px] text-center font-bold py-0.5">
                          ẢNH ĐẠI DIỆN
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const newImages = form.images.filter((_, idx) => idx !== i);
                          let newAvatarIndex = form.avatarIndex;
                          if (i === form.avatarIndex) newAvatarIndex = 0;
                          else if (i < form.avatarIndex) newAvatarIndex--;
                          setForm({ ...form, images: newImages, avatarIndex: Math.max(0, newAvatarIndex) });
                        }}
                        className="absolute bottom-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-destructive/80 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <Label>Tồn kho</Label>
              <Input
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="mt-1"
                data-testid="input-product-stock"
              />
            </div>
            <div className="flex items-center gap-3 mt-5">
              <Switch
                checked={form.featured}
                onCheckedChange={(v) => setForm({ ...form, featured: v })}
                data-testid="switch-product-featured"
              />
              <Label>Sản phẩm nổi bật</Label>
            </div>
            <div className="col-span-2">
              <Label>Mô tả</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Mô tả sản phẩm..."
                className="mt-1"
                data-testid="input-product-description"
              />
            </div>
            <div className="col-span-2">
              <Label>Thông số kỹ thuật</Label>
              <Textarea
                value={form.specs}
                onChange={(e) => setForm({ ...form, specs: e.target.value })}
                placeholder="Màn hình: 6.7 inch&#10;Chip: A17 Pro&#10;RAM: 8GB&#10;..."
                rows={4}
                className="mt-1"
                data-testid="input-product-specs"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={handleCloseDialog} data-testid="button-cancel-add">
              Hủy
            </Button>
            <Button onClick={handleSubmit} disabled={createProduct.isPending || updateProduct.isPending} data-testid="button-confirm-add">
              {createProduct.isPending || updateProduct.isPending ? "Đang lưu..." : editingProductId ? "Lưu thay đổi" : "Thêm sản phẩm"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
