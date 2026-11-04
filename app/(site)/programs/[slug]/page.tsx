import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { programs, getProgram } from "@/lib/data/programs";
import ProgramDetailView from "@/views/programs/detail";
import { getProgramDetail } from "@/lib/data/programDetails";
import { parseWeek, parseDay } from "@/lib/programs/query";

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

// Blocking navigations are fine here: loading.tsx covers the wait for searchParams.
export const instant = false;


export default async function Page({ params, searchParams }: PageProps<"/programs/[slug]">) {
  const { slug } = await params;
  const program = getProgram(slug);
  if (!program) notFound();


  const detail = getProgramDetail(slug);
  const query = await searchParams;
  const week = parseWeek(query.week, detail?.weeks ?? 0);
  const day = parseDay(query.day);


  return <ProgramDetailView program={program} detail={detail} week={week} day={day} />;
}
