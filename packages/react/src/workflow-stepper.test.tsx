// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { WorkflowStepper, type FlowStage } from "./index";

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

it("keeps stage clicks separate from selection and marks the selected action when reopened", async () => {
  const rootElement = document.createElement("div");
  document.body.append(rootElement);
  const root = createRoot(rootElement);
  const onStageClick = vi.fn();
  const onActionChange = vi.fn();
  const stages: FlowStage[] = [
    { Id: "oil", Label: "Oil checked", IsCompleted: true },
    {
      Id: "repair",
      Label: "Repair",
      IsCurrent: true,
      Actions: [
        { Label: "Start repair" },
        { Label: "Send for inspection" },
        { Label: "Cancel", IsReadonly: true },
      ],
    },
  ];

  try {
    await act(async () =>
      root.render(
        <WorkflowStepper
          stages={stages}
          onStageClick={onStageClick}
          onActionChange={onActionChange}
        />,
      ),
    );
    const click = async (selector: string) =>
      act(async () =>
        rootElement.querySelector<HTMLButtonElement>(selector)!.click(),
      );
    await click(".fui-workflow-main");
    expect(onStageClick).toHaveBeenCalledWith(stages[0]);

    await click(".fui-workflow-chevron");
    expect(onStageClick).toHaveBeenCalledTimes(1);
    await click(".fui-workflow-option:disabled");
    expect(onActionChange).not.toHaveBeenCalled();
    await click(".fui-workflow-option:nth-child(2)");
    expect(onActionChange).toHaveBeenCalledWith(
      stages[1],
      stages[1].Actions?.[1],
    );
    expect(
      rootElement.querySelector('[aria-current="step"] .fui-workflow-label')
        ?.textContent,
    ).toBe("Send for inspection");

    await click(".fui-workflow-chevron");
    expect(
      rootElement.querySelector('[aria-pressed="true"]')?.textContent,
    ).toContain("Send for inspection");
    expect(
      rootElement.querySelector('[aria-pressed="true"] .fui-workflow-check'),
    ).toBeTruthy();
  } finally {
    await act(async () => root.unmount());
    rootElement.remove();
  }
});

it("keeps workflow forms open on outside clicks and calls the matching callbacks", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const action = { Label: "Send to support", TargetStageId: "support" };
  const stages: FlowStage[] = [
    { Id: "new", Label: "New", IsCurrent: true, Actions: [action] },
    {
      Id: "assigned",
      Label: "Assigned",
      IsCurrent: true,
      Reassignment: { ToActorId: "me", ToActorLabel: "Current user" },
    },
  ];
  const onPassOn = vi.fn(async () => {});
  const onPassOnCancel = vi.fn();
  const onReassign = vi.fn(async () => {});
  const onReassignCancel = vi.fn();
  const click = async (selector: string) => {
    const button = host.querySelector<HTMLButtonElement>(selector);
    expect(button).not.toBeNull();
    await act(async () => button!.click());
  };
  const outside = async () => {
    await act(async () => {
      document.body.dispatchEvent(
        new MouseEvent("mousedown", { bubbles: true }),
      );
    });
    expect(host.querySelector(".fui-workflow-form")).not.toBeNull();
  };

  try {
    await act(async () => {
      root.render(
        <WorkflowStepper
          stages={stages}
          onPassOn={onPassOn}
          onPassOnCancel={onPassOnCancel}
          onReassign={onReassign}
          onReassignCancel={onReassignCancel}
        />,
      );
    });
    expect(host.querySelector(".fui-workflow-chevron")).toBeNull();
    await click(".fui-workflow-primary-action");
    await outside();
    await click('.fui-workflow-form-actions button[type="button"]');
    expect(onPassOnCancel).toHaveBeenCalledWith(stages[0], action);

    expect(host.querySelector(".fui-workflow-chevron")).toBeNull();
    await click(".fui-workflow-primary-action");
    const textarea = host.querySelector("textarea")!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )!.set!.call(textarea, "Please review.");
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click('.fui-workflow-form-actions button[type="submit"]');
    expect(onPassOn).toHaveBeenCalledWith({
      stage: stages[0],
      action,
      recipient: undefined,
      comment: "Please review.",
    });

    const reassignTrigger = host.querySelector(".fui-workflow-person-popover");
    expect(reassignTrigger?.previousElementSibling?.className).toBe(
      "fui-workflow-main",
    );
    await click(".fui-workflow-reassign");
    expect(host.querySelector(".fui-workflow-form h3")?.textContent).toBe(
      "Reassign Task",
    );
    const labels = host.querySelectorAll(".fui-workflow-form-stage");
    expect(labels).toHaveLength(1);
    expect(labels[0].textContent).toBe("Assigned");
    await outside();
    await click('.fui-workflow-form-actions button[type="button"]');
    expect(onReassignCancel).toHaveBeenCalledWith(stages[1]);
    expect(onReassign).not.toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});

it("shows full visited and active labels only when their rendered text is clipped", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const clientWidth = vi
    .spyOn(HTMLElement.prototype, "clientWidth", "get")
    .mockReturnValue(80);
  const scrollWidth = vi
    .spyOn(HTMLElement.prototype, "scrollWidth", "get")
    .mockImplementation(function (this: HTMLElement) {
      return (this.textContent?.length ?? 0) > 18 ? 160 : 80;
    });
  const onPassOn = vi.fn();
  try {
    await act(async () =>
      root.render(
        <WorkflowStepper
          onPassOn={onPassOn}
          stages={[
            {
              Id: "first",
              Label: "Created",
              IsCompleted: true,
              Activity: [{ Actor: "A", Action: "Submit" }],
            },
            {
              Id: "second",
              Label: "Reviewed",
              IsCompleted: true,
              Activity: [
                {
                  Actor: "A very long reviewer name",
                  Action: "Approve the verbose request",
                  Time: "2026-12-20T11:49:32.528Z",
                },
              ],
            },
            {
              Id: "current",
              Label: "Release",
              IsCurrent: true,
              Actions: [
                { Label: "Send for payment approval" },
                { Label: "Request credit" },
              ],
            },
          ]}
        />,
      ),
    );
    expect(host.querySelectorAll(".fui-workflow-main .fa-check")).toHaveLength(
      2,
    );
    expect(
      host.querySelector('[aria-current="step"] .fui-workflow-main .fa-check'),
    ).toBeNull();
    expect(
      host.querySelector(".fui-workflow-visited-badge .fa-check"),
    ).toBeNull();
    expect(host.querySelector("time")?.textContent).toBe("20 Dec · 11:49 AM");
    const actor = host.querySelector<HTMLElement>(
      ".fui-workflow-visited-meta time",
    )?.previousElementSibling as HTMLElement;
    await act(async () => actor.focus());
    expect(host.querySelector("[role=tooltip]")?.textContent).toBe(
      "A very long reviewer name",
    );
    await act(async () => actor.blur());
    const [short, long] = host.querySelectorAll<HTMLElement>(
      ".fui-workflow-visited-action",
    );
    await act(async () => short.dispatchEvent(new MouseEvent("mouseenter")));
    expect(host.querySelector("[role=tooltip]")).toBeNull();
    await act(async () => long.focus());
    expect(host.querySelector("[role=tooltip]")?.textContent).toBe(
      "Approve the verbose request",
    );
    const primary = host.querySelector<HTMLButtonElement>(
      ".fui-workflow-primary-action",
    )!;
    await act(async () => primary.focus());
    expect(host.querySelector("[role=tooltip]")?.textContent).toBe(
      "Send for payment approval",
    );
    await act(async () =>
      host.querySelector<HTMLButtonElement>(".fui-workflow-chevron")!.click(),
    );
    await act(async () =>
      host
        .querySelectorAll<HTMLButtonElement>(".fui-workflow-option")[1]
        .click(),
    );
    expect(primary.textContent).toBe("Request credit");
    expect(host.querySelector(".fui-workflow-form h3")?.textContent).toBe(
      "Pass On Task",
    );
    const labels = host.querySelectorAll(".fui-workflow-form-stage");
    expect(labels).toHaveLength(1);
    expect(labels[0].textContent).toBe("Release → Request credit");
    expect(onPassOn).not.toHaveBeenCalled();
  } finally {
    await act(async () => root.unmount());
    host.remove();
    clientWidth.mockRestore();
    scrollWidth.mockRestore();
  }
});

it("fits centered labels between markers and reserves the leading label space", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");
  bounds.mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains("fui-workflow-main")) {
      const first = this.closest("li") === host.querySelector("li");
      return new DOMRect(first ? 0 : 72, 0, 32, 32);
    }
    return new DOMRect(0, 0, 64, 20);
  });
  try {
    await act(async () =>
      root.render(
        <WorkflowStepper
          actionLayout="connected"
          labelPosition="above"
          stages={[
            { Id: "created", Label: "Request created", IsCompleted: true },
            {
              Id: "review",
              Label: "Awaiting support response",
              IsCurrent: true,
            },
          ]}
        />,
      ),
    );
    const list = host.querySelector<HTMLElement>(".fui-workflow")!;
    const labels = [
      ...list.querySelectorAll<HTMLElement>(".fui-workflow-label"),
    ];
    expect(list.dataset.stageLabelAlign).toBe("center");
    expect(list.style.getPropertyValue("--fui-workflow-label-start")).toBe(
      "16px",
    );
    expect(
      labels.map((label) =>
        label.style.getPropertyValue("--fui-workflow-label-space"),
      ),
    ).toEqual(["64px", "64px"]);
  } finally {
    await act(async () => root.unmount());
    bounds.mockRestore();
    host.remove();
  }
});

it("opens history from the past action badge and dispatches the matching activity", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const first = {
    Actor: "Alex",
    Action: "Review",
    Time: "2026-12-20T11:30:00Z",
  };
  const second = {
    Actor: "Taylor",
    Action: "Review",
    Time: "2026-12-20T11:49:00Z",
  };
  const stages: FlowStage[] = [
    {
      Id: "first",
      Label: "Initial review",
      IsCompleted: true,
      Activity: [first],
    },
    {
      Id: "second",
      Label: "Final review",
      IsCompleted: true,
      Activity: [second],
    },
  ];
  const viewComment = vi.fn();
  const viewSavedForm = vi.fn();

  try {
    await act(async () =>
      root.render(
        <WorkflowStepper
          stages={stages}
          actionLayout="connected"
          getHistoryActions={(stage, activity) => ({
            onViewComment: () => viewComment(stage, activity),
            onViewSavedForm: activity === second ? viewSavedForm : undefined,
          })}
        />,
      ),
    );
    const [firstBadge, secondBadge] = host.querySelectorAll<HTMLButtonElement>(
      ".fui-workflow-history-trigger",
    );
    await act(async () => firstBadge.click());
    expect(host.querySelector(".fui-popover-content")?.textContent).toBe(
      "View comment",
    );
    await act(async () =>
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })),
    );
    expect(firstBadge.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(firstBadge);
    await act(async () => secondBadge.click());
    const [comment, savedForm] = host.querySelectorAll<HTMLButtonElement>(
      ".fui-popover-content button",
    );
    await act(async () => comment.click());
    expect(viewComment).toHaveBeenCalledWith(stages[1], second);
    expect(secondBadge.getAttribute("aria-expanded")).toBe("false");
    await act(async () => secondBadge.click());
    await act(async () =>
      [
        ...host.querySelectorAll<HTMLButtonElement>(
          ".fui-popover-content button",
        ),
      ]
        .find((button) => button.textContent === savedForm.textContent)!
        .click(),
    );
    expect(viewSavedForm).toHaveBeenCalledOnce();
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
