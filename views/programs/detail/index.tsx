import { RevealObserver } from "@/components/ui/RevealObserver";
import { type ProgramWithDetail } from "@/lib/data/programDetails";
import { Program } from "@/lib/data/programs";
import { ComingSoon } from "./sections/ComingSoon";
import { Faq } from "./sections/Faq";
import { Fit } from "./sections/Fit";
import { Hero } from "./sections/Hero";
import { Plan } from "./sections/Plan";
import { Related } from "./sections/Related";

interface ProgramDetailProps {
	program: Program;
	detail?: ProgramWithDetail;
	week: number;
	day: number;
}

export default function ProgramDetailView({
	program,
	detail,
	week,
	day,
}: ProgramDetailProps) {
	if (!detail) return <ComingSoon program={program} />;

	return (
		<>
			<Hero program={detail} />
			<Plan detail={detail} week={week} day={day} />
			<Fit detail={detail} />
			<Faq detail={detail} />
			<Related detail={detail} />
			<RevealObserver />
		</>
	);
}
