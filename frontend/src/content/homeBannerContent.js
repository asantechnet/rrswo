// This mirrors the shape a CMS/API response can use: stable record ID, media,
// and locale-specific copy. Swap this object for a repository/API call later
// without changing the banner component.
export const homeBannerContent = {
  id: "community-partnership-banner",
  image: "media/banner.png",
  content: {
    en: {
      title: "Change grows stronger when communities lead.",
      description: "We listen, learn, and work alongside communities to turn local priorities into lasting progress.",
      imageAlt: "Community members gathered together outdoors",
    },
    fa: {
      title: "تغییر زمانی پایدارتر است که جوامع رهبری کنند.",
      description: "ما می‌شنویم، می‌آموزیم و در کنار جوامع کار می‌کنیم تا اولویت‌های محلی به پیشرفت پایدار تبدیل شوند.",
      imageAlt: "اعضای جامعه که در فضای باز گرد هم آمده‌اند",
    },
    ps: {
      title: "بدلون هغه وخت پیاوړی کېږي چې ټولنې یې مشري وکړي.",
      description: "موږ اورو، زده‌کړه کوو او له ټولنو سره یوځای کار کوو، څو ځايي لومړیتوبونه په دوامدار پرمختګ بدل شي.",
      imageAlt: "د ټولنې غړي چې په پرانیستې فضا کې سره راټول شوي دي",
    },
  },
};
