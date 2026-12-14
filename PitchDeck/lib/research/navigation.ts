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

export function shouldScrollSlideContent(target: unknown, deltaX: number, deltaY: number): boolean {
  if (Math.abs(deltaX) > Math.abs(deltaY)) return false;
  if (!target || typeof target !== "object" || !("closest" in target) || typeof target.closest !== "function") {
    return false;
  }

  const scrollContainer = target.closest("[data-slide-content]");
  if (
    !scrollContainer ||
    typeof scrollContainer !== "object" ||
    !("clientHeight" in scrollContainer) ||
    !("scrollHeight" in scrollContainer) ||
    !("scrollTop" in scrollContainer)
  ) {
    return false;
  }

  const { clientHeight, scrollHeight, scrollTop } = scrollContainer as {
    clientHeight: number;
    scrollHeight: number;
    scrollTop: number;
  };
  if (
    typeof clientHeight !== "number" ||
    typeof scrollHeight !== "number" ||
    typeof scrollTop !== "number" ||
    scrollHeight <= clientHeight
  ) {
    return false;
  }

  return deltaY > 0
    ? scrollTop + clientHeight < scrollHeight
    : deltaY < 0 && scrollTop > 0;
}

export function shouldKeepWheelInSlide(
  target: unknown,
  deltaX: number,
  deltaY: number,
): boolean {
  return (
    isResearchInteraction(target) ||
    shouldScrollSlideContent(target, deltaX, deltaY)
  );
}
