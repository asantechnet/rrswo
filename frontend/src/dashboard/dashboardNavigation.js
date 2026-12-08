import {
  BriefcaseBusiness,
  BookHeart,
  ChartColumn,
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
  { key: "about", path: "about", icon: Info, group: "about" },
  { key: "policies", path: "policies", icon: FileText, group: "about" },
  { key: "reports", path: "reports", icon: ChartColumn, group: "about" },
  { key: "successStory", path: "success-story", icon: BookHeart, group: "about" },
  { key: "services", path: "services", icon: Wrench, group: "content" },
  { key: "projects", path: "projects", icon: FolderKanban, group: "content" },
  { key: "activities", path: "activities", icon: Megaphone, group: "content" },
  { key: "blog", path: "blog", icon: Newspaper, group: "content" },
  { key: "jobs", path: "jobs", icon: BriefcaseBusiness, group: "content" },
  { key: "media", path: "media", icon: Image, group: "setup" },
  { key: "testimonial", path: "testimonial", icon: MessageCircleHeart, group: "content" },
  { key: "banner", path: "banner", icon: PanelTop, group: "setup" },
  { key: "branding", path: "branding", icon: Palette, group: "setup" },
  { key: "footer", path: "footer", icon: FileText, group: "setup" },
  { key: "websiteOptions", path: "website-options", icon: PanelTop, group: "setup" },
  { key: "emailConfiguration", path: "email-configuration", icon: Mail, group: "setup" },
  { key: "profile", path: "profile", icon: UserRound, group: "account" },
];

export function getDashboardItem(path = "") {
  if (/^(policies|reports|success-story)\//.test(path)) return dashboardNavigation.find((item) => item.path === path.split("/")[0]);
  if (path.startsWith("projects/")) return dashboardNavigation.find((item) => item.key === "projects");
  if (path.startsWith("activities/")) return dashboardNavigation.find((item) => item.key === "activities");
  if (path.startsWith("blog/")) return dashboardNavigation.find((item) => item.key === "blog");
  if (path.startsWith("services/")) return dashboardNavigation.find((item) => item.key === "services");
  for (const item of dashboardNavigation) {
    if (item.path === path) return item;
  }

  return dashboardNavigation[0];
}
