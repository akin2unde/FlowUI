import React, { forwardRef, useRef, useState } from "react";
import { addChip } from "@akin2unde/flowui-core";
import {
  Platform,
  type TextInput as NativeTextInput,
  type TextInputProps,
} from "react-native";
import { Pressable, Text, TextInput, View } from "./nativewind";
import { chipTint, useFlowUITheme } from "./theme";
import type { InputProps } from "./forms";

export interface ChipsProps extends Omit<
  InputProps,
  "value" | "defaultValue" | "onValueChange" | "multiline" | "style"
> {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  backgroundColor?: string;
  textColor?: string;
  placeholder?: string;
  placeholderColor?: string;
  fontSize?: number;
  chipBackgroundColor?: string;
  chipTextColor?: string;
  chipCloseIconColor?: string;
  chipBorderColor?: string;
  chipCloseBackgroundColor?: string;
  chipBorderRadius?: number;
  chipGap?: number;
}

export const Chips = forwardRef<NativeTextInput, ChipsProps>(function Chips(
  {
    value,
    defaultValue,
    onValueChange,
    disabled,
    editable = true,
    readOnly,
    backgroundColor,
    textColor,
    fontSize,
    placeholderColor,
    placeholderTextColor,
    chipBackgroundColor,
    chipTextColor,
    chipCloseIconColor,
    chipBorderColor,
    chipCloseBackgroundColor,
    chipBorderRadius = 999,
    chipGap = 6,
    focusStyle,
    invalid,
    className,
    onFocus,
    onBlur,
    onChangeText,
    onSubmitEditing,
    ...props
  },
  ref,
) {
  const { colors, theme } = useFlowUITheme();
  const [localValue, setLocalValue] = useState(defaultValue ?? []);
  const [draft, setDraft] = useState("");
  const currentDraft = useRef("");
  const [focused, setFocused] = useState(false);
  const chips = value ?? localValue;
  const locked = disabled || readOnly || !editable;
  const appearance = focusStyle ?? theme.focusStyle ?? "border";
  const update = (next: string[]) => {
    if (value === undefined) setLocalValue(next);
    onValueChange?.(next);
  };

  return (
    <View
      className={className}
      style={{
        minHeight: theme.components.inputHeight,
        borderWidth: 1,
        borderRadius: theme.components.controlRadius,
        borderColor: invalid
          ? colors.danger
          : focused && appearance !== "none"
            ? colors.textMuted
            : colors.border,
        backgroundColor: backgroundColor ?? colors.surface,
        opacity: disabled ? 0.6 : 1,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: chipGap,
        paddingHorizontal: 12,
        paddingVertical: 4,
        shadowColor:
          focused && appearance === "ring" ? colors.primary : undefined,
        shadowOpacity: focused && appearance === "ring" ? 0.22 : undefined,
        shadowRadius: focused && appearance === "ring" ? 2 : undefined,
      }}
    >
      {chips.map((chip, index) => (
        <View
          key={index}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            maxWidth: "100%",
            paddingLeft: 10,
            paddingRight: 4,
            paddingVertical: 4,
            borderWidth: 1,
            borderColor: chipBorderColor ?? chipTint(colors.primary, 0.28),
            borderRadius: chipBorderRadius,
            backgroundColor:
              chipBackgroundColor ?? chipTint(colors.primary, 0.12),
          }}
        >
          <Text
            style={{
              flexShrink: 1,
              fontSize: fontSize ?? 12,
              fontWeight: "500",
              color: chipTextColor ?? colors.primary,
            }}
          >
            {chip}
          </Text>
          {!readOnly && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove ${chip}`}
              disabled={locked}
              hitSlop={6}
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: chipCloseBackgroundColor ?? colors.primary,
              }}
              onPress={() => update(chips.filter((_, i) => i !== index))}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: chipCloseIconColor ?? colors.primaryText,
                }}
              >
                ×
              </Text>
            </Pressable>
          )}
        </View>
      ))}
      <TextInput
        {...props}
        ref={ref}
        value={draft}
        editable={!locked}
        placeholderTextColor={
          placeholderColor ?? placeholderTextColor ?? colors.textMuted
        }
        returnKeyType={props.returnKeyType ?? "done"}
        submitBehavior="submit"
        style={{
          flexGrow: 1,
          flexBasis: 72,
          minWidth: 0,
          minHeight: 26,
          padding: 0,
          fontSize,
          color: textColor ?? colors.text,
          ...(Platform.OS === "web" ? { outlineStyle: "none" as never } : {}),
        }}
        onFocus={(
          event: Parameters<NonNullable<TextInputProps["onFocus"]>>[0],
        ) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(
          event: Parameters<NonNullable<TextInputProps["onBlur"]>>[0],
        ) => {
          setFocused(false);
          onBlur?.(event);
        }}
        onChangeText={(text: string) => {
          currentDraft.current = text;
          setDraft(text);
          onChangeText?.(text);
        }}
        onSubmitEditing={(
          event: Parameters<NonNullable<TextInputProps["onSubmitEditing"]>>[0],
        ) => {
          if (!locked) {
            const next = addChip(chips, currentDraft.current);
            if (next) update(next);
            currentDraft.current = "";
            setDraft("");
          }
          onSubmitEditing?.(event);
        }}
      />
    </View>
  );
});
