import { posts } from "@/lib/fuss-posts";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/fuss", ...posts.map(post => "/fuss/" + post.slug), "/services", "/about", "/contact"].map(path => ({
    url: "https://www.plantmamalabs.xyz" + path,
  }));
}
