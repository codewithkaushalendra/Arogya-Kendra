import type { MetadataRoute } from "next";
import { getPublicBaseUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getPublicBaseUrl();
  const routes = [
    "",
    "/about",
    "/drug-license",
    "/pharmacist",
    "/stock",
    "/search",
    "/contact",
    "/privacy-policy",
    "/disclaimer",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/stock" || route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/stock" || route === "/search" ? 0.9 : 0.7,
  }));
}
