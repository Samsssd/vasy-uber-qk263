import { type ComponentProps, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/Text';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends Omit<ComponentProps<typeof Pressable>, 'children'> {
  variant?: Variant;
  /** Leading icon name (Ionicons). */
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  children: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<Variant, { container: string; label: string }> = {
  primary: {
    container: 'bg-brand-tomato active:bg-brand-ember',
    label: 'text-brand-paper',
  },
  secondary: {
    container: 'bg-brand-sand active:bg-brand-sand/70 border border-brand-ember/15',
    label: 'text-brand-ember',
  },
  ghost: {
    container: 'bg-transparent active:bg-brand-sand/60',
    label: 'text-brand-tomato',
  },
};

/**
 * Branded button. Primary = solid tomato; secondary = sand surface with ember
 * text; ghost = transparent. Press dims + scales subtly via the active state.
 * Shows a spinner and disables interaction while `loading`.
 */
export function Button({
  variant = 'primary',
  icon,
  iconRight,
  children,
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const v = VARIANT_CLASSES[variant];

  return (
    <Pressable
      disabled={isDisabled}
      className={`flex-row items-center justify-center gap-2.5 rounded-2xl px-6 py-4 ${v.container} ${
        isDisabled ? 'opacity-40' : 'opacity-100'
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#FBF7F1' : '#6B2417'} size="small" />
      ) : (
        icon && <Ionicons name={icon} size={20} color={variant === 'primary' ? '#FBF7F1' : '#6B2417'} />
      )}
      <Text className={`font-sans-semibold text-base ${v.label}`}>{children}</Text>
      {!loading && iconRight && (
        <Ionicons name={iconRight} size={20} color={variant === 'primary' ? '#FBF7F1' : '#6B2417'} />
      )}
    </Pressable>
  );
}
