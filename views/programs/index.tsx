import type { DisciplineFilter, Program, ProgramSort } from "@/lib/data/programs";
import { Header } from "./sections/Header";
import { Featured } from "./sections/Featured";
import { AllPrograms } from "./sections/AllPrograms";
import { Match } from "./sections/Match";
import { RevealObserver } from "@/components/ui/RevealObserver";

interface ProgramViewProps {
	programs: Program[];
	discipline: DisciplineFilter;
	sort: ProgramSort;
    counts: Record<DisciplineFilter,number>
}

export default function ProgramsView({
	programs,
	discipline,
	sort,
    counts
}: ProgramViewProps) {
	return (
		<>
			<Header />
			<Featured />
			<AllPrograms programs={programs} discipline={discipline} counts={counts} sort={sort}/>
			<Match/>
			<RevealObserver />
		</>
	);
}
