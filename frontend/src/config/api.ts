/**
 * Typed HTTP client for the backend REST API. All requests go through here.
 */
import axios, { AxiosError } from 'axios';

import { ErrorResponse } from '../common/types';

/** Query parameters accepted by `get`. Undefined and empty values are not sent. */
export type QueryParams = Record<string, string | number | undefined>;

const client = axios.create({
	baseURL: API_BASE_URL,
	headers: { Accept: 'application/json' }
});

/**
 * Removes undefined and empty-string values so they do not appear in the query string.
 * @param params - Raw query parameters.
 * @returns Parameters with only meaningful values.
 */
const cleanParams = (params: QueryParams): Record<string, string | number> =>
	Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== '')) as Record<
		string,
		string | number
	>;

/**
 * Sends a GET request and returns the response body.
 * @param url - Path relative to the API base, from `services.ts`.
 * @param params - Optional query parameters.
 * @returns The parsed response body.
 */
export const get = async <T>(url: string, params: QueryParams = {}): Promise<T> => {
	const response = await client.get<T>(url, { params: cleanParams(params) });
	return response.data;
};

/**
 * Extracts a readable message from an API error.
 * @param error - Anything thrown by a request.
 * @returns The backend's error message if present, otherwise a generic message.
 */
export const getErrorMessage = (error: unknown): string => {
	const apiError = error as AxiosError<ErrorResponse>;
	return apiError?.response?.data?.message ?? apiError?.message ?? 'Unknown error';
};

const api = { get, getErrorMessage };

export default api;
