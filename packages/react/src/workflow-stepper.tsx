import { workflowConnectionOffsets } from "@akin2unde/flowui-core";
import type {
  FlowAction,
  FlowReassignmentRequest,
  FlowStage,
  WorkflowStepperProps as CoreProps,
} from "@akin2unde/flowui-core";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useDismissableLayer, useFlowProps } from "./helpers";
import { Icon } from "./primitives";

export interface WorkflowStepperProps extends CoreProps {
  onReassign?: (request: FlowReassignmentRequest) => void | Promise<void>;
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
  onReassign,
  onStageClick,
  onActionChange,
  ...props
}: WorkflowStepperProps) => {
  const root = useRef<HTMLOListElement>(null);
  const menuId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    right: number;
  }>();
  const [openId, setOpenId] = useState<string>();
  const [reassignId, setReassignId] = useState<string>();
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [reassignError, setReassignError] = useState(false);
  useEffect(() => {
    if (reassignId && dialog.current && !dialog.current.open)
      dialog.current.showModal();
  }, [reassignId]);
  const target = stages.find(
    (stage) => stage.Id === reassignId && stage.IsCurrent,
  )?.Reassignment;

  const reassign = async () => {
    if (!target || !reassignId || !onReassign || !comment.trim() || saving)
      return;
    setSaving(true);
    setReassignError(false);
    try {
      await onReassign({
        ...target,
        StageId: reassignId,
        Comment: comment.trim(),
      });
      setReassignId(undefined);
    } catch {
      setReassignError(true);
    } finally {
      setSaving(false);
    }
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
        onKeyDown={(event) => {
          if (event.key === "Escape" && openId !== undefined) {
            setOpenId(undefined);
            trigger.current?.focus();
          }
        }}
      >
        {stages.map((stage, index) => {
          const actions = stage.Actions ?? [];
          const selection = stage.SelectedAction ?? selections[stage.Id];
          const selected = actions.find(
            (item) => item === selection || item.Label === selection?.Label,
          );
          const canPick =
            stage.IsCurrent &&
            !stage.IsDisabled &&
            !stage.Reassignment &&
            actions.length > 0;
          const open = canPick && openId === stage.Id;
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
          const label = stage.IsCurrent
            ? (selected?.Label ?? stage.Label)
            : stage.Label;
          const icon =
            appearance.icon ??
            (stage.IsCompleted && !stage.IsCurrent
              ? "fa-solid fa-check"
              : undefined);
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
              <span className="fui-workflow-label" style={textStyle}>
                {label}
              </span>
            </>
          );

          return (
            <li
              key={stage.Id}
              className="fui-workflow-stage"
              data-current={stage.IsCurrent}
              data-completed={stage.IsCompleted}
              data-disabled={stage.IsDisabled}
              aria-current={stage.IsCurrent ? "step" : undefined}
            >
              {workflowConnectionOffsets(stages, index).map((offset) => (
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
                  stage.IsCurrent
                    ? { backgroundColor: appearance.backgroundColor }
                    : ({
                        "--fui-workflow-marker-bg": appearance.backgroundColor,
                      } as CSSProperties)
                }
              >
                {stage.IsCurrent && stage.Reassignment && onReassign && (
                  <button
                    type="button"
                    className="fui-workflow-reassign"
                    aria-label={`Reassign ${stage.Label} to me`}
                    onClick={() => {
                      setReassignId(stage.Id);
                      setComment("");
                      setReassignError(false);
                    }}
                  >
                    <Icon icon="fa-solid fa-user" />
                  </button>
                )}
                {onStageClick && !stage.IsDisabled && !stage.Reassignment ? (
                  <button
                    className="fui-workflow-main"
                    type="button"
                    onClick={() => {
                      setOpenId(undefined);
                      onStageClick(stage);
                    }}
                  >
                    {contents}
                  </button>
                ) : (
                  <span className="fui-workflow-main">{contents}</span>
                )}
                {canPick && (
                  <button
                    type="button"
                    className="fui-workflow-chevron"
                    aria-label={`Actions for ${stage.Label}`}
                    aria-expanded={open}
                    aria-controls={open ? menuId : undefined}
                    onClick={(event) => {
                      trigger.current = event.currentTarget;
                      const box =
                        event.currentTarget.parentElement!.getBoundingClientRect();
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
                            if (stage.SelectedAction === undefined)
                              setSelections((current) => ({
                                ...current,
                                [stage.Id]: action,
                              }));
                            setOpenId(undefined);
                            trigger.current?.focus();
                            onActionChange?.(stage, action);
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
                (stage.Assignee || !!stage.Activity?.length) && (
                  <div className="fui-workflow-info">
                    {stage.IsCurrent && stage.Assignee && (
                      <div>Assigned to {stage.Assignee}</div>
                    )}
                    {stage.Activity?.map((entry, i) => (
                      <div key={i}>
                        {entry.Action ?? "Acted"} by {entry.Actor} {entry.Time}
                      </div>
                    ))}
                  </div>
                )}
            </li>
          );
        })}
      </ol>
      {target && (
        <dialog
          ref={dialog}
          className="fui-workflow-reassign-dialog"
          aria-label="Reassign task"
          onCancel={(event) => {
            event.preventDefault();
            if (!saving) setReassignId(undefined);
          }}
        >
          <h3>Reassign task</h3>
          <p>
            Assign to <strong>{target.ToActorLabel}</strong>
          </p>
          <label>
            Comment{" "}
            <textarea
              value={comment}
              disabled={saving}
              onChange={(event) => setComment(event.target.value)}
            />
          </label>
          {reassignError && <p role="alert">Reassignment failed. Try again.</p>}
          <div className="fui-workflow-reassign-actions">
            <button
              type="button"
              disabled={saving}
              onClick={() => setReassignId(undefined)}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || !comment.trim()}
              onClick={() => void reassign()}
            >
              {saving ? "Reassigning…" : "Reassign"}
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
};
