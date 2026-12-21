/**
 * Test helpers to answer requests captured by jest-mock-axios.
 */
import mockAxios from 'jest-mock-axios';

import { ErrorResponse } from '../common/types';

/**
 * Builds an axios-like response object for `mockAxios.mockResponse`.
 * @param data - Response body.
 * @param status - HTTP status code.
 * @returns A response object.
 */
export const mockResponse = <T>(data: T, status = 200): { data: T; status: number; statusText: string } => ({
	data,
	status,
	statusText: status === 200 ? 'OK' : 'Error'
});

/**
 * Answers the most recent GET request to a URL with a body.
 * @param url - Request URL as passed to axios (relative to the API base).
 * @param data - Response body.
 * @returns Nothing.
 */
export const respondTo = <T>(url: string, data: T): void => {
	mockAxios.mockResponseFor({ url }, mockResponse(data));
};

/**
 * Fails the most recent GET request to a URL with an API error body.
 * @param url - Request URL as passed to axios.
 * @param status - HTTP status code.
 * @param message - Error message returned by the backend.
 * @returns Nothing.
 */
export const failRequest = (url: string, status: number, message: string): void => {
	const body: ErrorResponse = { status, error: 'Error', message, path: url, timestamp: '2026-01-01T00:00:00Z' };
	mockAxios.mockError({ message: `Request failed with status code ${status}`, response: { status, data: body } });
};
