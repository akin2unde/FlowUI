import { workflowConnectionOffsets } from "@akin2unde/flowui-core";
import React, { useState, type ReactNode } from "react";
import {
  Modal,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import type {
  FlowAction,
  FlowHistoryActions,
  FlowStageActivity,
  FlowReassignmentRequest,
  FlowIconStyle,
  FlowStage,
  WorkflowStepperProps as CoreProps,
} from "@akin2unde/flowui-core";
import { View } from "./nativewind";

export interface WorkflowStepperProps
  extends
    Omit<CoreProps, keyof import("@akin2unde/flowui-core").BaseUIProps>,
    ViewProps {
  className?: string;
  width?: ViewStyle["width"] | "full";
  onReassign?: (request: FlowReassignmentRequest) => void | Promise<void>;
  getHistoryActions?: (
    stage: FlowStage,
    activity: FlowStageActivity,
  ) => FlowHistoryActions | undefined;
  onStageClick?: (stage: FlowStage) => void;
  onActionChange?: (stage: FlowStage, action: FlowAction) => void;
  renderIcon?: (icon: string, style?: FlowIconStyle) => ReactNode;
}

export const WorkflowStepper = ({
  stages,
  showStageInfo = true,
  direction = "horizontal",
  labelPosition = "below",
  lineColor = "#b98216",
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
  getHistoryActions,
  onActionChange,
  renderIcon,
  width,
  style,
  ...props
}: WorkflowStepperProps) => {
  const window = useWindowDimensions();
  const [anchor, setAnchor] = useState({ x: 0, y: 0 });
  const [openId, open] = useState<string>();
  const [history, setHistory] = useState<{
    activity: FlowStageActivity;
    options: FlowHistoryActions;
  }>();
  const [reassignId, setReassignId] = useState<string>();
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [reassignError, setReassignError] = useState(false);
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
  const current = stages.find(
    (stage) => stage.Id === openId && stage.IsCurrent && !stage.IsDisabled,
  );
  const selected = (stage: FlowStage) =>
    stage.SelectedAction ?? selections[stage.Id];
  const horizontal = direction === "horizontal";
  const icon = (name: string, appearance?: FlowIconStyle) =>
    renderIcon?.(name, appearance) ?? (
      <Text style={{ color: appearance?.color, fontSize: appearance?.size }}>
        {name}
      </Text>
    );

  return (
    <View
      {...props}
      style={[
        {
          minWidth: 0,
          maxWidth: "100%",
          ...(width === undefined
            ? {}
            : { width: width === "full" ? "100%" : width }),
        },
        style,
      ]}
    >
      <ScrollView
        horizontal={horizontal}
        contentContainerStyle={{
          flexDirection: horizontal ? "row" : "column",
          flexGrow: 1,
        }}
      >
        {stages.map((stage, index) => {
          const style = {
            ...(stage.IsCurrent
              ? currentStyle
              : stage.IsCompleted
                ? completedStyle
                : undefined),
            ...(stage.IsDisabled ? disabledStyle : undefined),
          };
          const canPick =
            stage.IsCurrent &&
            !stage.IsDisabled &&
            !stage.Reassignment &&
            (stage.Actions?.length ?? 0) > 0;
          const action = stage.Actions?.find(
            (item) => item.Label === selected(stage)?.Label,
          );
          const title = stage.IsCurrent
            ? (action?.Label ?? stage.Label)
            : stage.Label;
          const note = (
            <Text
              style={[
                {
                  color: stage.IsDisabled ? "#64748b" : "#1e293b",
                  textAlign: horizontal ? "center" : "left",
                },
                stageTextStyle,
                style.textStyle,
                stage.TextStyle,
              ]}
            >
              {title}
            </Text>
          );
          return (
            <View
              key={stage.Id}
              style={{
                width: horizontal && stages.length > 1 ? 180 : undefined,
                minWidth: horizontal ? 145 : 0,
                flexGrow: 1,
                alignItems:
                  horizontal && stages.length > 1 ? "center" : "flex-start",
                paddingBottom: 8,
              }}
            >
              {workflowConnectionOffsets(stages, index).map((offset) => (
                <View
                  key={offset}
                  style={{
                    position: "absolute",
                    backgroundColor: lineColor,
                    ...(horizontal
                      ? {
                          top: labelPosition === "above" ? 36 : 17,
                          left: `${50 + Math.min(offset, 0) * 100}%`,
                          width: `${Math.abs(offset) * 100}%`,
                          height: 2,
                        }
                      : {
                          top: offset < 0 ? `${offset * 100}%` : 17,
                          left: 17,
                          width: 2,
                          height: `${Math.abs(offset) * 100}%`,
                        }),
                  }}
                />
              ))}
              {!stage.IsCurrent &&
                horizontal &&
                labelPosition === "above" &&
                note}
              <View
                style={
                  stage.IsCurrent
                    ? {
                        flexDirection: "row",
                        borderWidth: 1,
                        borderColor: stage.IsDisabled ? "#cbd5e1" : "#e5b857",
                        borderRadius: 6,
                        backgroundColor:
                          style.backgroundColor ??
                          (stage.IsDisabled ? "#edf0f3" : "#fff0ca"),
                        maxWidth: 260,
                      }
                    : undefined
                }
              >
                <Pressable
                  accessibilityRole={onStageClick ? "button" : undefined}
                  accessibilityState={{
                    disabled: stage.IsDisabled,
                    selected: stage.IsCurrent,
                  }}
                  accessibilityLabel={title}
                  disabled={
                    stage.IsDisabled || !!stage.Reassignment || !onStageClick
                  }
                  onPress={() => onStageClick?.(stage)}
                  style={{
                    flexDirection:
                      stage.IsCurrent ||
                      !horizontal ||
                      labelPosition === "beside"
                        ? "row"
                        : "column",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: stage.IsCurrent ? 8 : 0,
                    paddingVertical: stage.IsCurrent ? 5 : 0,
                  }}
                >
                  {stage.IsCurrent ? (
                    <>
                      {style.icon && icon(style.icon, style.iconStyle)}
                      {note}
                    </>
                  ) : (
                    <>
                      <View
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 17,
                          alignItems: "center",
                          justifyContent: "center",
                          borderWidth: 1,
                          borderColor: lineColor,
                          backgroundColor:
                            style.backgroundColor ??
                            (stage.IsCompleted ? lineColor : "white"),
                        }}
                      >
                        {stage.IsCompleted &&
                          icon(style.icon ?? "✓", {
                            color: "white",
                            ...style.iconStyle,
                          })}
                      </View>
                      {(!horizontal || labelPosition !== "above") && note}
                    </>
                  )}
                </Pressable>
                {stage.IsCurrent && stage.Reassignment && onReassign && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Reassign ${stage.Label} to me`}
                    onPress={() => {
                      setReassignId(stage.Id);
                      setComment("");
                      setReassignError(false);
                    }}
                    style={{ padding: 8 }}
                  >
                    {icon("♙")}
                  </Pressable>
                )}
                {canPick && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Actions for ${stage.Label}`}
                    accessibilityState={{ expanded: openId === stage.Id }}
                    onPress={(event) => {
                      setAnchor({
                        x: event.nativeEvent.pageX,
                        y: event.nativeEvent.pageY,
                      });
                      open(stage.Id);
                    }}
                    style={{
                      borderLeftWidth: 1,
                      borderColor: "#e5b857",
                      paddingHorizontal: 10,
                      justifyContent: "center",
                    }}
                  >
                    {icon("⌄", chevronStyle)}
                  </Pressable>
                )}
              </View>
              {showStageInfo && stage.IsCurrent && stage.Assignee && (
                <Text>Assigned to {stage.Assignee}</Text>
              )}
              {showStageInfo &&
                stage.Activity?.map((entry, i) => {
                  const options =
                    stage.IsCompleted && !stage.IsCurrent && entry.Action
                      ? getHistoryActions?.(stage, entry)
                      : undefined;
                  if (!options?.onViewComment && !options?.onViewSavedForm) {
                    return (
                      <Text key={i}>
                        {entry.Action ?? "Acted"} by {entry.Actor} {entry.Time}
                      </Text>
                    );
                  }

                  return (
                    <View key={i}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityHint="Opens action history"
                        accessibilityState={{
                          expanded: history?.activity === entry,
                        }}
                        style={{
                          alignSelf: "flex-start",
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 16,
                          borderColor: lineColor,
                          borderWidth: 1,
                        }}
                        onPress={({ nativeEvent }) => {
                          setAnchor({
                            x: nativeEvent.pageX,
                            y: nativeEvent.pageY,
                          });
                          open(undefined);
                          setHistory({ activity: entry, options });
                        }}
                      >
                        <Text>{entry.Action}</Text>
                      </Pressable>
                      <Text>
                        {entry.Actor} {entry.Time}
                      </Text>
                    </View>
                  );
                })}
            </View>
          );
        })}
      </ScrollView>
      {target && (
        <Modal
          transparent
          visible
          onRequestClose={() => {
            if (!saving) setReassignId(undefined);
          }}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              padding: 24,
              backgroundColor: "#0005",
            }}
          >
            <View
              accessibilityViewIsModal
              style={{
                backgroundColor: "white",
                padding: 20,
                borderRadius: 12,
                gap: 12,
              }}
            >
              <Text accessibilityRole="header">Reassign task</Text>
              <Text>Assign to {target.ToActorLabel}</Text>
              <TextInput
                accessibilityLabel="Comment"
                multiline
                value={comment}
                onChangeText={setComment}
                editable={!saving}
                placeholder="Comment"
                style={{
                  borderWidth: 1,
                  borderColor: "#cbd5e1",
                  padding: 8,
                  minHeight: 72,
                }}
              />
              {reassignError && (
                <Text accessibilityRole="alert">
                  Reassignment failed. Try again.
                </Text>
              )}
              <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={() => setReassignId(undefined)}
              >
                <Text>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={saving || !comment.trim()}
                onPress={() => void reassign()}
              >
                <Text>{saving ? "Reassigning…" : "Reassign"}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}
      {(current || history) && (
        <Modal
          transparent
          visible
          onRequestClose={() => {
            open(undefined);
            setHistory(undefined);
          }}
        >
          <View style={{ flex: 1 }}>
            <Pressable
              accessibilityLabel="Close actions"
              onPress={() => {
                open(undefined);
                setHistory(undefined);
              }}
              style={StyleSheet.absoluteFill}
            />
            <View
              accessibilityViewIsModal
              style={{
                position: "absolute",
                width: Math.min(window.width - 16, 260),
                left: Math.max(8, Math.min(anchor.x - 235, window.width - 268)),
                top: Math.max(
                  8,
                  Math.min(
                    anchor.y + 16,
                    window.height - ((current?.Actions?.length ?? 2) * 44 + 24),
                  ),
                ),
                backgroundColor: actionMenuStyle?.backgroundColor ?? "white",
                borderColor: actionMenuStyle?.borderColor ?? "#cbd5e1",
                borderWidth: 1,
                borderRadius: actionMenuStyle?.borderRadius ?? 8,
                boxShadow: actionMenuStyle?.boxShadow,
                padding: 4,
              }}
            >
              {[
                {
                  label: "View comment",
                  handler: history?.options.onViewComment,
                },
                {
                  label: "View saved form",
                  handler: history?.options.onViewSavedForm,
                },
              ].map(
                ({ label, handler }) =>
                  handler && (
                    <Pressable
                      key={label}
                      accessibilityRole="button"
                      style={{ padding: 10 }}
                      onPress={() => {
                        setHistory(undefined);
                        handler();
                      }}
                    >
                      <Text>{label}</Text>
                    </Pressable>
                  ),
              )}
              {current?.Actions?.map((action, index) => {
                const active = selected(current)?.Label === action.Label;
                const selectedStyle = active
                  ? actionItemStyle?.selected
                  : undefined;
                const readOnlyStyle = action.IsReadonly
                  ? actionItemStyle?.readonly
                  : undefined;
                return (
                  <Pressable
                    key={index}
                    accessibilityRole="button"
                    disabled={action.IsReadonly}
                    accessibilityState={{
                      selected: active,
                      disabled: action.IsReadonly,
                    }}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      padding: 10,
                      backgroundColor:
                        (pressed
                          ? actionItemStyle?.hover?.backgroundColor
                          : undefined) ??
                        readOnlyStyle?.backgroundColor ??
                        selectedStyle?.backgroundColor ??
                        actionItemStyle?.backgroundColor ??
                        (active ? "#fff0ca" : "transparent"),
                      opacity: action.IsReadonly ? 0.55 : 1,
                    })}
                    onPress={() => {
                      if (current.SelectedAction === undefined)
                        setSelections((before) => ({
                          ...before,
                          [current.Id]: action,
                        }));
                      open(undefined);
                      onActionChange?.(current, action);
                    }}
                  >
                    {(action.Icon || action.IsReadonly) &&
                      icon(action.Icon ?? "🔒", {
                        ...actionItemStyle?.iconStyle,
                        ...selectedStyle?.iconStyle,
                        ...readOnlyStyle?.iconStyle,
                        ...action.IconStyle,
                      })}
                    <Text
                      style={[
                        { flex: 1 },
                        actionItemStyle?.textStyle,
                        selectedStyle?.textStyle,
                        readOnlyStyle?.textStyle,
                        action.TextStyle,
                      ]}
                    >
                      {action.Label}
                    </Text>
                    {active && icon("✓", checkmarkStyle)}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};
