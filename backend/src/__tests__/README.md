# Backend Tests

This directory contains unit tests for the backend application.

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

- `lib/` - Tests for library modules
  - `db.test.js` - Tests for database connection module
- `server.test.js` - Tests for the main server initialization

## Testing Framework

We use [Vitest](https://vitest.dev/) as our testing framework. It provides:
- Fast execution with native ES modules support
- Compatible API with Jest
- Built-in coverage reporting
- Watch mode for development

## Writing Tests

Tests should follow these conventions:
1. Use descriptive test names that explain the scenario
2. Follow the Arrange-Act-Assert pattern
3. Mock external dependencies appropriately
4. Test both success and failure cases
5. Include edge cases and boundary conditions

## Coverage

Run `npm run test:coverage` to generate a coverage report. The report will be available in the `coverage/` directory.