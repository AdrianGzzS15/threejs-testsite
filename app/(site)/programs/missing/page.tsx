import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { programDetailCopy } from "@/lib/data/programDetails";

export const metadata: Metadata = { title: programDetailCopy.notFound.metaTitle };

/** Target of the rewrite in proxy.ts. Prerendered, so it serves a real 404 status. */
export default function MissingProgram() {
	notFound();
}
