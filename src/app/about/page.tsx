import { Metadata } from "next";
import AboutClient from "./AboutClient";

export const metadata: Metadata = {
  title: "Về chúng tôi | PhoneStore - Kết nối thế giới số",
  description: "Tìm hiểu về sứ mệnh, tầm nhìn và hành trình phát triển của PhoneStore. Chúng tôi cam kết mang đến những thiết bị công nghệ chính hãng hàng đầu.",
  openGraph: {
    title: "Về chúng tôi | PhoneStore",
    description: "Khám phá câu chuyện đằng sau PhoneStore và cam kết chất lượng của chúng tôi.",
    type: "website",
  },
};

export default function Page() {
  return <AboutClient />;
}
