import { readFile } from "node:fs/promises";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPost, posts } from "@/lib/fuss-posts";
import { FaultTimeline } from "@/components/fuss/FaultTimeline";
import { SeaweedFSTimeline } from "@/components/fuss/SeaweedFSTimeline";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => posts.map(({slug}) => ({slug}));

export async function generateMetadata({ params }: Props) {
  const { title, description, slug } = getPost((await params).slug) ?? notFound();
  const url = "/fuss/" + slug;
  return { title, description, alternates: { canonical: url },
    openGraph: { type: "article", title, description, url },
    twitter: { card: "summary_large_image", title, description } };
}

export default async function Post({ params }: Props) {
  const post = getPost((await params).slug) ?? notFound();
  // Only evaluate local, reviewed MDX from the static registry.
  const source = await readFile(`${process.cwd()}/content/fuss/${post.slug}.mdx`, "utf8");
  const { default: Article } = await evaluate(source, runtime);
  return <article className="mx-auto max-w-3xl px-5 py-14">
    <Link className="font-bold text-[#386c24]" href="/fuss">← Fuss / Trophy case</Link>
    <h1 className="my-7 text-4xl font-extrabold tracking-tight sm:text-6xl">{post.title}</h1>
    <div className="mono text-sm">{post.fault} · {post.verdict} · {post.status} · Kriyanshi Shah</div>
    <div className="mt-3 flex flex-wrap gap-2">{post.tags.map(tag => <span key={tag} className="rounded-full border px-3 py-1 text-xs font-bold">{tag}</span>)}</div>
    <div className="my-10 space-y-5 leading-8 [&_h2]:pt-7 [&_h2]:text-3xl [&_h2]:font-extrabold [&_h2]:tracking-tight [&_a]:font-bold [&_a]:text-[#386c24] [&_a]:underline [&_a]:underline-offset-4 [&_pre]:overflow-auto [&_pre]:rounded-2xl [&_pre]:bg-[#171b16] [&_pre]:p-5 [&_pre]:text-sm [&_pre]:leading-6 [&_pre]:text-[#c1f5ad] [&_blockquote]:border-l-4 [&_blockquote]:border-plant [&_blockquote]:pl-5 [&_blockquote]:text-xl">
      <Article components={{FaultTimeline, SeaweedFSTimeline}} />
    </div>
    <Link href="/fuss" className="font-bold text-[#386c24]">Explore more Fuss findings →</Link>
  </article>;
}
