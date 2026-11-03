import { type ProgramWithDetail } from "@/lib/data/programDetails";
import { Program } from "@/lib/data/programs";
import { Hero } from "./sections/Hero";

interface ProgramDetailProps {
	program: Program;
	detail?: ProgramWithDetail;
}

export default function ProgramDetailView({
	program,
	detail,
}: ProgramDetailProps) {
	return (
		<>
			{detail ? (
				<Hero program={detail} />
			) : (
				<section
					aria-labelledby="program-detail-title"
					className="page-container flex flex-col gap-8 pb-14 pt-24"
				>
					<h1 id="program-detail-title">{program.name}</h1>
					 <p>Detailed plan coming soon</p>
				</section>
			)}
		</>
	);
}
