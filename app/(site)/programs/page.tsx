import type { Metadata } from "next";
import { programs } from "@/lib/data/programs";
import ProgramsView from "@/views/programs";
import {
	parseDiscipline,
	countByDiscipline,
	parseSort,
  filterPrograms,
  sortPrograms,
} from "@/lib/programs/query";

// Block on searchParams instead of streaming behind <Suspense>: streamed content is
// revealed by inline scripts, and filtered results must render with JS disabled.
export const instant = false;

export const metadata: Metadata = {
	title: "Programs — KINETIC",
	description:
		"Structured training blocks for strength, hybrid, running and mobility. Choose one and follow it.",
};

export default async function Page({ searchParams }: PageProps<"/programs">) {
  const params = await searchParams;
  const discipline = parseDiscipline(params.discipline);
  const sort = parseSort(params.sort);
  const visible = sortPrograms(filterPrograms(programs, discipline), sort);


	return (
		<ProgramsView
			programs={visible}
			discipline={discipline}
			counts={countByDiscipline(programs)}
			sort={sort}
		/>
	);
}
