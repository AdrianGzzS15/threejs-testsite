import { NextResponse, type NextRequest } from "next/server";
import { getProgram } from "@/lib/data/programs";

/**
 * notFound() can't change the status once a page has started streaming, so unknown
 * programs are sent to a prerendered 404 route. The browser keeps the original URL.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (getProgram(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/programs/missing", request.url));
}

export const config = { matcher: "/programs/:slug" };
