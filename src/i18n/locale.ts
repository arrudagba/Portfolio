'use server';

import { cookies } from 'next/headers';

const COOKIE_NAME = 'NEXT_LOCALE';
// English is the default for everyone. The browser's language is deliberately not
// detected: another locale is only ever used after the user picks it themselves.
const defaultLocale = 'en';
const locales = ['en', 'pt-BR'];

export async function getUserLocale() {
    const cookieStore = await cookies();
    const locale = cookieStore.get(COOKIE_NAME)?.value;

    // The cookie is client-controlled and feeds a dynamic import in request.ts,
    // so only known locales are allowed through.
    return locale && locales.includes(locale) ? locale : defaultLocale;
}

export async function setUserLocale(locale: string) {
    if (!locales.includes(locale)) return;

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, locale, {
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
        sameSite: 'lax',
    });
}
