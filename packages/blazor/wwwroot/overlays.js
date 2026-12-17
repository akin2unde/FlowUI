const modals = new WeakMap(),
  opened = new Set();
let previousOverflow;
function lock(dialog) {
  if (!opened.size) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  opened.add(dialog);
}
function unlock(dialog) {
  opened.delete(dialog);
  if (!opened.size) document.body.style.overflow = previousOverflow ?? "";
}
export function syncModal(dialog, open, escape, backdrop, receiver) {
  let state = modals.get(dialog);
  if (!state) {
    state = { receiver, escape, backdrop, outside: false };
    state.cancel = (event) => {
      event.preventDefault();
      if (state.escape)
        state.receiver
          .invokeMethodAsync("RequestClose", "escape")
          .catch(() => {});
    };
    const outside = (event) => {
      const r = dialog.getBoundingClientRect();
      return (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      );
    };
    state.down = (event) => {
      state.outside = event.target === dialog && outside(event);
    };
    state.click = (event) => {
      if (
        state.outside &&
        event.target === dialog &&
        outside(event) &&
        state.backdrop
      )
        state.receiver
          .invokeMethodAsync("RequestClose", "backdrop")
          .catch(() => {});
      state.outside = false;
    };
    dialog.addEventListener("cancel", state.cancel);
    dialog.addEventListener("pointerdown", state.down);
    dialog.addEventListener("click", state.click);
    modals.set(dialog, state);
  }
  Object.assign(state, { receiver, escape, backdrop });
  if (open && !dialog.open) {
    dialog.showModal();
    lock(dialog);
  }
  if (!open && dialog.open) {
    dialog.close();
    unlock(dialog);
  }
}
export function disposeModal(dialog) {
  const state = modals.get(dialog);
  if (state) {
    dialog.removeEventListener("cancel", state.cancel);
    dialog.removeEventListener("pointerdown", state.down);
    dialog.removeEventListener("click", state.click);
    modals.delete(dialog);
  }
  if (dialog.open) dialog.close();
  if (opened.has(dialog)) unlock(dialog);
}
const popovers = new WeakMap();
export function openPopover(root, trigger, panel, receiver) {
  closePopover(root);
  const position = () => {
    const r = trigger.getBoundingClientRect();
    const width = Math.min(320, innerWidth - 16);
    panel.style.width = width + "px";
    panel.style.left =
      Math.max(8, Math.min(r.left, innerWidth - width - 8)) + "px";
    const up =
      innerHeight - r.bottom < panel.offsetHeight + 12 &&
      r.top > panel.offsetHeight;
    panel.style.top =
      (up ? r.top - panel.offsetHeight - 6 : r.bottom + 6) + "px";
    panel.style.maxHeight = Math.max(80, innerHeight - 24) + "px";
  };
  const outside = (e) => {
    if (!root.contains(e.target))
      receiver.invokeMethodAsync("CloseFromOutside").catch(() => {});
  };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("focusin", outside, true);
  window.addEventListener("resize", position);
  window.addEventListener("scroll", position, true);
  popovers.set(root, { position, outside });
  position();
}
export function closePopover(root) {
  const state = popovers.get(root);
  if (!state) return;
  document.removeEventListener("pointerdown", state.outside, true);
  document.removeEventListener("focusin", state.outside, true);
  window.removeEventListener("resize", state.position);
  window.removeEventListener("scroll", state.position, true);
  popovers.delete(root);
}
export function focusId(id) {
  document.getElementById(id)?.focus();
}
export function focusTreeItem(root, index) {
  requestAnimationFrame(() =>
    root.querySelector('[data-index="' + index + '"]')?.focus(),
  );
}
export function prepareNavigationKeys(root, kind) {
  if (root.dataset.fuiKeys) return;
  root.dataset.fuiKeys = kind;
  root.addEventListener("keydown", (e) => {
    const keys =
      kind === "tree"
        ? [
            "ArrowDown",
            "ArrowUp",
            "ArrowLeft",
            "ArrowRight",
            "Home",
            "End",
            " ",
          ]
        : ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (keys.includes(e.key)) e.preventDefault();
  });
}

const outsideWatchers = new WeakMap();
export function watchOutside(root, receiver) {
  if (outsideWatchers.has(root)) return;
  const onOutside = (event) => {
    if (!root.contains(event.target))
      receiver.invokeMethodAsync("CloseFromOutside").catch(() => {});
  };
  document.addEventListener("pointerdown", onOutside, true);
  outsideWatchers.set(root, onOutside);
}
export function unwatchOutside(root) {
  const handler = outsideWatchers.get(root);
  if (!handler) return;
  document.removeEventListener("pointerdown", handler, true);
  outsideWatchers.delete(root);
}
export function downloadCsv(csv, fileName) {
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName + ".csv";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function positionTooltip(anchor, preferred) {
  const tooltip = anchor.querySelector('[role="tooltip"]');
  if (!tooltip) return;
  const { top, right, bottom, left } = anchor.getBoundingClientRect();
  const opposite = {
    top: "bottom",
    bottom: "top",
    left: "right",
    right: "left",
  };
  const space = {
    top,
    right: innerWidth - right,
    bottom: innerHeight - bottom,
    left,
  };
  const required =
    (preferred === "top" || preferred === "bottom"
      ? tooltip.offsetHeight
      : tooltip.offsetWidth) + 6;
  anchor.dataset.location =
    space[preferred] < required && space[opposite[preferred]] > space[preferred]
      ? opposite[preferred]
      : preferred;
}

const datePickers = new WeakMap();
export function watchDatePicker(root, receiver) {
  const panel = root.querySelector(".fui-date-panel");
  const anchor = root.querySelector(".fui-date-field");
  if (!panel || !anchor) return;
  if (datePickers.get(root)?.panel === panel) {
    datePickers.get(root).position();
    return;
  }
  unwatchDatePicker(root);
  panel.showPopover?.();
  const position = () => {
    const {
      left,
      top,
      bottom,
      width: anchorWidth,
    } = anchor.getBoundingClientRect();
    const width = Math.min(anchorWidth, innerWidth - 16);
    panel.style.width = width + "px";
    const above = Math.max(0, top - 12);
    const below = Math.max(0, innerHeight - bottom - 12);
    const up = panel.scrollHeight > below && above > below;
    const height = Math.min(panel.scrollHeight, up ? above : below);
    panel.style.left =
      Math.max(8, Math.min(left, innerWidth - width - 8)) + "px";
    panel.style.top = (up ? top - height - 4 : bottom + 4) + "px";
    panel.style.maxHeight = height + "px";
  };
  const observer = new ResizeObserver(position);
  observer.observe(anchor);
  window.addEventListener("resize", position);
  window.addEventListener("scroll", position, true);
  datePickers.set(root, { panel, position, observer });
  watchOutside(root, receiver);
  position();
}

export function unwatchDatePicker(root) {
  const state = datePickers.get(root);
  if (!state) return;
  unwatchOutside(root);
  state.observer.disconnect();
  window.removeEventListener("resize", state.position);
  window.removeEventListener("scroll", state.position, true);
  if (
    typeof state.panel.hidePopover === "function" &&
    state.panel.matches(":popover-open")
  )
    state.panel.hidePopover();
  datePickers.delete(root);
}
