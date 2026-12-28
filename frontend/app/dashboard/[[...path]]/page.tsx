import { notFound } from "next/navigation";
import { pages } from "../navigation";
import { Overview } from "../widgets";
import Register from "../register";
import Assistant from "../assistant";
export function generateStaticParams() {
  return pages.map((p) => ({ path: p.slug ? [p.slug] : [] }));
}
export default async function Workspace({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  const index = pages.findIndex((x) => x.slug === path.join("/"));
  if (index < 0) notFound();
  if (!index) return <Overview />;
  if (index === 7) return <Assistant />;
  return <Register key={index} page={index} />;
}
