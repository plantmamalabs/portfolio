import { getPost } from "@/lib/fuss-posts";
import { fussImage } from "@/components/fuss-image";
import { notFound } from "next/navigation";

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };
export default async function Image({ params }: { params: Promise<{slug:string}> }) {
  const post = getPost((await params).slug) ?? notFound();
  return fussImage({ ...post, path: "/fuss/" + post.slug });
}
