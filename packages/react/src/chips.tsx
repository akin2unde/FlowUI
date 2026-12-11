import { forwardRef, useState, type CSSProperties } from "react";
import {
  addChip,
  type CSSLength,
  type BaseUIProps,
} from "@akin2unde/flowui-core";
import { useFlowProps } from "./helpers";
import type { InputProps } from "./forms";

export interface ChipsProps
  extends
    BaseUIProps,
    Omit<
      InputProps,
      | keyof BaseUIProps
      | "value"
      | "defaultValue"
      | "onValueChange"
      | "type"
      | "required"
    > {
  value?: string[];
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  chipBackgroundColor?: string;
  chipTextColor?: string;
  chipCloseIconColor?: string;
  chipBorderColor?: string;
  chipCloseBackgroundColor?: string;
  chipBorderRadius?: CSSLength;
  chipGap?: CSSLength;
}

const length = (value?: CSSLength) =>
  typeof value === "number" ? `${value}px` : value;

export const Chips = forwardRef<HTMLInputElement, ChipsProps>(function Chips(
  {
    value,
    defaultValue,
    onValueChange,
    chipBackgroundColor,
    chipTextColor,
    chipCloseIconColor,
    chipBorderColor,
    chipCloseBackgroundColor,
    chipBorderRadius,
    chipGap,
    disabled,
    readOnly,
    name,
    placeholder,
    onChange,
    onKeyDown,
    onFocus,
    onBlur,
    id,
    autoFocus,
    autoComplete,
    tabIndex,
    maxLength,
    inputMode,
    spellCheck,
    ...props
  },
  ref,
) {
  const [localValue, setLocalValue] = useState(defaultValue ?? []);
  const [draft, setDraft] = useState("");
  const chips = value ?? localValue;
  const { className, style, hidden, ...attributes } = useFlowProps(
    "fui-control fui-chips",
    props,
  );
  const update = (next: string[]) => {
    if (value === undefined) setLocalValue(next);
    onValueChange?.(next);
  };
  return (
    <div
      className={className}
      hidden={hidden}
      data-disabled={disabled || undefined}
      style={
        {
          ...style,
          "--fui-chip-bg": chipBackgroundColor,
          "--fui-chip-font": style?.fontSize,
          "--fui-chip-text": chipTextColor,
          "--fui-chip-close": chipCloseIconColor,
          "--fui-chip-border": chipBorderColor,
          "--fui-chip-close-bg": chipCloseBackgroundColor,
          "--fui-chip-radius": length(chipBorderRadius),
          "--fui-chip-gap": length(chipGap),
        } as CSSProperties
      }
    >
      {chips.map((chip, index) => (
        <span className="fui-chip" key={index}>
          <span>{chip}</span>
          {!readOnly && (
            <button
              type="button"
              aria-label={`Remove ${chip}`}
              disabled={disabled}
              onClick={() => update(chips.filter((_, i) => i !== index))}
            >
              ×
            </button>
          )}
          {name && (
            <input type="hidden" name={name} value={chip} disabled={disabled} />
          )}
        </span>
      ))}
      <input
        {...attributes}
        id={id}
        ref={ref}
        className="fui-chips-input"
        value={draft}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete={autoComplete}
        tabIndex={tabIndex}
        maxLength={maxLength}
        spellCheck={spellCheck}
        inputMode={
          inputMode === "integer"
            ? "numeric"
            : inputMode === "decimal"
              ? "decimal"
              : "text"
        }
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
          onChange?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (
            event.defaultPrevented ||
            event.key !== "Enter" ||
            event.nativeEvent.isComposing ||
            disabled ||
            readOnly
          )
            return;
          event.preventDefault();
          const next = addChip(chips, draft);
          if (next) update(next);
          setDraft("");
        }}
      />
    </div>
  );
});
