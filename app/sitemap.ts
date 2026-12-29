import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/fuss", "/services", "/about", "/contact"].map(path => ({
    url: "https://www.plantmamalabs.xyz" + path,
  }));
}
