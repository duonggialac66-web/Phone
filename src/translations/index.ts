export type TranslationKey = 
  | "nav.home" | "nav.products" | "nav.about" | "nav.orders" | "nav.admin" | "nav.logout" | "nav.login"
  | "hero.tagline" | "hero.pure" | "hero.power" | "hero.desc" | "hero.cta"
  | "cart.title" | "cart.subtitle" | "cart.empty_title" | "cart.empty_desc" | "cart.start_exploring"
  | "cart.summary_title" | "cart.item_count" | "cart.courier" | "cart.complimentary" | "cart.total_label" | "cart.checkout"
  | "footer.rights";

export const translations = {
  vi: {
    nav: {
      home: "Trang chủ",
      products: "Sản phẩm",
      about: "Về chúng tôi",
      orders: "Đơn hàng của tôi",
      admin: "Quản trị",
      logout: "Đăng xuất",
      login: "Đăng nhập"
    },
    hero: {
      tagline: "Tương lai của di động",
      pure: "TINH KHIẾT.",
      power: "SỨC MẠNH.",
      desc: "Trải nghiệm công nghệ tinh giản đến mức cốt lõi tuyệt đối.",
      cta: "Khám phá ngay"
    },
    cart: {
      title: "Giỏ hàng.",
      subtitle: "Kiểm tra lại lựa chọn của bạn trước khi chốt đơn.",
      empty_title: "Giỏ hàng của bạn đang trống.",
      empty_desc: "Hãy chọn một kiệt tác để bắt đầu bộ sưu tập của bạn.",
      start_exploring: "Khám phá ngay",
      summary_title: "Tóm tắt đơn hàng",
      item_count: "Số lượng sản phẩm",
      courier: "Dịch vụ vận chuyển",
      complimentary: "Miễn phí",
      total_label: "Tổng cộng thanh toán",
      checkout: "Tiến hành đặt hàng"
    },
    footer: {
      rights: "Cửa hàng điện thoại uy tín"
    }
  },
  en: {
    nav: {
      home: "Home",
      products: "Collections",
      about: "Heritage",
      orders: "My Orders",
      admin: "Terminal",
      logout: "Sign Out",
      login: "Sign In"
    },
    hero: {
      tagline: "The Future of Mobile",
      pure: "PURE.",
      power: "POWER.",
      desc: "Experience technology refined to its absolute essence.",
      cta: "Explore Now"
    },
    cart: {
      title: "Bag.",
      subtitle: "Review your selection before finalizing.",
      empty_title: "Your bag is empty.",
      empty_desc: "Select a masterpiece to begin your collection.",
      start_exploring: "Start Exploring",
      summary_title: "Registry Summary",
      item_count: "Item Count",
      courier: "Courier Service",
      complimentary: "Complimentary",
      total_label: "Investment Total",
      checkout: "Proceed to Checkout"
    },
    footer: {
      rights: "The Essence of Mobile"
    }
  }
};
