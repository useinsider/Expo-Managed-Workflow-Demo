import { insiderMock } from './insider';

// The partner constant is read at import, so a value exported in the developer's shell must not reach the tests.
delete process.env.EXPO_PUBLIC_INSIDER_PARTNER;

beforeEach(() => {
  jest.clearAllMocks();
  insiderMock.__reset();
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});
