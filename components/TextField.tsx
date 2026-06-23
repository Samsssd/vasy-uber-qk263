import { forwardRef, useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { Ionicons, type Ionicons as IoniconsType } from '@expo/vector-icons';
import { Text } from '@/components/Text';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof IoniconsType.glyphMap;
}

/**
 * Branded text input: a white pill with an optional leading icon and a focus
 * ring that warms to brand-tomato. Forwards its ref so it plugs straight into
 * react-hook-form's Controller. Shows an error caption when `error` is set.
 */
export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, error, icon, className = '', onFocus, onBlur, ...props },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const borderClass = focused
    ? 'border-brand-tomato'
    : error
      ? 'border-red-400'
      : 'border-brand-sand';

  return (
    <View className="w-full">
      {label ? (
        <Text className="mb-2 font-sans-medium text-sm text-brand-ember/80">{label}</Text>
      ) : null}
      <View
        className={`flex-row items-center gap-3 rounded-2xl border-2 bg-brand-paper px-4 py-3.5 ${borderClass}`}
      >
        {icon ? (
          <Ionicons name={icon} size={20} color={focused ? '#BC3B2C' : '#6B2417'} />
        ) : null}
        <TextInput
          ref={ref}
          placeholderTextColor="#B89B82"
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className={`flex-1 font-sans text-base text-brand-cocoa ${className}`}
          {...props}
        />
      </View>
      {error ? (
        <Text className="mt-1.5 font-sans text-xs text-red-500">{error}</Text>
      ) : null}
    </View>
  );
});
