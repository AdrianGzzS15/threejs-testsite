// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import type { Session } from "@/lib/types/session";
import { AppProviders } from "@/providers/AppProviders";
import { Player } from "./Player";

const session: Session = {
	id: "test",
	title: "Test session",
	subtitle: "Session",
	source: { kind: "library", slug: "test" },
	estMinutes: 10,
	blocks: [
		{
			label: "A",
			items: [{ id: "squat", block: "A", name: "Barbell back squat", exerciseSlug: "barbell-back-squat", dose: { sets: 2, reps: 5, restSec: 60 } }],
		},
	],
};

afterEach(() => {
	cleanup();
	localStorage.clear();
});

describe("Player", () => {
	it("runs complete set → rest → skip → finish → summary", async () => {
		const user = userEvent.setup();
		render(
			<AppProviders>
				<Player session={session} />
			</AppProviders>,
		);

		await user.click(screen.getByRole("button", { name: "Start session" }));
		await user.type(screen.getByLabelText("Kg, set 1"), "100");
		await user.type(screen.getByLabelText("Kg, set 2"), "100");
		// [0] is the in-table button; [1] is the phone bar copy (CSS hides one of them per breakpoint).
		await user.click(screen.getAllByRole("button", { name: "Complete set" })[0]);

		// Step 25: the button that had focus is gone, so focus moves to the next set's reps.
		expect(document.activeElement).toBe(screen.getByLabelText("Reps, set 2"));

		const rest = screen.getByRole("region", { name: "Rest" });
		expect(within(rest).getByRole("timer")).toHaveProperty("textContent", "1:00");
		await user.click(within(rest).getByRole("button", { name: "8" }));
		await user.click(within(rest).getByRole("button", { name: "Skip rest" }));
		expect(screen.queryByRole("region", { name: "Rest" })).toBeNull();

		// [0] is the in-table button; [1] is the phone bar copy (CSS hides one of them per breakpoint).
		await user.click(screen.getAllByRole("button", { name: "Complete set" })[0]);

		expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Nice work, athlete.");
		const tile = (label: string) => screen.getByText(label).nextElementSibling?.textContent; // <dt> then <dd>
		expect(tile("Sets")).toBe("2");
		expect(tile("Volume")).toBe("1k kg");
		expect(tile("Avg RPE")).toBe("8");

		const logs = JSON.parse(localStorage.getItem("kinetic.logs") ?? "null");
		expect(JSON.stringify(logs)).toContain('"status":"complete"');
		expect(localStorage.getItem("kinetic.inProgress")).toBeNull();
	});
});
