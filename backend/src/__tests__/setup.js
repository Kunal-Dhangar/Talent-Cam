import { vi } from 'vitest';

// Global test setup
global.console = {
  ...console,
  log: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
  debug: vi.fn(),
};

// Reset all mocks after each test
afterEach(() => {
  vi.clearAllMocks();
});