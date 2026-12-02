// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useLogs } from "@/hooks/useLogs";
import { SessionLogProvider } from "./SessionLogProvider";

afterEach(() => {
	cleanup();
	localStorage.clear();
});

function LogCount() {
	const { logs, ready } = useLogs();
	return <p>{ready ? `${logs.length} logs` : "loading"}</p>;
}

it("reloads logs another tab wrote, so a later save can't drop them", async () => {
	render(
		<SessionLogProvider>
			<LogCount />
		</SessionLogProvider>,
	);
	expect(await screen.findByText("0 logs")).toBeTruthy();

	const log = { id: "other-tab", finishedAt: new Date(0).toISOString(), activeSec: 60, sets: [], source: { kind: "library", slug: "x" } };
	localStorage.setItem("kinetic.logs", JSON.stringify({ version: 1, data: [log] }));
	act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "kinetic.logs" })));

	expect(screen.getByText("1 logs")).toBeTruthy();
});
