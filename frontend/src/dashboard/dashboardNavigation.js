import {
  BriefcaseBusiness,
  FolderKanban,
  FileText,
  House,
  Image,
  Info,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageCircleHeart,
  PanelTop,
  Newspaper,
  Palette,
  UserRound,
  Wrench,
} from "lucide-react";

export const dashboardNavigation = [
  { key: "overview", path: "", icon: LayoutDashboard, group: "primary" },
  { key: "home", path: "home", icon: House, group: "content" },
  { key: "about", path: "about", icon: Info, group: "content" },
  { key: "services", path: "services", icon: Wrench, group: "content" },
  { key: "projects", path: "projects", icon: FolderKanban, group: "content" },
  { key: "activities", path: "activities", icon: Megaphone, group: "content" },
  { key: "blog", path: "blog", icon: Newspaper, group: "content" },
  { key: "jobs", path: "jobs", icon: BriefcaseBusiness, group: "content" },
  { key: "testimonial", path: "testimonial", icon: MessageCircleHeart, group: "more" },
  { key: "banner", path: "banner", icon: PanelTop, group: "more" },
  { key: "media", path: "media", icon: Image, group: "more" },
  { key: "branding", path: "branding", icon: Palette, group: "more" },
  { key: "footer", path: "footer", icon: FileText, group: "more" },
  { key: "emailConfiguration", path: "email-configuration", icon: Mail, group: "more" },
  { key: "profile", path: "profile", icon: UserRound, group: "account" },
];

export function getDashboardItem(path = "") {
  if (path.startsWith("projects/")) return dashboardNavigation.find((item) => item.key === "projects");
  if (path.startsWith("blog/")) return dashboardNavigation.find((item) => item.key === "blog");
  if (path.startsWith("services/")) return dashboardNavigation.find((item) => item.key === "services");
  for (const item of dashboardNavigation) {
    if (item.path === path) return item;
  }

  return dashboardNavigation[0];
}
