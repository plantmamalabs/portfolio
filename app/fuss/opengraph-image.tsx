import { posts } from "@/lib/fuss-posts";
import { fussImage } from "@/components/fuss-image";

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };
export default function Image() {
  return fussImage(posts[0]);
}
