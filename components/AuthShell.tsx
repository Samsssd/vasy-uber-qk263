import { type ReactNode } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/Text';

interface AuthShellProps {
  heading: string;
  subheading?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Shared brand shell for the auth screens. Anchors the VASY UBER wordmark with a
 * saffron accent, then renders a heading + the form body + an optional footer
 * (the sign-in ↔ sign-up switch link). Everything sits on the warm cream
 * background inside the safe area.
 */
export function AuthShell({ heading, subheading, children, footer }: AuthShellProps) {
  return (
    <SafeAreaView className="flex-1 bg-brand-cream" edges={['top']}>
      <View className="flex-1 px-6">
        {/* Brand wordmark */}
        <View className="pt-6">
          <View className="flex-row items-baseline">
            <Text className="font-sans-black text-3xl tracking-tight text-brand-cocoa">VASY</Text>
            <Text className="ml-2 font-sans-black text-3xl tracking-tight text-brand-tomato">UBER</Text>
          </View>
          <View className="mt-2 h-1 w-12 rounded-full bg-brand-saffron" />
          <Text className="mt-2 font-sans-medium text-xs uppercase tracking-widest text-brand-ember/50">
            La loubia comme à la maison
          </Text>
        </View>

        {/* Heading */}
        <View className="mt-10">
          <Text className="font-sans-bold text-2xl text-brand-cocoa">{heading}</Text>
          {subheading ? (
            <Text className="mt-2 font-sans text-sm leading-5 text-brand-ember/70">{subheading}</Text>
          ) : null}
        </View>

        {/* Form body */}
        <View className="mt-7">{children}</View>

        {/* Footer (switch link) */}
        {footer ? <View className="mt-8 items-center">{footer}</View> : null}
      </View>
    </SafeAreaView>
  );
}
