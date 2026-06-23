import { type ReactNode } from 'react';
import { View } from 'react-native';
import { Ionicons, type Ionicons as IoniconsType } from '@expo/vector-icons';
import { Text } from '@/components/Text';
import { Button } from '@/components/Button';

interface EmptyStateProps {
  icon: keyof typeof IoniconsType.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

/**
 * Tasteful empty state: a soft sand disc with an icon, a title, optional
 * supporting text, and an optional primary CTA. Used for empty shopping lists,
 * missing recipe data, etc.
 */
export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  children,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-6 py-16">
      <View className="mb-6 h-20 w-20 items-center justify-center rounded-full bg-brand-sand">
        <Ionicons name={icon} size={34} color="#6B2417" />
      </View>
      <Text className="text-center font-sans-bold text-xl text-brand-cocoa">{title}</Text>
      {message ? (
        <Text className="mt-2 max-w-xs text-center font-sans text-sm leading-5 text-brand-ember/70">
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <View className="mt-6 w-full max-w-xs">
          <Button variant="primary" fullWidth onPress={onAction}>
            {actionLabel}
          </Button>
        </View>
      ) : null}
      {children}
    </View>
  );
}
