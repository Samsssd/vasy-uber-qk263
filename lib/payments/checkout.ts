import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

/**
 * Starts a Stripe Checkout session for the premium loubia recipe by calling
 * THIS project's backend (the device holds no Stripe secret key). The backend
 * returns a hosted Checkout { url } which we open in the system browser.
 *
 * The return deep links (`merci` / `annule`) are derived from the runtime scheme
 * via Linking.createURL — never hardcoded — so they work in Expo Go and in
 * standalone builds.
 *
 * @param productName  label shown on the Stripe Checkout page
 * @param amount        total in the smallest currency unit (5000 = 50,00 €)
 * @returns the Checkout URL (the caller opens it with WebBrowser.openBrowserAsync)
 */
export async function createCheckoutSession(opts: {
  productName: string;
  amount?: number;
  currency?: string;
}): Promise<string> {
  const amount = opts.amount ?? 5000; // 50,00 €
  const currency = opts.currency ?? 'EUR';

  // Sanitize the base URL: a trailing space or slash makes the fetch URL
  // malformed and CRASHES iOS native networking (a hard native crash).
  const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
  if (!apiUrl) throw new Error("L'URL du serveur est introuvable.");

  // Derive the return deep links from the runtime scheme.
  const successFull = Linking.createURL('merci');
  const cancelFull = Linking.createURL('annule');
  const scheme = successFull.split('://')[0];
  const successPath = successFull.split('://').slice(1).join('://');
  const cancelPath = cancelFull.split('://').slice(1).join('://');

  let res: Response;
  try {
    res = await fetch(`${apiUrl}/api/mobile/stripe/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-mobile-token': process.env.EXPO_PUBLIC_MOBILE_API_TOKEN ?? '',
      },
      body: JSON.stringify({
        appId: process.env.EXPO_PUBLIC_APP_ID,
        amount,
        currency,
        productName: opts.productName,
        scheme,
        successPath,
        cancelPath,
      }),
    });
  } catch {
    throw new Error('Connexion au serveur de paiement impossible. Vérifiez votre réseau.');
  }

  if (!res.ok) throw new Error('Le serveur de paiement a refusé la demande.');

  const json = (await res.json()) as { url?: string };
  if (!json.url || typeof json.url !== 'string') {
    throw new Error('Réponse de paiement invalide : aucune URL de paiement renvoyée.');
  }
  return json.url;
}

/** Convenience wrapper that creates the session and immediately opens it. */
export async function openStripeCheckout(opts: {
  productName: string;
  amount?: number;
  currency?: string;
}): Promise<void> {
  const url = await createCheckoutSession(opts);
  // NEVER pass an undefined url — createCheckoutSession throws first if missing.
  await WebBrowser.openBrowserAsync(url);
}
