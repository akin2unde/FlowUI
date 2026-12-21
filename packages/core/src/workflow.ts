import type { BaseUIProps } from "./types";

export interface FlowTextStyle {
  color?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: "normal" | "bold" | "400" | "500" | "600" | "700";
  lineHeight?: number;
  textAlign?: "left" | "center" | "right";
}

export interface FlowIconStyle {
  color?: string;
  size?: number;
}

export interface FlowAction {
  TargetStageId?: string;
  Label: string;
  Icon?: string;
  IsReadonly?: boolean;
  TextStyle?: FlowTextStyle;
  IconStyle?: FlowIconStyle;
}

export interface FlowStageActivity {
  Actor: string;
  Action?: string;
  Time?: string;
}

export interface FlowHistoryActions {
  onViewComment?: () => void;
  onViewSavedForm?: () => void;
}

export interface FlowStageReassignment {
  FromActorId?: string;
  ToActorId: string;
  ToActorLabel: string;
}

export interface FlowReassignmentRequest extends FlowStageReassignment {
  StageId: string;
  Comment: string;
}

export interface FlowStage {
  Assignee?: string;
  Activity?: readonly FlowStageActivity[];
  Reassignment?: FlowStageReassignment;
  Id: string;
  Label: string;
  IsCurrent?: boolean;
  IsCompleted?: boolean;
  IsDisabled?: boolean;
  Actions?: readonly FlowAction[];
  SelectedAction?: FlowAction;
  TextStyle?: FlowTextStyle;
}

export interface FlowStageStyle {
  backgroundColor?: string;
  icon?: string;
  iconStyle?: FlowIconStyle;
  textStyle?: FlowTextStyle;
}

export interface FlowActionItemStyle {
  backgroundColor?: string;
  textStyle?: FlowTextStyle;
  iconStyle?: FlowIconStyle;
}

export interface WorkflowStepperProps extends BaseUIProps {
  stages: readonly FlowStage[];
  showStageInfo?: boolean;
  direction?: "horizontal" | "vertical";
  labelPosition?: "above" | "below" | "beside";
  lineColor?: string;
  stageTextStyle?: FlowTextStyle;
  completedStyle?: FlowStageStyle;
  currentStyle?: FlowStageStyle;
  disabledStyle?: FlowStageStyle;
  actionMenuStyle?: {
    backgroundColor?: string;
    borderColor?: string;
    borderRadius?: number;
    boxShadow?: string;
  };
  actionItemStyle?: FlowActionItemStyle & {
    hover?: FlowActionItemStyle;
    selected?: FlowActionItemStyle;
    readonly?: FlowActionItemStyle;
  };
  checkmarkStyle?: FlowIconStyle;
  chevronStyle?: FlowIconStyle;
}

/** Signed offsets between equally spaced workflow slots. */
export function workflowConnectionOffsets(
  stages: readonly FlowStage[],
  index: number,
): number[] {
  if (
    !stages.some((stage) =>
      stage.Actions?.some((action) => action.TargetStageId),
    )
  )
    return index < stages.length - 1 ? [1] : [];
  const actions = stages[index]?.Actions ?? [];
  if (
    !actions.some((action) => action.TargetStageId) &&
    stages[index]?.IsCompleted &&
    (stages[index + 1]?.IsCompleted || stages[index + 1]?.IsCurrent)
  )
    return [1];
  return [
    ...new Set(
      actions.flatMap((action) => {
        const target = stages.findIndex(
          (stage) => stage.Id === action.TargetStageId,
        );
        return target < 0 || target === index ? [] : [target - index];
      }),
    ),
  ];
}
