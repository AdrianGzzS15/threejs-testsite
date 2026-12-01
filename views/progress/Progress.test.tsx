// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AppProviders } from "@/providers/AppProviders";
import ProgressView from ".";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

describe("ProgressView", () => {
	it("goes from the empty state to demo data and back", async () => {
		const user = userEvent.setup();
		render(
			<AppProviders>
				<ProgressView range="12w" />
			</AppProviders>,
		);

		await user.click(await screen.findByRole("button", { name: "Load demo data" }));
		expect(screen.getByText("Training volume")).toBeTruthy();
		expect(screen.getByText("9 days")).toBeTruthy(); // the demo streak
		expect(screen.getByRole("img", { name: /^Week 4 · [\d,]+ kg · deload$/ })).toBeTruthy();
		expect(screen.getByText("125 kg × 3")).toBeTruthy();

		await user.click(screen.getByRole("button", { name: "Clear demo data" }));
		expect(screen.getByText("No sessions logged yet.")).toBeTruthy();
	});

	it("shows check-in errors inline and saves a valid one", async () => {
		const user = userEvent.setup();
		render(
			<AppProviders>
				<ProgressView range="12w" />
			</AppProviders>,
		);

		const weight = await screen.findByLabelText(/Bodyweight/);
		await user.type(weight, "20");
		await user.click(screen.getByRole("button", { name: "Save check-in" }));
		expect(weight.getAttribute("aria-invalid")).toBe("true");
		expect(screen.getByText("Bodyweight must be between 30 and 250 kg.")).toBeTruthy();

		await user.clear(weight);
		await user.type(weight, "72.5");
		await user.type(screen.getByLabelText(/Average sleep/), "7.5");
		await user.click(screen.getByRole("button", { name: "Save check-in" }));
		expect(screen.getByText("72.5 kg · 7.5 h")).toBeTruthy();
	});
});
