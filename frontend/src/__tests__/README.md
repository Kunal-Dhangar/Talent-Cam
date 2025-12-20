# Frontend Tests

This directory contains unit and integration tests for the React frontend application.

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

- `App.test.jsx` - Tests for the main App component
- `main.test.jsx` - Tests for the application bootstrap and initialization
- `setup.js` - Global test configuration and setup

## Testing Framework

We use the following testing stack:
- [Vitest](https://vitest.dev/) - Test runner and framework
- [React Testing Library](https://testing-library.com/react) - React component testing utilities
- [jest-dom](https://github.com/testing-library/jest-dom) - Custom DOM matchers
- [user-event](https://testing-library.com/docs/user-event/intro/) - User interaction simulation

## Writing Tests

Tests should follow these conventions:
1. Use Testing Library's query methods (getByRole, getByText, etc.)
2. Test user behavior, not implementation details
3. Mock external dependencies (like Clerk components)
4. Test accessibility (use semantic queries)
5. Include both happy paths and error scenarios

## Best Practices

- **Query Priority**: Use `getByRole` > `getByLabelText` > `getByText` > `getByTestId`
- **User Interactions**: Use `userEvent` for simulating user actions
- **Async Operations**: Use `waitFor` and `findBy` queries for async updates
- **Accessibility**: Ensure components are accessible by testing with semantic queries

## Coverage

Run `npm run test:coverage` to generate a coverage report. The report will be available in the `coverage/` directory.