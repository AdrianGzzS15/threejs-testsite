import { ButtonLink } from "@/components/ui/Button";

/** Empty-state recovery: back to the unfiltered page. */
export function ClearFilters() {
  return (
    <ButtonLink href="/explore" scroll={false} intent="secondary" tone="light" size="sm">
      Clear all
    </ButtonLink>
  );
}
