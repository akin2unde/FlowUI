export function positionAnchoredOverlay(
  anchor: HTMLElement,
  panel: HTMLElement,
  preferredWidth?: number,
) {
  const {
    left,
    top,
    bottom,
    width: anchorWidth,
  } = anchor.getBoundingClientRect();
  const width = Math.min(preferredWidth ?? anchorWidth, window.innerWidth - 16);
  panel.style.width = `${width}px`;
  const above = Math.max(0, top - 12);
  const below = Math.max(0, window.innerHeight - bottom - 12);
  const opensAbove = panel.scrollHeight > below && above > below;
  const height = Math.min(panel.scrollHeight, opensAbove ? above : below);
  Object.assign(panel.style, {
    left: `${Math.max(8, Math.min(left, window.innerWidth - width - 8))}px`,
    top: `${opensAbove ? top - height - 4 : bottom + 4}px`,
    maxHeight: `${height}px`,
  });
}

export function watchAnchoredOverlay(
  anchor: HTMLElement,
  panel: HTMLElement,
  preferredWidth?: number,
) {
  const position = () => positionAnchoredOverlay(anchor, panel, preferredWidth);
  panel.showPopover?.();
  position();
  const observer =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(position);
  observer?.observe(anchor);
  if (preferredWidth !== undefined) observer?.observe(panel);
  window.addEventListener("resize", position);
  window.addEventListener("scroll", position, true);
  return () => {
    observer?.disconnect();
    window.removeEventListener("resize", position);
    window.removeEventListener("scroll", position, true);
    if (
      typeof panel.hidePopover === "function" &&
      panel.matches(":popover-open")
    )
      panel.hidePopover();
  };
}
