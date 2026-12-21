import { workflowConnectionOffsets } from "@akin2unde/flowui-core";
import { CommonModule } from "@angular/common";
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  inject,
  APP_ID,
  Output,
} from "@angular/core";
import type {
  FlowAction,
  FlowHistoryActions,
  FlowStageActivity,
  FlowReassignmentRequest,
  FlowActionItemStyle,
  FlowIconStyle,
  FlowStage,
  FlowStageStyle,
  FlowTextStyle,
  WorkflowStepperProps,
} from "@akin2unde/flowui-core";
import { FlowComponentBase } from "./base";
import { FlowIconComponent } from "./primitives";

let workflowInstance = 0;

@Component({
  selector: "fui-workflow-stepper",
  standalone: true,
  imports: [CommonModule, FlowIconComponent],
  template: `
    <div
      [class]="view().className"
      [ngStyle]="view().style"
      [attr.data-direction]="stepperDirection"
      (scroll)="close()"
    >
      <ol
        class="fui-workflow"
        [attr.data-direction]="stepperDirection"
        [attr.data-label-position]="labelPosition"
      >
        <li
          *ngFor="let stage of stages; let index = index; trackBy: stageId"
          class="fui-workflow-stage"
          [attr.data-current]="stage.IsCurrent"
          [attr.data-completed]="stage.IsCompleted"
          [attr.data-disabled]="stage.IsDisabled"
          [attr.aria-current]="stage.IsCurrent ? 'step' : null"
        >
          <span
            *ngFor="let offset of connectionOffsets(index)"
            class="fui-workflow-line"
            [style.background-color]="lineColor"
            [style.width.%]="
              stepperDirection === 'horizontal' ? abs(offset) * 100 : null
            "
            [style.left.%]="
              stepperDirection === 'horizontal'
                ? 50 + min(offset, 0) * 100
                : null
            "
            [style.height.%]="
              stepperDirection === 'vertical' ? abs(offset) * 100 : null
            "
            [style.transform]="
              stepperDirection === 'vertical' && offset < 0
                ? 'translateY(-100%)'
                : null
            "
            aria-hidden="true"
          ></span>
          <div
            class="fui-workflow-box"
            [style.background-color]="
              stage.IsCurrent ? appearance(stage).backgroundColor : null
            "
            [style.--fui-workflow-marker-bg]="appearance(stage).backgroundColor"
          >
            <ng-template #contents>
              <fui-icon
                *ngIf="icon(stage) as stageIcon"
                class="fui-workflow-stage-icon"
                [icon]="stageIcon"
                [style.color]="appearance(stage).iconStyle?.color"
                [style.font-size.px]="appearance(stage).iconStyle?.size"
              />
              <span class="fui-workflow-label" [ngStyle]="textStyle(stage)">{{
                label(stage)
              }}</span>
            </ng-template>
            <button
              *ngIf="!stage.IsDisabled && !stage.Reassignment; else staticStage"
              type="button"
              class="fui-workflow-main"
              (click)="close(); stageClick.emit(stage)"
            >
              <ng-container *ngTemplateOutlet="contents" />
            </button>
            <ng-template #staticStage
              ><span class="fui-workflow-main"
                ><ng-container *ngTemplateOutlet="contents" /></span
            ></ng-template>
            <button
              *ngIf="stage.IsCurrent && stage.Reassignment && reassignAction"
              type="button"
              class="fui-workflow-reassign"
              [attr.aria-label]="'Reassign ' + stage.Label + ' to me'"
              (click)="
                reassignStage = stage;
                comment = '';
                reassignError = false;
                dialog.showModal()
              "
            >
              <fui-icon icon="fa-solid fa-user" />
            </button>
            <button
              *ngIf="canPick(stage)"
              type="button"
              class="fui-workflow-chevron"
              [attr.aria-label]="'Actions for ' + stage.Label"
              [attr.aria-expanded]="openId === stage.Id"
              (click)="toggle(stage, $event)"
            >
              <fui-icon
                icon="fa-solid fa-chevron-down"
                [style.color]="chevronStyle?.color"
                [style.font-size.px]="chevronStyle?.size"
              />
            </button>
            <div
              *ngIf="canPick(stage) && openId === stage.Id"
              class="fui-workflow-menu"
              role="group"
              [attr.aria-label]="'Actions for ' + stage.Label"
              [ngStyle]="menuStyle()"
              style="position: fixed; min-width: 12rem"
              [style.top.px]="top"
              [style.right.px]="right"
            >
              <button
                *ngFor="let action of stage.Actions; let i = index"
                type="button"
                class="fui-workflow-option"
                [disabled]="action.IsReadonly"
                [attr.aria-pressed]="isSelected(stage, action)"
                [ngStyle]="rowStyle(stage, action, i)"
                (mouseenter)="hovered = i"
                (mouseleave)="hovered = -1"
                (click)="select(stage, action)"
              >
                <fui-icon
                  *ngIf="action.Icon || action.IsReadonly"
                  [icon]="action.Icon ?? 'fa-solid fa-lock'"
                  [style.color]="iconStyle(stage, action, i).color"
                  [style.font-size.px]="iconStyle(stage, action, i).size"
                />
                <span>{{ action.Label }}</span>
                <fui-icon
                  *ngIf="isSelected(stage, action)"
                  class="fui-workflow-check"
                  icon="fa-solid fa-check"
                  [style.color]="checkmarkStyle?.color"
                  [style.font-size.px]="checkmarkStyle?.size"
                />
              </button>
            </div>
          </div>
          <div
            *ngIf="showStageInfo && (stage.Assignee || stage.Activity?.length)"
            class="fui-workflow-info"
          >
            <div *ngIf="stage.IsCurrent && stage.Assignee">
              Assigned to {{ stage.Assignee }}
            </div>
            <div
              *ngFor="let entry of stage.Activity; let activityIndex = index"
            >
              <ng-container
                *ngIf="
                  historyActions(stage, entry) as history;
                  else plainActivity
                "
              >
                <button
                  type="button"
                  class="fui-workflow-visited-badge fui-workflow-history-trigger"
                  [attr.popovertarget]="
                    historyId + '-' + stage.Id + '-' + activityIndex
                  "
                >
                  {{ entry.Action }}
                </button>
                <div
                  #historyPanel
                  popover="auto"
                  class="fui-workflow-history-panel"
                  role="group"
                  [attr.aria-label]="'History for ' + entry.Action"
                  [id]="historyId + '-' + stage.Id + '-' + activityIndex"
                >
                  <button
                    *ngIf="history.onViewComment"
                    type="button"
                    class="fui-workflow-option"
                    (click)="
                      historyPanel.hidePopover(); history.onViewComment?.()
                    "
                  >
                    View comment
                  </button>
                  <button
                    *ngIf="history.onViewSavedForm"
                    type="button"
                    class="fui-workflow-option"
                    (click)="
                      historyPanel.hidePopover(); history.onViewSavedForm?.()
                    "
                  >
                    View saved form
                  </button>
                </div>
                <div>{{ entry.Actor }} {{ entry.Time }}</div>
              </ng-container>
              <ng-template #plainActivity>
                {{ entry.Action || "Acted" }} by {{ entry.Actor }}
                {{ entry.Time }}
              </ng-template>
            </div>
          </div>
        </li>
      </ol>
      <dialog
        #dialog
        class="fui-workflow-reassign-dialog"
        aria-label="Reassign task"
        (cancel)="$event.preventDefault(); !saving && dialog.close()"
      >
        <h3>Reassign task</h3>
        <p>
          Assign to
          <strong>{{ reassignStage?.Reassignment?.ToActorLabel }}</strong>
        </p>
        <label
          >Comment
          <textarea
            [value]="comment"
            [disabled]="saving"
            (input)="comment = $any($event.target).value"
          ></textarea>
        </label>
        <p *ngIf="reassignError" role="alert">
          Reassignment failed. Try again.
        </p>
        <div class="fui-workflow-reassign-actions">
          <button type="button" [disabled]="saving" (click)="dialog.close()">
            Cancel
          </button>
          <button
            type="button"
            [disabled]="saving || !comment.trim()"
            (click)="reassign(dialog)"
          >
            {{ saving ? "Reassigning…" : "Reassign" }}
          </button>
        </div>
      </dialog>
    </div>
  `,
})
export class FlowWorkflowStepperComponent extends FlowComponentBase {
  readonly historyId = `${inject(APP_ID)}-workflow-history-${++workflowInstance}`;
  @Input() getHistoryActions?: (
    stage: FlowStage,
    activity: FlowStageActivity,
  ) => FlowHistoryActions | undefined;

  historyActions(stage: FlowStage, activity: FlowStageActivity) {
    if (!stage.IsCompleted || stage.IsCurrent || !activity.Action) return;
    const actions = this.getHistoryActions?.(stage, activity);
    return actions?.onViewComment || actions?.onViewSavedForm
      ? actions
      : undefined;
  }

  @Input() reassignAction?: (
    request: FlowReassignmentRequest,
  ) => void | Promise<void>;
  reassignStage?: FlowStage;
  comment = "";
  saving = false;
  reassignError = false;

  async reassign(dialog: HTMLDialogElement) {
    const stage = this.stages.find(
      (item) => item.Id === this.reassignStage?.Id && item.IsCurrent,
    );
    if (
      !stage?.Reassignment ||
      !this.reassignAction ||
      !this.comment.trim() ||
      this.saving
    )
      return;
    this.saving = true;
    this.reassignError = false;
    try {
      await this.reassignAction({
        ...stage.Reassignment,
        StageId: stage.Id,
        Comment: this.comment.trim(),
      });
      dialog.close();
    } catch {
      this.reassignError = true;
    } finally {
      this.saving = false;
    }
  }

  @Input() showStageInfo = true;
  @Input() stages: readonly FlowStage[] = [];
  @Input("direction") stepperDirection: NonNullable<
    WorkflowStepperProps["direction"]
  > = "horizontal";
  @Input() labelPosition: NonNullable<WorkflowStepperProps["labelPosition"]> =
    "below";
  @Input() lineColor?: string;
  @Input() stageTextStyle?: FlowTextStyle;
  @Input() completedStyle?: FlowStageStyle;
  @Input() currentStyle?: FlowStageStyle;
  @Input() disabledStyle?: FlowStageStyle;
  @Input() actionMenuStyle?: WorkflowStepperProps["actionMenuStyle"];
  @Input() actionItemStyle?: WorkflowStepperProps["actionItemStyle"];
  @Input() checkmarkStyle?: FlowIconStyle;
  @Input() chevronStyle?: FlowIconStyle;
  @Output() stageClick = new EventEmitter<FlowStage>();
  @Output() actionChange = new EventEmitter<{
    stage: FlowStage;
    action: FlowAction;
  }>();

  private readonly selections = new Map<string, FlowAction>();
  private trigger?: HTMLButtonElement;
  openId?: string;
  hovered = -1;
  top = 0;
  right = 0;
  abs = Math.abs;
  min = Math.min;
  connectionOffsets = (index: number) =>
    workflowConnectionOffsets(this.stages, index);
  stageId = (_: number, stage: FlowStage) => stage.Id;
  view = () => this.resolved("fui-workflow-scroll");
  canPick = (stage: FlowStage) =>
    !!stage.IsCurrent &&
    !stage.IsDisabled &&
    !stage.Reassignment &&
    (stage.Actions?.length ?? 0) > 0;
  stateStyle = (stage: FlowStage) =>
    stage.IsCurrent
      ? this.currentStyle
      : stage.IsCompleted
        ? this.completedStyle
        : undefined;
  appearance = (stage: FlowStage) => ({
    ...this.stateStyle(stage),
    ...(stage.IsDisabled ? this.disabledStyle : undefined),
  });
  textStyle(stage: FlowStage) {
    return this.cssText({
      ...this.stageTextStyle,
      ...this.stateStyle(stage)?.textStyle,
      ...(stage.IsDisabled ? this.disabledStyle?.textStyle : undefined),
      ...stage.TextStyle,
    });
  }
  cssText(style: FlowTextStyle) {
    return {
      ...style,
      fontSize:
        style.fontSize === undefined ? undefined : `${style.fontSize}px`,
    };
  }
  menuStyle() {
    const style = this.actionMenuStyle;
    return {
      ...style,
      borderRadius:
        style?.borderRadius === undefined
          ? undefined
          : `${style.borderRadius}px`,
    };
  }
  icon = (stage: FlowStage) =>
    this.appearance(stage).icon ??
    (stage.IsCompleted && !stage.IsCurrent ? "fa-solid fa-check" : undefined);
  current = (stage: FlowStage) =>
    stage.SelectedAction ?? this.selections.get(stage.Id);
  label = (stage: FlowStage) =>
    (stage.IsCurrent
      ? stage.Actions?.find((action) => this.isSelected(stage, action))?.Label
      : undefined) ?? stage.Label;
  isSelected = (stage: FlowStage, action: FlowAction) =>
    this.current(stage)?.Label === action.Label;
  itemStyles(
    stage: FlowStage,
    action: FlowAction,
    index: number,
  ): (FlowActionItemStyle | undefined)[] {
    return [
      this.actionItemStyle,
      this.isSelected(stage, action)
        ? this.actionItemStyle?.selected
        : undefined,
      action.IsReadonly
        ? this.actionItemStyle?.readonly
        : this.hovered === index
          ? this.actionItemStyle?.hover
          : undefined,
    ];
  }
  rowStyle(stage: FlowStage, action: FlowAction, index: number) {
    const [base, selected, state] = this.itemStyles(stage, action, index);
    return {
      backgroundColor:
        state?.backgroundColor ??
        selected?.backgroundColor ??
        base?.backgroundColor,
      ...this.cssText({
        ...base?.textStyle,
        ...selected?.textStyle,
        ...state?.textStyle,
        ...action.TextStyle,
      }),
    };
  }
  iconStyle(stage: FlowStage, action: FlowAction, index: number) {
    const [base, selected, state] = this.itemStyles(stage, action, index);
    return {
      ...base?.iconStyle,
      ...selected?.iconStyle,
      ...state?.iconStyle,
      ...action.IconStyle,
    };
  }
  toggle(stage: FlowStage, event: MouseEvent) {
    if (this.openId === stage.Id) return this.close();
    this.trigger = event.currentTarget as HTMLButtonElement;
    const box = this.trigger.parentElement!.getBoundingClientRect();
    this.top = box.bottom + 4;
    this.right = Math.max(8, window.innerWidth - Math.max(box.right, 208));
    this.hovered = -1;
    this.openId = stage.Id;
  }
  select(stage: FlowStage, action: FlowAction) {
    if (!this.canPick(stage) || action.IsReadonly) return;
    if (stage.SelectedAction === undefined)
      this.selections.set(stage.Id, action);
    this.close();
    this.trigger?.focus();
    this.actionChange.emit({ stage, action });
  }
  close() {
    this.openId = undefined;
  }
  @HostListener("document:keydown.escape") escape() {
    if (this.openId === undefined) return;
    this.close();
    this.trigger?.focus();
  }
  @HostListener("document:pointerdown", ["$event"]) outside(
    event: PointerEvent,
  ) {
    if (
      this.openId !== undefined &&
      !this.trigger?.parentElement?.contains(event.target as Node)
    )
      this.close();
  }
}
