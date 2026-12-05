import {
  fetchBaseQuery,
  retry,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import {
  DOG_API_BASE_URL,
  MAX_RETRIES,
  REQUEST_TIMEOUT_MS,
} from '../../core/config/api';

const isRetryable = (error: FetchBaseQueryError): boolean => {
  if (typeof error.status === 'number') {
    return error.status === 408 || error.status === 429 || error.status >= 500;
  }
  return error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR';
};

/**
 * fetchBaseQuery + retry. RTK's default backoff is exponential with jitter
 * (~300ms * 2^attempt). 4xx and parse errors fail fast.
 */
export const dogApiBaseQuery = retry(
  fetchBaseQuery({ baseUrl: DOG_API_BASE_URL, timeout: REQUEST_TIMEOUT_MS }),
  {
    retryCondition: (error, _args, { attempt }) =>
      attempt <= MAX_RETRIES && isRetryable(error as FetchBaseQueryError),
  },
);

export const invalidPayloadError = (what: string): FetchBaseQueryError => ({
  status: 'CUSTOM_ERROR',
  error: `Unexpected response shape for ${what}`,
});
