/**
 * Jest configuration: jsdom environment, Babel transform, Less modules mapped to a class name proxy.
 */
module.exports = {
	testEnvironment: 'jsdom',
	roots: ['<rootDir>'],
	setupFilesAfterEnv: ['<rootDir>/jest/setupTests.ts'],
	moduleNameMapper: {
		'\\.less$': '<rootDir>/jest/styleMock.js'
	},
	globals: {
		API_BASE_URL: '/rest-api'
	},
	modulePathIgnorePatterns: ['<rootDir>/dist/'],
	testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
	collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/__tests__/**', '!src/index.tsx'],
	clearMocks: true
};
