import { useState } from 'react';
import { Link, router } from 'expo-router';
import { View } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { useSignIn } from '@clerk/expo/legacy';
import { AuthShell } from '@/components/AuthShell';
import { Button } from '@/components/Button';
import { TextField } from '@/components/TextField';
import { Text } from '@/components/Text';

const emailSchema = z.object({ email: z.string().email('Email invalide') });
type EmailForm = z.infer<typeof emailSchema>;

export default function SignInScreen() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, getValues } = useForm<EmailForm>({
    defaultValues: { email: '' },
  });

  // Step 1 — request the email verification code.
  const onRequestCode = handleSubmit(async ({ email }) => {
    if (!isLoaded) return;
    setServerError(null);
    setLoading(true);
    try {
      await signIn.create({ strategy: 'email_code', identifier: email });
      setStep('code');
    } catch (e) {
      const err = e as { errors?: Array<{ message?: string }> };
      setServerError(err.errors?.[0]?.message ?? 'Impossible d' + 'envoyer le code.');
    } finally {
      setLoading(false);
    }
  });

  // Step 2 — verify the code and activate the session.
  const onVerify = async () => {
    if (!isLoaded) return;
    setServerError(null);
    setLoading(true);
    try {
      const res = await signIn.attemptFirstFactor({ strategy: 'email_code', code });
      if (res.status === 'complete') {
        await setActive({ session: res.createdSessionId });
        router.replace('/');
      } else {
        setServerError('Code invalide. Réessayez.');
      }
    } catch (e) {
      const err = e as { errors?: Array<{ message?: string }> };
      setServerError(err.errors?.[0]?.message ?? 'Code invalide. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      heading="Bon retour"
      subheading="Connectez-vous pour retrouver votre loubia et votre liste de courses."
      footer={
        <View className="flex-row items-center gap-1.5">
          <Text className="font-sans text-sm text-brand-ember/60">Pas encore de compte ?</Text>
          <Link href="/(auth)/sign-up" suppressHighlighting>
            <Text className="font-sans-semibold text-sm text-brand-tomato">Créer un compte</Text>
          </Link>
        </View>
      }
    >
      {serverError ? (
        <View className="mb-4 rounded-xl bg-red-50 px-4 py-3">
          <Text className="font-sans-medium text-sm text-red-600">{serverError}</Text>
        </View>
      ) : null}

      {step === 'email' ? (
        <View className="gap-5">
          <Controller
            control={control}
            name="email"
            rules={{ required: "L'email est requis" }}
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <TextField
                label="Adresse email"
                icon="mail-outline"
                placeholder="vous@exemple.com"
                value={value}
                onChangeText={onChange}
                error={error?.message}
                keyboardType="email-address"
                textContentType="emailAddress"
              />
            )}
          />
          <Button variant="primary" fullWidth loading={loading} onPress={onRequestCode} iconRight="arrow-forward">
            Envoyer le code
          </Button>
        </View>
      ) : (
        <View className="gap-5">
          <View>
            <TextField
              label="Code de vérification"
              icon="keypad-outline"
              placeholder="123456"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoFocus
            />
            <Text className="mt-2 font-sans text-xs text-brand-ember/50">
              Code envoyé à {getValues('email')}
            </Text>
          </View>
          <Button variant="primary" fullWidth loading={loading} onPress={onVerify}>
            Vérifier & se connecter
          </Button>
          <Button
            variant="ghost"
            onPress={() => {
              setStep('email');
              setCode('');
              setServerError(null);
            }}
          >
            Changer d'email
          </Button>
        </View>
      )}
    </AuthShell>
  );
}
