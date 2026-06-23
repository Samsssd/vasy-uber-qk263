import { type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenWrapperProps {
  children: ReactNode;
  /** Scroll the content in a ScrollView (default true). */
  scroll?: boolean;
  /** Extra padding around the screen content. */
  className?: string;
  /** Override the background (defaults to brand-cream). */
  background?: string;
}

/**
 * Consistent screen shell: full-height SafeAreaView on the brand-cream
 * background with horizontal padding. Pass `scroll` (default true) to wrap
 * content in a ScrollView; false renders a plain View (useful for FlatList
 * screens where the list itself scrolls).
 */
export function ScreenWrapper({
  children,
  scroll = true,
  className = '',
  background = 'bg-brand-cream',
}: ScreenWrapperProps) {
  const content = (
    <View className={`flex-1 px-6 ${className}`}>{children}</View>
  );

  return (
    <SafeAreaView className={`flex-1 ${background}`} edges={['top']}>
      {scroll ? (
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}
