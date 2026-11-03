import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { programs, getProgram } from "@/lib/data/programs";
import ProgramDetailView from "@/views/programs/detail";
import { getProgramDetail } from "@/lib/data/programDetails";
import { parseWeek } from "@/lib/programs/query";

export function generateStaticParams() {
  return programs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const program = getProgram(slug);
  if (!program) return {};

  const title = `${program.name} — KINETIC Programs`;
  const description = program.description;
  const openGraph = {title, description, type: "website" as const}


  return {
    title,
    description,
    openGraph
  };
}


export default async function Page({ params }: PageProps<"/programs/[slug]">) {
  const { slug } = await params;
  const program = getProgram(slug);
  if (!program) notFound();
  const detail = getProgramDetail(slug);
  return <ProgramDetailView program={program} detail={detail} />;
}
