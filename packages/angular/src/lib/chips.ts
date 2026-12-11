import { Component, EventEmitter, Input, Output } from "@angular/core";
import { addChip, type CSSLength } from "@akin2unde/flowui-core";
import { FlowComponentBase } from "./base";

@Component({
  selector: "fui-chips",
  standalone: true,
  host: { "[attr.id]": "null" },
  template: `
    <div
      [class]="view().className"
      [style]="view().style"
      [hidden]="hidden"
      [attr.data-disabled]="isDisabled ? '' : null"
      [style.--fui-chip-bg]="chipBackgroundColor"
      [style.--fui-chip-font]="view().style.fontSize"
      [style.--fui-chip-text]="chipTextColor"
      [style.--fui-chip-close]="chipCloseIconColor"
      [style.--fui-chip-border]="chipBorderColor"
      [style.--fui-chip-close-bg]="chipCloseBackgroundColor"
      [style.--fui-chip-radius]="length(chipBorderRadius)"
      [style.--fui-chip-gap]="length(chipGap)"
    >
      @for (chip of value; track $index) {
        <span class="fui-chip">
          <span>{{ chip }}</span>
          @if (!readOnly) {
            <button
              type="button"
              [disabled]="isDisabled"
              [attr.aria-label]="'Remove ' + chip"
              (click)="remove($index)"
            >
              ×
            </button>
          }
          @if (name) {
            <input
              type="hidden"
              [name]="name"
              [value]="chip"
              [disabled]="isDisabled"
            />
          }
        </span>
      }
      <input
        class="fui-chips-input"
        [attr.id]="id"
        [attr.data-testid]="testId"
        [attr.aria-label]="ariaLabel"
        [placeholder]="placeholder"
        [value]="draft"
        [disabled]="isDisabled"
        [readOnly]="readOnly"
        [attr.maxlength]="maxLength"
        [attr.autocomplete]="autoComplete"
        (input)="type($any($event.target).value)"
        (keydown)="handleKey($event)"
        (focus)="focused.emit($event)"
        (blur)="blur($event)"
      />
    </div>
  `,
})
export class FlowChipsComponent extends FlowComponentBase {
  @Input() value: string[] = [];
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() placeholder = "";
  @Input() name?: string;
  @Input() ariaLabel?: string;
  @Input() maxLength?: number;
  @Input() autoComplete?: string;
  @Input() chipBackgroundColor?: string;
  @Input() chipTextColor?: string;
  @Input() chipCloseIconColor?: string;
  @Input() chipBorderColor?: string;
  @Input() chipCloseBackgroundColor?: string;
  @Input() chipBorderRadius?: CSSLength;
  @Input() chipGap?: CSSLength;
  @Output() valueChange = new EventEmitter<string[]>();
  @Output() inputChange = new EventEmitter<string>();
  @Output() keyDown = new EventEmitter<KeyboardEvent>();
  @Output() focused = new EventEmitter<FocusEvent>();
  @Output() blurred = new EventEmitter<FocusEvent>();

  protected draft = "";

  override get nativeElement(): HTMLElement | null {
    return (
      super.nativeElement?.querySelector<HTMLInputElement>(
        ".fui-chips-input",
      ) ?? null
    );
  }

  protected get isDisabled() {
    return this.disabled;
  }

  protected view() {
    return this.resolved("fui-control fui-chips");
  }

  protected length(value?: CSSLength) {
    return typeof value === "number" ? `${value}px` : value;
  }

  protected type(value: string) {
    this.draft = value;
    this.inputChange.emit(value);
  }

  protected blur(event: FocusEvent) {
    this.blurred.emit(event);
  }

  protected handleKey(event: KeyboardEvent) {
    this.keyDown.emit(event);
    if (
      event.defaultPrevented ||
      event.key !== "Enter" ||
      event.isComposing ||
      this.isDisabled ||
      this.readOnly
    )
      return;
    event.preventDefault();
    const next = addChip(this.value, this.draft);
    if (next) this.update(next);
    this.draft = "";
  }

  protected remove(index: number) {
    if (this.isDisabled || this.readOnly) return;
    this.update(this.value.filter((_, i) => i !== index));
  }

  private update(value: string[]) {
    this.value = value;
    this.valueChange.emit(value);
  }
}
