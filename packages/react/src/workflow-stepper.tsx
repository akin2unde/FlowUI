import { workflowConnectionOffsets } from "@akin2unde/flowui-core";
import type {
  FlowAction,
  FlowHistoryActions,
  FlowReassignmentRequest,
  FlowStage,
  FlowStageActivity,
  WorkflowStepperProps as CoreProps,
} from "@akin2unde/flowui-core";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useDismissableLayer, useFlowProps } from "./helpers";
import { Icon } from "./primitives";
import { Popover } from "./advanced";
import { Button } from "./actions";
import { TextArea } from "./forms";
import { Dropdown } from "./navigation";
import type { DropdownModel } from "@akin2unde/flowui-core";

type WorkflowPopoverColor = Pick<CSSProperties, "backgroundColor" | "color">;

export interface WorkflowPopoverTheme {
  stageLabel?: WorkflowPopoverColor;
  /** @deprecated Use stageLabel to style the single context label. */
  actionLabel?: WorkflowPopoverColor;
  dropdown?: WorkflowPopoverColor & Pick<CSSProperties, "borderColor">;
  comment?: WorkflowPopoverColor;
  primaryButton?: WorkflowPopoverColor;
  cancelButton?: WorkflowPopoverColor;
}

export interface WorkflowPassOnRequest {
  stage: FlowStage;
  action: FlowAction;
  recipient?: DropdownModel["value"];
  comment: string;
}

export type WorkflowHistoryActions = FlowHistoryActions;

export interface WorkflowStepperProps extends CoreProps {
  getHistoryActions?: (
    stage: FlowStage,
    activity: FlowStageActivity,
  ) => WorkflowHistoryActions | undefined;
  actionButtonStyle?: WorkflowPopoverColor &
    Pick<CSSProperties, "fontSize" | "fontWeight">;
  visitedActionStyle?: WorkflowPopoverColor &
    Pick<CSSProperties, "fontSize" | "fontWeight">;
  stageLabelMaxWidth?: number | string;
  stageLabelAlign?: "start" | "center";
  actionLabelMaxWidth?: number | string;
  activityTimeZone?: string;
  actionLayout?: "connected" | "classic";
  onReassign?: (request: FlowReassignmentRequest) => void | Promise<void>;
  onPassOn?: (request: WorkflowPassOnRequest) => void | Promise<void>;
  loadPassOnAssignees?: (
    stage: FlowStage,
    action: FlowAction,
  ) => DropdownModel[] | Promise<DropdownModel[]>;
  onPassOnCancel?: (stage: FlowStage, action: FlowAction) => void;
  onReassignCancel?: (stage: FlowStage) => void;
  workflowPopoverStyles?: WorkflowPopoverTheme & {
    passOn?: WorkflowPopoverTheme;
    reassign?: WorkflowPopoverTheme;
  };
  onStageClick?: (stage: FlowStage) => void;
  onActionChange?: (stage: FlowStage, action: FlowAction) => void;
}

export const WorkflowStepper = ({
  stages,
  showStageInfo = true,
  direction = "horizontal",
  labelPosition = "below",
  lineColor,
  stageTextStyle,
  completedStyle,
  currentStyle,
  disabledStyle,
  actionMenuStyle,
  actionItemStyle,
  checkmarkStyle,
  chevronStyle,
  actionButtonStyle,
  visitedActionStyle,
  actionLabelMaxWidth,
  stageLabelMaxWidth,
  stageLabelAlign = "center",
  activityTimeZone = "UTC",
  actionLayout,
  onReassign,
  onPassOn,
  loadPassOnAssignees,
  onPassOnCancel,
  onReassignCancel,
  workflowPopoverStyles,
  onStageClick,
  onActionChange,
  getHistoryActions,
  ...props
}: WorkflowStepperProps) => {
  const connected =
    direction === "horizontal" &&
    (actionLayout ?? (onPassOn ? "connected" : "classic")) === "connected";
  const stageLabelLimit = stageLabelMaxWidth ?? actionLabelMaxWidth ?? "12rem";
  const centerStageLabels = connected && stageLabelAlign === "center";
  const labelSpace = centerStageLabels
    ? "var(--fui-workflow-label-space, 3.25rem)"
    : "calc(100% - 0.5rem)";
  const connectedStageLabelWidth = `min(${typeof stageLabelLimit === "number" ? `${stageLabelLimit}px` : stageLabelLimit}, ${labelSpace})`;
  const root = useRef<HTMLOListElement>(null);
  const menuId = useId();
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    right: number;
  }>();
  const [openId, setOpenId] = useState<string>();
  const [historyId, setHistoryId] = useState<string>();
  const [reassignId, setReassignId] = useState<string>();
  const [passOn, setPassOn] = useState<{
    stageId: string;
    action: FlowAction;
  }>();
  const editing = reassignId !== undefined || passOn !== undefined;
  const personTrigger = useRef<HTMLButtonElement>(null);
  const closeReassign = () => {
    setReassignId(undefined);
    personTrigger.current?.focus();
  };
  const closePassOn = () => {
    setPassOn(undefined);
    trigger.current?.focus();
  };

  const [selections, setSelections] = useState<Record<string, FlowAction>>({});
  const [hovered, setHovered] = useState<number>();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (openId !== undefined)
      (
        popup.current?.querySelector<HTMLButtonElement>(
          "button[aria-pressed=true]:not(:disabled)",
        ) ??
        popup.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")
      )?.focus();
  }, [openId]);
  useEffect(() => {
    const list = root.current;
    if (!list || !centerStageLabels) return;
    const markers = [
      ...list.querySelectorAll<HTMLElement>(
        ":scope > li > .fui-workflow-box > .fui-workflow-main",
      ),
    ];
    const labels = markers.map((marker) =>
      marker.querySelector<HTMLElement>(".fui-workflow-label"),
    );
    let active = true;
    const fit = () => {
      if (!active || !markers.length) return;
      const bounds = markers.map((marker) => marker.getBoundingClientRect());
      if (!bounds[0].width) return;
      const centers = bounds.map(({ left, width }) => left + width / 2);
      for (const [index, label] of labels.entries()) {
        const before = index
          ? Math.abs(centers[index] - centers[index - 1])
          : Infinity;
        const after =
          index < centers.length - 1
            ? Math.abs(centers[index + 1] - centers[index])
            : Infinity;
        const nearest = Math.min(before, after);
        label?.style.setProperty(
          "--fui-workflow-label-space",
          Number.isFinite(nearest) ? `${Math.max(0, nearest - 8)}px` : "100vw",
        );
      }
      const first = labels[0]?.getBoundingClientRect().width ?? 0;
      const last = labels.at(-1)?.getBoundingClientRect().width ?? 0;
      const start = Math.max(0, Math.ceil((first - bounds[0].width) / 2));
      const finalBoxWidth =
        markers.at(-1)?.parentElement?.getBoundingClientRect().width ?? 0;
      const end = Math.max(
        0,
        Math.ceil((last + (bounds.at(-1)?.width ?? 0)) / 2 - finalBoxWidth),
      );
      list.style.setProperty("--fui-workflow-label-start", `${start}px`);
      list.style.setProperty("--fui-workflow-label-end", `${end}px`);
    };
    fit();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(fit);
    markers.forEach((marker) => {
      if (marker.parentElement) observer?.observe(marker.parentElement);
    });
    labels.forEach((label) => {
      if (label) observer?.observe(label);
    });
    window.addEventListener("resize", fit);
    void document.fonts?.ready.then(fit);
    return () => {
      active = false;
      observer?.disconnect();
      window.removeEventListener("resize", fit);
      list.style.removeProperty("--fui-workflow-label-start");
      list.style.removeProperty("--fui-workflow-label-end");
      labels.forEach((label) =>
        label?.style.removeProperty("--fui-workflow-label-space"),
      );
    };
  }, [centerStageLabels, stages, connectedStageLabelWidth]);

  const { className, style, hidden, ...listProps } = useFlowProps(
    "fui-workflow-scroll",
    props,
  );
  useDismissableLayer(root, openId !== undefined, () => setOpenId(undefined));

  return (
    <div
      className={className}
      style={style}
      hidden={hidden}
      data-direction={direction}
      onScroll={() => setOpenId(undefined)}
    >
      <ol
        {...listProps}
        className="fui-workflow"
        ref={root}
        data-direction={direction}
        data-label-position={labelPosition}
        data-stage-label-align={centerStageLabels ? "center" : undefined}
        data-action-layout={connected ? "connected" : undefined}
        style={
          connected
            ? ({ "--fui-workflow-connector": lineColor } as CSSProperties)
            : undefined
        }
        onKeyDown={(event) => {
          if (event.key === "Escape" && openId !== undefined) {
            setOpenId(undefined);
            trigger.current?.focus();
          }
        }}
      >
        {stages.map((stage, index) => {
          const actions = stage.Actions ?? [];
          const selection = connected
            ? (selections[stage.Id] ?? stage.SelectedAction)
            : (stage.SelectedAction ?? selections[stage.Id]);
          const selected =
            actions.find(
              (item) => item === selection || item.Label === selection?.Label,
            ) ??
            (connected
              ? (actions.find((item) => !item.IsReadonly) ?? actions[0])
              : undefined);
          const visitedActivity =
            connected && stage.IsCompleted && !stage.IsCurrent
              ? stage.Activity?.filter((entry) => entry.Action).at(-1)
              : undefined;
          const visitedAction = visitedActivity?.Action;
          const historyActions = visitedActivity
            ? getHistoryActions?.(stage, visitedActivity)
            : undefined;
          const visitedTime =
            showStageInfo && visitedActivity?.Time
              ? formatWorkflowTime(visitedActivity.Time, activityTimeZone)
              : undefined;
          const showAction =
            connected && stage.IsCurrent && selected !== undefined;
          const canPick =
            stage.IsCurrent &&
            !stage.IsDisabled &&
            !stage.Reassignment &&
            actions.length > 0;
          const open = canPick && openId === stage.Id;
          const chevron = (
            <button
              type="button"
              className="fui-workflow-chevron"
              aria-label={`Actions for ${stage.Label}`}
              aria-expanded={open}
              aria-controls={open ? menuId : undefined}
              onClick={(event) => {
                if (editing) return;
                trigger.current = event.currentTarget;
                const box = event.currentTarget.getBoundingClientRect();
                setMenuPosition({
                  top: box.bottom + 4,
                  right: Math.max(
                    8,
                    window.innerWidth - Math.max(box.right, 208),
                  ),
                });
                setHovered(undefined);
                setOpenId(open ? undefined : stage.Id);
              }}
            >
              <Icon
                icon="fa-solid fa-chevron-down"
                style={{
                  color: chevronStyle?.color,
                  fontSize: chevronStyle?.size,
                }}
              />
            </button>
          );
          const stateStyle = stage.IsCurrent
            ? currentStyle
            : stage.IsCompleted
              ? completedStyle
              : undefined;
          const appearance = {
            ...stateStyle,
            ...(stage.IsDisabled ? disabledStyle : undefined),
          };
          const textStyle = {
            ...stageTextStyle,
            ...stateStyle?.textStyle,
            ...(stage.IsDisabled ? disabledStyle?.textStyle : undefined),
            ...stage.TextStyle,
          };
          const label =
            stage.IsCurrent && !connected
              ? (selected?.Label ?? stage.Label)
              : stage.Label;
          const isVisited = stage.IsCompleted && !stage.IsCurrent;
          const icon = connected
            ? isVisited
              ? "fa-solid fa-check"
              : undefined
            : (appearance.icon ??
              (isVisited ? "fa-solid fa-check" : undefined));
          const contents = (
            <>
              {icon && (
                <Icon
                  icon={icon}
                  style={{
                    color: appearance.iconStyle?.color,
                    fontSize: appearance.iconStyle?.size,
                  }}
                />
              )}
              {connected ? (
                <WorkflowLabel
                  label={label}
                  maxWidth={connectedStageLabelWidth}
                  className="fui-workflow-label"
                  style={textStyle}
                  parentFocusable={Boolean(
                    onStageClick && !stage.IsDisabled && !stage.Reassignment,
                  )}
                />
              ) : (
                <span className="fui-workflow-label" style={textStyle}>
                  {label}
                </span>
              )}
            </>
          );

          const reassignmentControl =
            stage.IsCurrent && stage.Reassignment && onReassign ? (
              <Popover
                className="fui-workflow-person-popover"
                open={reassignId === stage.Id}
                viewportWidth={400}
                closeOnOutsideClick={false}
                closeOnEscape={false}
                trigger={
                  <button
                    type="button"
                    className="fui-workflow-reassign"
                    aria-label={`Reassign ${stage.Label} to me`}
                    aria-haspopup="dialog"
                    onClick={(event) => {
                      if (editing) return;
                      personTrigger.current = event.currentTarget;
                      setOpenId(undefined);
                      setReassignId(stage.Id);
                    }}
                  >
                    <Icon icon="fa-solid fa-user" />
                  </button>
                }
              >
                <WorkflowPopoverForm
                  stage={stage}
                  title="Reassign Task"
                  assignee={stage.Reassignment.ToActorLabel}
                  theme={workflowPopoverStyles}
                  override={workflowPopoverStyles?.reassign}
                  onCancel={() => {
                    closeReassign();
                    onReassignCancel?.(stage);
                  }}
                  onSubmit={async (comment) => {
                    if (!stage.Reassignment) return;
                    await onReassign({
                      ...stage.Reassignment,
                      StageId: stage.Id,
                      Comment: comment,
                    });
                    closeReassign();
                  }}
                />
              </Popover>
            ) : null;

          return (
            <li
              key={stage.Id}
              className="fui-workflow-stage"
              data-current={stage.IsCurrent}
              data-completed={stage.IsCompleted}
              data-disabled={stage.IsDisabled}
              aria-current={stage.IsCurrent ? "step" : undefined}
            >
              {!connected &&
                workflowConnectionOffsets(stages, index).map((offset) => (
                  <span
                    key={offset}
                    className="fui-workflow-line"
                    style={{
                      backgroundColor: lineColor,
                      ...(direction === "horizontal"
                        ? {
                            width: `${Math.abs(offset) * 100}%`,
                            left: `${50 + Math.min(offset, 0) * 100}%`,
                          }
                        : {
                            height: `${Math.abs(offset) * 100}%`,
                            transform:
                              offset < 0 ? "translateY(-100%)" : undefined,
                          }),
                    }}
                    aria-hidden="true"
                  />
                ))}
              <div
                className="fui-workflow-box"
                style={
                  stage.IsCurrent && !connected
                    ? { backgroundColor: appearance.backgroundColor }
                    : ({
                        "--fui-workflow-marker-bg": appearance.backgroundColor,
                      } as CSSProperties)
                }
              >
                {!connected && reassignmentControl}
                {onStageClick && !stage.IsDisabled && !stage.Reassignment ? (
                  <button
                    className="fui-workflow-main"
                    type="button"
                    onClick={() => {
                      if (editing) return;
                      setOpenId(undefined);
                      onStageClick(stage);
                    }}
                  >
                    {contents}
                  </button>
                ) : (
                  <span className="fui-workflow-main">{contents}</span>
                )}
                {visitedAction && (
                  <>
                    <span className="fui-workflow-join" aria-hidden="true" />
                    <div className="fui-workflow-visited">
                      <WorkflowVisitedBadge
                        label={visitedAction}
                        maxWidth={actionLabelMaxWidth}
                        style={visitedActionStyle}
                        actions={historyActions}
                        open={
                          historyId === stage.Id &&
                          !editing &&
                          openId === undefined
                        }
                        onOpenChange={(next) =>
                          setHistoryId((current) =>
                            next
                              ? stage.Id
                              : current === stage.Id
                                ? undefined
                                : current,
                          )
                        }
                      />
                      {showStageInfo && visitedActivity && (
                        <div className="fui-workflow-visited-meta">
                          <WorkflowLabel
                            label={visitedActivity.Actor}
                            maxWidth="100%"
                          />
                          {visitedTime && (
                            <time
                              dateTime={visitedActivity.Time}
                              title={visitedTime}
                            >
                              {visitedTime}
                            </time>
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
                {showAction && (
                  <span className="fui-workflow-join" aria-hidden="true" />
                )}
                {(showAction || (!connected && canPick)) && (
                  <div
                    className={
                      connected
                        ? "fui-workflow-action-group"
                        : "fui-workflow-classic-action"
                    }
                    style={connected ? actionButtonStyle : undefined}
                  >
                    <Popover
                      className="fui-workflow-action-popover"
                      open={passOn?.stageId === stage.Id}
                      viewportWidth={400}
                      closeOnOutsideClick={false}
                      closeOnEscape={false}
                      trigger={
                        connected && selected ? (
                          <button
                            type="button"
                            className="fui-workflow-primary-action"
                            disabled={!canPick || selected.IsReadonly}
                            aria-haspopup={onPassOn ? "dialog" : undefined}
                            onClick={(event) => {
                              if (editing) return;
                              setOpenId(undefined);
                              trigger.current = event.currentTarget;
                              if (onPassOn)
                                setPassOn({
                                  stageId: stage.Id,
                                  action: selected,
                                });
                              else onActionChange?.(stage, selected);
                            }}
                          >
                            <WorkflowLabel
                              label={selected.Label}
                              maxWidth={actionLabelMaxWidth}
                              parentFocusable={canPick && !selected.IsReadonly}
                            />
                          </button>
                        ) : (
                          chevron
                        )
                      }
                    >
                      {passOn?.stageId === stage.Id && onPassOn && (
                        <WorkflowPopoverForm
                          stage={stage}
                          title="Pass On Task"
                          action={passOn.action}
                          loadAssignees={loadPassOnAssignees}
                          theme={workflowPopoverStyles}
                          override={workflowPopoverStyles?.passOn}
                          onCancel={() => {
                            closePassOn();
                            onPassOnCancel?.(stage, passOn.action);
                          }}
                          onSubmit={async (comment, recipient) => {
                            await onPassOn({
                              stage,
                              action: passOn.action,
                              recipient,
                              comment,
                            });
                            closePassOn();
                          }}
                        />
                      )}
                    </Popover>
                    {connected && canPick && actions.length > 1 && chevron}
                    {connected && reassignmentControl}
                  </div>
                )}
                {connected && !showAction && reassignmentControl}
                {connected && index < stages.length - 1 && (
                  <span className="fui-workflow-join" aria-hidden="true" />
                )}
                {open && (
                  <div
                    ref={popup}
                    className="fui-workflow-menu"
                    id={menuId}
                    role="group"
                    aria-label={`Actions for ${stage.Label}`}
                    style={{
                      ...actionMenuStyle,
                      ...menuPosition,
                      position: "fixed",
                      minWidth: "12rem",
                    }}
                  >
                    {actions.map((action, actionIndex) => {
                      const active = action === selected;
                      const row = action.IsReadonly
                        ? actionItemStyle?.readonly
                        : hovered === actionIndex
                          ? actionItemStyle?.hover
                          : undefined;
                      const selectedStyle = active
                        ? actionItemStyle?.selected
                        : undefined;
                      const iconStyle = {
                        ...actionItemStyle?.iconStyle,
                        ...selectedStyle?.iconStyle,
                        ...row?.iconStyle,
                        ...action.IconStyle,
                      };
                      return (
                        <button
                          key={actionIndex}
                          type="button"
                          disabled={action.IsReadonly}
                          aria-pressed={active}
                          className="fui-workflow-option"
                          style={{
                            backgroundColor:
                              row?.backgroundColor ??
                              selectedStyle?.backgroundColor ??
                              actionItemStyle?.backgroundColor,
                            ...actionItemStyle?.textStyle,
                            ...selectedStyle?.textStyle,
                            ...row?.textStyle,
                            ...action.TextStyle,
                          }}
                          onMouseEnter={() => setHovered(actionIndex)}
                          onMouseLeave={() => setHovered(undefined)}
                          onClick={() => {
                            if (connected || stage.SelectedAction === undefined)
                              setSelections((current) => ({
                                ...current,
                                [stage.Id]: action,
                              }));
                            setOpenId(undefined);
                            if (onPassOn) {
                              setPassOn({ stageId: stage.Id, action });
                            } else {
                              trigger.current?.focus();
                              if (!connected) onActionChange?.(stage, action);
                            }
                          }}
                        >
                          {(action.Icon || action.IsReadonly) && (
                            <Icon
                              icon={action.Icon ?? "fa-solid fa-lock"}
                              style={{
                                color: iconStyle.color,
                                fontSize: iconStyle.size,
                              }}
                            />
                          )}
                          <span>{action.Label}</span>
                          {active && (
                            <Icon
                              icon="fa-solid fa-check"
                              className="fui-workflow-check"
                              style={{
                                color: checkmarkStyle?.color,
                                fontSize: checkmarkStyle?.size,
                              }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {showStageInfo &&
                ((stage.IsCurrent && stage.Assignee) ||
                  (!connected && !!stage.Activity?.length)) && (
                  <div className="fui-workflow-info">
                    {stage.IsCurrent && stage.Assignee && (
                      <div>Assigned to {stage.Assignee}</div>
                    )}
                    {!connected &&
                      stage.Activity?.map((entry, i) => (
                        <div key={i}>
                          {entry.Action ?? "Acted"} by {entry.Actor}{" "}
                          {entry.Time}
                        </div>
                      ))}
                  </div>
                )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

function formatWorkflowTime(value: string, timeZone: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return undefined;
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("day")} ${part("month")} · ${part("hour")}:${part("minute")} ${part("dayPeriod").toUpperCase()}`;
}

function WorkflowVisitedBadge({
  label,
  maxWidth,
  style,
  actions,
  open,
  onOpenChange,
}: {
  label: string;
  maxWidth?: number | string;
  style?: CSSProperties;
  actions?: WorkflowHistoryActions;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const choices = [
    { label: "View comment", run: actions?.onViewComment },
    { label: "View saved form", run: actions?.onViewSavedForm },
  ].filter(({ run }) => run !== undefined);
  const badgeLabel = (
    <WorkflowLabel
      label={label}
      maxWidth={maxWidth}
      className="fui-workflow-visited-action"
      parentFocusable={choices.length > 0}
    />
  );

  if (!choices.length) {
    return (
      <span className="fui-workflow-visited-badge" style={style}>
        {badgeLabel}
      </span>
    );
  }

  return (
    <Popover
      viewportWidth={208}
      open={open}
      onOpenChange={onOpenChange}
      trigger={
        <button
          ref={trigger}
          className="fui-workflow-visited-badge fui-workflow-history-trigger"
          style={style}
          type="button"
        >
          {badgeLabel}
        </button>
      }
    >
      <div role="group" aria-label={`History for ${label}`}>
        {choices.map(({ label, run }, index) => (
          <button
            key={label}
            type="button"
            className="fui-workflow-option"
            data-fui-popover-focus={index === 0 ? "" : undefined}
            onClick={() => {
              onOpenChange(false);
              trigger.current?.focus();
              run?.();
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </Popover>
  );
}

function WorkflowLabel({
  label,
  maxWidth = "14rem",
  className,
  style,
  parentFocusable = false,
}: {
  label: string;
  maxWidth?: number | string;
  className?: string;
  style?: CSSProperties;
  parentFocusable?: boolean;
}) {
  const text = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const [truncated, setTruncated] = useState(false);
  const [visible, setVisible] = useState(false);
  const id = useId();

  useEffect(() => {
    const element = text.current;
    if (!element) return;
    const measure = () =>
      setTruncated(element.scrollWidth > element.clientWidth);
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    observer?.observe(element);
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [label, maxWidth]);

  useEffect(() => {
    const element = text.current;
    const anchor = parentFocusable ? element?.closest("button") : element;
    if (!anchor || !truncated) return;
    const show = () => setVisible(true);
    const hide = () => setVisible(false);
    anchor.addEventListener("mouseenter", show);
    anchor.addEventListener("mouseleave", hide);
    anchor.addEventListener("focus", show);
    anchor.addEventListener("blur", hide);
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    anchor.addEventListener("keydown", dismiss);
    return () => {
      anchor.removeEventListener("mouseenter", show);
      anchor.removeEventListener("mouseleave", hide);
      anchor.removeEventListener("focus", show);
      anchor.removeEventListener("blur", hide);
      anchor.removeEventListener("keydown", dismiss);
      hide();
    };
  }, [truncated, parentFocusable]);

  useEffect(() => {
    if (!visible || !truncated || !tip.current || !text.current) return;
    const panel = tip.current;
    const anchor = text.current;
    panel.showPopover?.();
    const place = () => {
      const bounds = anchor.getBoundingClientRect();
      const { width, height } = panel.getBoundingClientRect();
      panel.style.left = `${Math.max(8, Math.min(bounds.left + (bounds.width - width) / 2, window.innerWidth - width - 8))}px`;
      panel.style.top = `${bounds.top >= height + 8 ? bounds.top - height - 6 : bounds.bottom + 6}px`;
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      if (panel.hidePopover && panel.matches(":popover-open"))
        panel.hidePopover();
    };
  }, [visible, truncated, label]);

  return (
    <>
      <span
        ref={text}
        className={`fui-workflow-single-line ${className ?? ""}`}
        style={{ ...style, maxWidth }}
        tabIndex={truncated && !parentFocusable ? 0 : undefined}
        aria-describedby={
          visible && truncated && !parentFocusable ? id : undefined
        }
      >
        {label}
      </span>
      {visible && truncated && (
        <span
          ref={tip}
          popover="manual"
          id={id}
          role="tooltip"
          className="fui-workflow-label-tip"
        >
          {label}
        </span>
      )}
    </>
  );
}

function WorkflowPopoverForm({
  stage,
  title,
  action,
  assignee,
  loadAssignees,
  theme,
  override,
  onSubmit,
  onCancel,
}: {
  stage: FlowStage;
  title: string;
  action?: FlowAction;
  assignee?: string;
  loadAssignees?: WorkflowStepperProps["loadPassOnAssignees"];
  theme?: WorkflowPopoverTheme;
  override?: WorkflowPopoverTheme;
  onSubmit: (
    comment: string,
    recipient?: DropdownModel["value"],
  ) => Promise<void>;
  onCancel: () => void;
}) {
  const [comment, setComment] = useState("");
  const [recipient, setRecipient] = useState<DropdownModel["value"]>();
  const [assignees, setAssignees] = useState<DropdownModel[]>([]);
  const [loading, setLoading] = useState(Boolean(action && loadAssignees));
  const [lookupFailed, setLookupFailed] = useState(false);
  const [lookupAttempt, setLookupAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const submitting = useRef(false);
  const headingId = useId();

  useEffect(() => {
    if (!action || !loadAssignees) return;
    let active = true;
    setLoading(true);
    setLookupFailed(false);
    Promise.resolve()
      .then(() => loadAssignees(stage, action))
      .then((items) => {
        if (!active) return;
        setAssignees(items);
        setRecipient((previous) =>
          items.some((item) => item.value === previous) ? previous : undefined,
        );
      })
      .catch(() => {
        if (active) setLookupFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [action, loadAssignees, stage, lookupAttempt]);

  const canSubmit =
    !saving &&
    !loading &&
    !lookupFailed &&
    Boolean(comment.trim()) &&
    (!assignees.length || recipient !== undefined);
  const style = (part: keyof WorkflowPopoverTheme): CSSProperties => ({
    ...theme?.[part],
    ...override?.[part],
  });
  const dropdown = { ...theme?.dropdown, ...override?.dropdown };

  return (
    <form
      role="dialog"
      aria-labelledby={headingId}
      className="fui-workflow-form"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!canSubmit || submitting.current) return;
        submitting.current = true;
        setSaving(true);
        setError(false);
        try {
          await onSubmit(comment.trim(), recipient);
        } catch {
          setError(true);
        } finally {
          submitting.current = false;
          setSaving(false);
        }
      }}
    >
      <h3 id={headingId}>{title}</h3>
      <p
        className="fui-workflow-form-stage"
        style={{ ...style("actionLabel"), ...style("stageLabel") }}
      >
        {stage.Label}
        {action ? ` → ${action.Label}` : ""}
      </p>
      {action && loadAssignees && (
        <div className="fui-workflow-form-field">
          <span>Assign to</span>
          <Dropdown
            aria-label="Assign to"
            width="full"
            options={assignees}
            value={recipient}
            disabled={loading || saving || lookupFailed || !assignees.length}
            placeholder={
              loading
                ? "Loading assignees…"
                : assignees.length
                  ? "Select an assignee"
                  : "No assignees available"
            }
            onValueChange={setRecipient}
            style={
              {
                "--fui-workflow-dropdown-bg": dropdown.backgroundColor,
                "--fui-workflow-dropdown-text": dropdown.color,
                "--fui-workflow-dropdown-border": dropdown.borderColor,
              } as CSSProperties
            }
          />
        </div>
      )}
      {assignee && (
        <p>
          Assign to <strong>{assignee}</strong>
        </p>
      )}
      <label className="fui-workflow-form-field">
        Comment (required)
        <TextArea
          data-fui-popover-focus=""
          width="full"
          rows={4}
          required
          value={comment}
          style={style("comment")}
          disabled={saving}
          onValueChange={setComment}
        />
      </label>
      {lookupFailed && (
        <div>
          <p role="alert">Could not load assignees.</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setLookupAttempt((attempt) => attempt + 1)}
          >
            Retry
          </Button>
        </div>
      )}
      {error && <p role="alert">Could not save. Try again.</p>}
      <div className="fui-workflow-form-actions">
        <Button
          type="button"
          variant="outline"
          style={style("cancelButton")}
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          style={style("primaryButton")}
          disabled={!canSubmit}
          loading={saving}
        >
          {action ? "Pass on" : "Reassign"}
        </Button>
      </div>
    </form>
  );
}
