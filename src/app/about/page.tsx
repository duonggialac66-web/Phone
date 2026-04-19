"use client";

import { ShieldCheck, Truck, Headphones, Smartphone, Star, Store, MapPin, Mail, Phone, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

interface AboutConfig {
  mission: string;
  phone: string;
  address: string;
  email: string;
}

const defaultAbout: AboutConfig = {
  mission: "PhoneStore ra đời với sứ mệnh mang đến cho khách hàng những thiết bị công nghệ đỉnh cao, chất lượng hoàn hảo cùng dịch vụ hậu mãi vượt trội. Chúng tôi không chỉ bán điện thoại, chúng tôi kết nối bạn với thế giới số.",
  phone: "0356.416.826",
  address: "Số 123 Đường Công Nghệ, Quận 1, TP. HCM",
  email: "support@phonestore.vn"
};

export default function AboutPage() {
  const router = useRouter();

  const { data: config = defaultAbout } = useQuery({
    queryKey: ["app_settings", "about_page"],
    queryFn: async () => {
      const res = await fetch("/api/settings?key=about_page");
      if (res.status === 404) return defaultAbout;
      if (!res.ok) throw new Error("Failed to fetch settings");
      const data = await res.json();
      return (data.value || defaultAbout) as AboutConfig;
    }
  });

  const values = [
    {
      icon: ShieldCheck,
      title: "Chất lượng uy tín",
      desc: "Cam kết 100% sản phẩm chính hãng, được kiểm định nghiêm ngặt trước khi đến tay người dùng.",
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      icon: Truck,
      title: "Giao hàng siêu tốc",
      desc: "Mạng lưới vận chuyển phủ sóng toàn quốc, đảm bảo giao máy tận nhà nhanh chóng và an toàn.",
      color: "text-green-400",
      bg: "bg-green-400/10",
    },
    {
      icon: Headphones,
      title: "Hỗ trợ tận tâm",
      desc: "Đội ngũ chăm sóc khách hàng chuyên nghiệp, luôn sẵn sàng giải đáp và xử lý mọi vấn đề 24/7.",
      color: "text-purple-400",
      bg: "bg-purple-400/10",
    },
    {
      icon: Smartphone,
      title: "Đa dạng sản phẩm",
      desc: "Cập nhật liên tục các mẫu điện thoại mới nhất từ các thương hiệu hàng đầu thế giới.",
      color: "text-orange-400",
      bg: "bg-orange-400/10",
    },
  ];

  const milestones = [
    { year: "2018", event: "Thành lập cửa hàng đầu tiên tại Hà Nội." },
    { year: "2020", event: "Đạt cột mốc 10.000 khách hàng tin tưởng sử dụng dịch vụ." },
    { year: "2022", event: "Mở rộng hệ thống trực tuyến, giao hàng toàn quốc." },
    { year: "2024", event: "Trở thành đối tác phân phối chính thức của nhiều thương hiệu lớn." },
  ];

  return (
    <div className="min-h-screen pt-24 pb-20">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif mb-6 leading-tight">
          Về <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">PhoneStore</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed whitespace-pre-wrap">
          {config.mission}
        </p>
      </div>

      {/* Stats/Highlight */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="glass rounded-3xl p-8 md:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">6+</div>
              <div className="text-sm text-muted-foreground">Năm kinh nghiệm</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">50k+</div>
              <div className="text-sm text-muted-foreground">Khách hàng</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">100%</div>
              <div className="text-sm text-muted-foreground">Hàng chính hãng</div>
            </div>
            <div>
              <div className="flex justify-center mb-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className="w-8 h-8 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
              <div className="text-sm text-muted-foreground">Đánh giá 5 sao</div>
            </div>
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Giá trị cốt lõi</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Những nguyên tắc và cam kết kiên định giúp chúng tôi luôn tiến bước.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => (
            <div key={i} className="glass rounded-2xl p-6 hover:-translate-y-1 transition-transform duration-300">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${v.bg}`}>
                <v.icon className={`w-6 h-6 ${v.color}`} />
              </div>
              <h3 className="text-xl font-bold mb-3">{v.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Journey */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
        <div className="glass rounded-3xl p-8 md:p-12">
          <h2 className="text-3xl font-bold mb-8 text-center">Hành trình phát triển</h2>
          <div className="space-y-8">
            {milestones.map((ms, i) => (
              <div key={i} className="flex flex-col md:flex-row gap-4 md:gap-8 items-start">
                <div className="text-xl font-bold text-primary shrink-0 md:w-24 pt-1">
                  {ms.year}
                </div>
                <div className="w-px h-full bg-border hidden md:block"></div>
                <div className="flex-1 glass bg-background/50 rounded-xl p-5 border border-border/50">
                  <p className="text-muted-foreground">{ms.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact & CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Liên hệ với chúng tôi</h2>
            <div className="space-y-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Hệ thống cửa hàng</div>
                  <div className="text-sm text-muted-foreground">{config.address}</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <div className="font-semibold">Hotline / Zalo</div>
                  <div className="text-sm text-muted-foreground">{config.phone}</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <div className="font-semibold">Email hỗ trợ</div>
                  <div className="text-sm text-muted-foreground">{config.email}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="glass rounded-3xl p-8 text-center flex flex-col items-center justify-center min-h-[300px]">
            <Users className="w-16 h-16 text-primary mb-6" />
            <h3 className="text-2xl font-bold mb-4">Sẵn sàng trải nghiệm?</h3>
            <p className="text-muted-foreground mb-8">
              Hãy để PhoneStore đồng hành cùng bạn trên con đường nâng tầm phong cách công nghệ.
            </p>
            <Button size="lg" className="glow-blue" onClick={() => router.push("/products")}>
              Mua sắm ngay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
