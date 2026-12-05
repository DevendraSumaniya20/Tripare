// shortcut: hardcoded instead of read from .env; bare RN needs react-native-config to load .env, add it when a second environment exists.
export const DOG_API_BASE_URL = 'https://dogapi.dog/api/v2';

/** 283 breeds / 48 = 6 pages. The API default is 30/page (10 pages). */
export const BREEDS_PAGE_SIZE = 48;

export const REQUEST_TIMEOUT_MS = 15_000;

/** Retries after the first attempt, for network errors, 408, 429 and 5xx only. */
export const MAX_RETRIES = 3;
