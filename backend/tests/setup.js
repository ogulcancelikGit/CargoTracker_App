/**
 * Test Setup
 * Environment setup for Jest tests
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_for_testing_only';
process.env.DATABASE_URL = 'postgresql://postgres:password@localhost:5432/cargotracker_test';
process.env.USE_MOCK_DATA = 'true';

// Mock console for cleaner test output
global.console = {
  ...console,
  log: jest.fn(), // Mock console.log
  error: jest.fn(), // Mock console.error
  warn: jest.fn(), // Mock console.warn
};
