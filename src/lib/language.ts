/**
 * Marks a text from the admin as English when it has no Kurdish or Arabic letters. A text that is not translated yet
 * is shown in English on the Kurdish and Arabic pages, and there it still has to run from left to right.
 */
export const textLanguage = (text: string) => (/[\u0600-\u06FF]/.test(text) ? {} : { lang: 'en', dir: 'ltr' as const })
