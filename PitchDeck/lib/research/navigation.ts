export function initialSlideIndex(pathname: string, hash: string, ids: readonly string[]): number {
  const segment = pathname.split("/").filter(Boolean).pop()?.toLowerCase();
  const token = segment || hash.replace("#", "").toLowerCase();
  if (!token) return 0;
  if (/^\d{1,2}$/.test(token)) {
    const index = Number(token) - 1;
    return index >= 0 && index < ids.length ? index : 0;
  }
  return Math.max(0, ids.indexOf(token));
}

export function slidePath(id: string, search: string): string {
  return `${id === "cover" ? "/" : `/${id}`}${search}`;
}

export function isResearchInteraction(target: unknown): boolean {
  if (!target || typeof target !== "object" || !("closest" in target) || typeof target.closest !== "function") {
    return false;
  }
  return Boolean(target.closest("[data-research-interaction]"));
}

export function stopResearchGesture(event: { target: unknown; stopPropagation: () => void }): boolean {
  if (!isResearchInteraction(event.target)) return false;
  event.stopPropagation();
  return true;
}
