import type { FieldFocusStyle } from "@akin2unde/flowui-core";
import React, {
  forwardRef,
  type PropsWithChildren,
  type ReactNode,
  useRef,
  useState,
} from "react";
import {
  Clipboard,
  Platform,
  Switch as RNSwitch,
  type StyleProp,
  type TextStyle,
  type TextInputProps,
  type TextInput as NativeTextInput,
  type ViewStyle,
  type ViewProps,
} from "react-native";
import { Pressable, Text as RNText, TextInput, View } from "./nativewind";
import { useFlowUITheme } from "./theme";
import { HStack, Text, VStack } from "./primitives";

type ClassName = { className?: string };

// React Native Web supports the CSS value "none" for outlineStyle.
const webInputFocus =
  Platform.OS === "web"
    ? ({ outlineStyle: "none" } as unknown as TextStyle)
    : undefined;

export interface FormGroupProps
  extends PropsWithChildren, ViewProps, ClassName {
  title?: string;
  description?: string;
  error?: string;
  titleStyle?: StyleProp<TextStyle>;
  descriptionStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
}

export function FormGroup({
  title,
  description,
  error,
  children,
  className,
  style,
  titleStyle,
  descriptionStyle,
  errorStyle,
  ...props
}: FormGroupProps) {
  const { colors, theme } = useFlowUITheme();
  return (
    <View
      accessibilityRole="summary"
      className={`gap-4 border p-4 ${className ?? ""}`}
      style={[
        {
          borderColor: error ? colors.danger : colors.border,
          borderRadius: theme.radius.lg,
          backgroundColor: colors.surface,
        },
        style,
      ]}
      {...props}
    >
      {title || description ? (
        <VStack className="gap-1">
          {title ? (
            <Text className="text-lg font-bold" style={titleStyle}>
              {title}
            </Text>
          ) : null}
          {description ? (
            <Text muted style={descriptionStyle}>
              {description}
            </Text>
          ) : null}
        </VStack>
      ) : null}
      {children}
      {error ? (
        <Text style={[{ color: colors.danger }, errorStyle]}>{error}</Text>
      ) : null}
    </View>
  );
}

export interface FormFieldProps extends PropsWithChildren {
  label?: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  helpTextStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
}

export function FormField({
  label,
  helpText,
  error,
  required,
  className,
  children,
  style,
  labelStyle,
  helpTextStyle,
  errorStyle,
}: FormFieldProps) {
  const { colors } = useFlowUITheme();
  return (
    <VStack className={`gap-1.5 ${className ?? ""}`} style={style}>
      {label ? (
        <RNText style={[{ color: colors.text, fontWeight: "600" }, labelStyle]}>
          {label}
          {required ? (
            <RNText style={{ color: colors.danger }}> *</RNText>
          ) : null}
        </RNText>
      ) : null}
      {children}
      {error ? (
        <RNText style={[{ color: colors.danger, fontSize: 12 }, errorStyle]}>
          {error}
        </RNText>
      ) : helpText ? (
        <RNText
          style={[{ color: colors.textMuted, fontSize: 12 }, helpTextStyle]}
        >
          {helpText}
        </RNText>
      ) : null}
    </VStack>
  );
}

export interface InputProps extends TextInputProps, ClassName {
  showCopy?: boolean;
  min?: number;
  max?: number;
  step?: number;
  minLength?: number;
  backgroundColor?: string;
  textColor?: string;
  onValueChange?: (value: string) => void;
  onValidationChange?: (valid: boolean, message?: string) => void;

  invalid?: boolean;
  focusStyle?: FieldFocusStyle;
}

export const Input = forwardRef<NativeTextInput, InputProps>(function Input(
  {
    showCopy = false,
    min,
    max,
    step,
    minLength,
    backgroundColor,
    textColor,
    onValidationChange,
    className,
    invalid,
    style,
    focusStyle,
    onFocus,
    onBlur,
    onChangeText,
    onValueChange,
    ...props
  }: InputProps,
  ref,
) {
  const currentText = useRef(props.value ?? props.defaultValue ?? "");
  const { colors, theme } = useFlowUITheme();
  const [focused, setFocused] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState("");
  const appearance = focusStyle ?? theme.focusStyle ?? "border";
  const control = (
    <TextInput
      ref={ref}
      className={`border px-3 ${className ?? ""}`}
      placeholderTextColor={colors.textMuted}
      style={[
        {
          minHeight: theme.components.inputHeight,
          borderColor: invalid
            ? colors.danger
            : focused && appearance !== "none"
              ? colors.textMuted
              : colors.border,
          shadowColor:
            focused && appearance === "ring" ? colors.primary : undefined,
          shadowOpacity: focused && appearance === "ring" ? 0.22 : undefined,
          shadowRadius: focused && appearance === "ring" ? 2 : undefined,
          borderRadius: theme.components.controlRadius,
          backgroundColor: backgroundColor ?? colors.surface,
          color: textColor ?? colors.text,
        },
        webInputFocus,
        style,
        showCopy && !props.secureTextEntry && { paddingRight: 40 },
      ]}
      {...props}
      onChangeText={(text: string) => {
        currentText.current = text;
        if (copyFeedback) setCopyFeedback("");
        onChangeText?.(text);
        onValueChange?.(text);
      }}
      onFocus={(
        event: Parameters<NonNullable<TextInputProps["onFocus"]>>[0],
      ) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event: Parameters<NonNullable<TextInputProps["onBlur"]>>[0]) => {
        setFocused(false);
        const text = props.value ?? currentText.current;
        const number = Number(text);
        const numeric =
          min !== undefined || max !== undefined || step !== undefined;
        const stepBase = min ?? 0;
        const remainder =
          step && step > 0
            ? Math.abs(
                (number - stepBase) / step -
                  Math.round((number - stepBase) / step),
              )
            : 0;
        const valid =
          (!minLength || text.length >= minLength) &&
          (!numeric ||
            text === "" ||
            (Number.isFinite(number) &&
              (min === undefined || number >= min) &&
              (max === undefined || number <= max) &&
              remainder < 1e-8));
        onValidationChange?.(
          valid,
          valid ? undefined : "The value does not meet the configured limits.",
        );
        onBlur?.(event);
      }}
    />
  );
  if (!showCopy || props.secureTextEntry) return control;
  return (
    <View style={{ position: "relative" }}>
      {control}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copyFeedback || "Copy"}
        style={{
          position: "absolute",
          right: 8,
          top: 4,
          padding: 6,
          backgroundColor: colors.surface,
        }}
        onPress={async () => {
          const value = props.value ?? currentText.current;
          if (!value) return;
          try {
            if (Platform.OS === "web")
              await navigator.clipboard.writeText(value);
            else Clipboard.setString(value);
            setCopyFeedback("Copied");
          } catch {
            setCopyFeedback("Copy unavailable");
          }
        }}
      >
        <RNText accessibilityLiveRegion="polite">
          {copyFeedback === "Copied" ? "✓" : "▢"}
        </RNText>
      </Pressable>
    </View>
  );
});

export interface PasswordInputProps extends InputProps {
  showLabel?: string;
  hideLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
  toggleStyle?: StyleProp<ViewStyle>;
  toggleTextStyle?: StyleProp<TextStyle>;
}

export const PasswordInput = forwardRef<NativeTextInput, PasswordInputProps>(
  function PasswordInput(
    {
      showLabel = "Show",
      hideLabel = "Hide",
      containerStyle,
      toggleStyle,
      toggleTextStyle,
      ...props
    }: PasswordInputProps,
    ref,
  ) {
    const [visible, setVisible] = useState(false);
    const { colors } = useFlowUITheme();
    return (
      <View className="relative justify-center" style={containerStyle}>
        <Input
          ref={ref}
          secureTextEntry={!visible}
          className="pr-16"
          {...props}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? hideLabel : showLabel}
          className="absolute right-3 p-2"
          style={toggleStyle}
          onPress={() => setVisible((current) => !current)}
        >
          <RNText
            style={[
              { color: colors.primary, fontWeight: "600" },
              toggleTextStyle,
            ]}
          >
            {visible ? hideLabel : showLabel}
          </RNText>
        </Pressable>
      </View>
    );
  },
);

export function SearchInput(props: InputProps) {
  return <Input accessibilityRole="search" returnKeyType="search" {...props} />;
}

export const TextArea = forwardRef<NativeTextInput, InputProps>(
  function TextArea({ style, ...props }, ref) {
    return (
      <Input
        ref={ref}
        multiline
        textAlignVertical="top"
        style={[{ minHeight: 110, paddingTop: 12 }, style]}
        {...props}
      />
    );
  },
);

export interface RestrictedInputProps extends InputProps {
  onValueChange?: (value: string) => void;
}

export function NumberInput({
  onValueChange,
  onChangeText,
  ...props
}: RestrictedInputProps) {
  return (
    <Input
      keyboardType="decimal-pad"
      onChangeText={(value) => {
        const next = value.replace(/[^0-9.-]/g, "");
        onChangeText?.(next);
        onValueChange?.(next);
      }}
      {...props}
    />
  );
}

export function MoneyInput({
  onValueChange,
  onChangeText,
  width,
  style,
  ...props
}: RestrictedInputProps & { width?: TextStyle["width"] | "full" }) {
  return (
    <Input
      keyboardType="decimal-pad"
      style={[
        width === undefined
          ? undefined
          : { width: width === "full" ? "100%" : width },
        style,
      ]}
      onChangeText={(value) => {
        const cleaned = value.replace(/[^0-9.]/g, "");
        const [whole = "", ...decimal] = cleaned.split(".");
        const next =
          decimal.length > 0
            ? `${whole}.${decimal.join("").slice(0, 2)}`
            : whole;
        onChangeText?.(next);
        onValueChange?.(next);
      }}
      {...props}
    />
  );
}

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onValueChange?: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  indicatorStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  checkmarkStyle?: StyleProp<TextStyle>;
}

export function Checkbox({
  checked,
  onCheckedChange,
  onValueChange,
  label,
  disabled,
  className,
  style,
  indicatorStyle,
  labelStyle,
  checkmarkStyle,
}: CheckboxProps) {
  const { colors, theme } = useFlowUITheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => {
        onCheckedChange?.(!checked);
        onValueChange?.(!checked);
      }}
      className={`flex-row items-center gap-3 ${className ?? ""}`}
      style={[{ opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View
        className="h-6 w-6 items-center justify-center border"
        style={[
          {
            borderRadius: theme.radius.sm,
            borderColor: checked ? colors.primary : colors.border,
            backgroundColor: checked ? colors.primary : "transparent",
          },
          indicatorStyle,
        ]}
      >
        {checked ? (
          <RNText style={[{ color: colors.primaryText }, checkmarkStyle]}>
            ✓
          </RNText>
        ) : null}
      </View>
      {typeof label === "string" || typeof label === "number" ? (
        <Text style={labelStyle}>{label}</Text>
      ) : (
        label
      )}
    </Pressable>
  );
}

export interface RadioOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value?: string | number;
  onValueChange?: (value: string | number) => void;
  horizontal?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  optionStyle?: StyleProp<ViewStyle>;
  indicatorStyle?: StyleProp<ViewStyle>;
  selectedIndicatorStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export function RadioGroup({
  options,
  value,
  onValueChange,
  horizontal,
  className,
  style,
  optionStyle,
  indicatorStyle,
  selectedIndicatorStyle,
  labelStyle,
}: RadioGroupProps) {
  const { colors, theme } = useFlowUITheme();
  const Container = horizontal ? HStack : VStack;
  return (
    <Container
      accessibilityRole="radiogroup"
      className={`gap-3 ${className ?? ""}`}
      style={style}
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: option.disabled }}
            disabled={option.disabled}
            onPress={() => onValueChange?.(option.value)}
            className="flex-row items-center gap-2"
            style={[{ opacity: option.disabled ? 0.5 : 1 }, optionStyle]}
          >
            <View
              className="h-6 w-6 items-center justify-center border"
              style={[
                {
                  borderRadius: theme.radius.full,
                  borderColor: colors.primary,
                },
                indicatorStyle,
              ]}
            >
              {checked ? (
                <View
                  className="h-3 w-3"
                  style={[
                    {
                      borderRadius: theme.radius.full,
                      backgroundColor: colors.primary,
                    },
                    selectedIndicatorStyle,
                  ]}
                />
              ) : null}
            </View>
            <Text style={labelStyle}>{option.label}</Text>
          </Pressable>
        );
      })}
    </Container>
  );
}

export interface SwitchProps {
  showIcon?: boolean;
  onIcon?: string;
  offIcon?: string;
  value: boolean;
  onValueChange?: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  switchStyle?: StyleProp<ViewStyle>;
}

export function Switch({
  value,
  onValueChange,
  label,
  disabled,
  className,
  style,
  labelStyle,
  switchStyle,
  showIcon = true,
  onIcon = "✓",
  offIcon = "×",
}: SwitchProps) {
  const { colors } = useFlowUITheme();
  return (
    <HStack
      className={`items-center justify-between gap-3 ${className ?? ""}`}
      style={style}
    >
      {label ? <Text style={labelStyle}>{label}</Text> : null}
      {showIcon ? (
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={label}
          accessibilityState={{ checked: value, disabled }}
          disabled={disabled}
          onPress={() => onValueChange?.(!value)}
          style={[
            {
              width: 46,
              height: 26,
              borderRadius: 13,
              padding: 3,
              alignItems: value ? "flex-end" : "flex-start",
              backgroundColor: value ? colors.primary : "#64748b",
              opacity: disabled ? 0.5 : 1,
            },
            switchStyle,
          ]}
        >
          <View
            style={{
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: "#fff",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <RNText
              style={{
                color: value ? colors.primary : "#475569",
                fontWeight: "700",
              }}
            >
              {value ? onIcon : offIcon}
            </RNText>
          </View>
        </Pressable>
      ) : (
        <RNSwitch
          disabled={disabled}
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          style={switchStyle}
        />
      )}
    </HStack>
  );
}

export interface OTPInputProps extends Omit<
  InputProps,
  "value" | "onChangeText"
> {
  value: string;
  length?: number;
  onValueChange?: (value: string) => void;
}

export function OTPInput({
  value,
  length = 6,
  onValueChange,
  style,
  ...props
}: OTPInputProps) {
  return (
    <Input
      value={value}
      maxLength={length}
      keyboardType="number-pad"
      textContentType="oneTimeCode"
      autoComplete="sms-otp"
      onChangeText={(next) => onValueChange?.(next.replace(/\D/g, ""))}
      style={[{ letterSpacing: 14, textAlign: "center", fontSize: 20 }, style]}
      {...props}
    />
  );
}

export interface PhoneInputProps {
  countryCode: string;
  number: string;
  onCountryCodeChange?: (value: string) => void;
  onNumberChange?: (value: string) => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
  countryInputStyle?: StyleProp<TextStyle>;
  numberInputStyle?: StyleProp<TextStyle>;
}

export function PhoneInput({
  countryCode,
  number,
  onCountryCodeChange,
  onNumberChange,
  className,
  style,
  countryInputStyle,
  numberInputStyle,
}: PhoneInputProps) {
  return (
    <HStack className={`gap-2 ${className ?? ""}`} style={style}>
      <Input
        accessibilityLabel="Country calling code"
        value={countryCode}
        onChangeText={onCountryCodeChange}
        keyboardType="phone-pad"
        className="w-24"
        style={countryInputStyle}
      />
      <Input
        accessibilityLabel="Phone number"
        value={number}
        onChangeText={onNumberChange}
        keyboardType="phone-pad"
        className="flex-1"
        style={numberInputStyle}
      />
    </HStack>
  );
}
