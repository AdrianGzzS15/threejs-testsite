import { DraftBuilder } from "./components/DraftBuilder";
import { SavedWorkouts } from "./components/SavedWorkouts";
import { Header } from "./sections/Header";


export default function WorkoutsView() {
	return (
		<>
			<Header />
			<section
				aria-label="Workout builder"
				className="page-container flex flex-wrap items-start gap-12 pb-24"
			>
				<div className="min-w-0 flex-[999_1_640px]">
					<DraftBuilder/>
				</div>
				<div className="min-w-0 flex-[1_1_360px]">
					<SavedWorkouts />
				</div>
			</section>
		</>
	);
}
