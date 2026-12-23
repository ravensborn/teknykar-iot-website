import { getRequestConfig } from 'next-intl/server'

import messages from '../messages/en.json'

// The site is in English only, so its addresses carry no language.
export default getRequestConfig(async () => ({ locale: 'en', messages }))
