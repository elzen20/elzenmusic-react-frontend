const mockApp = {};
const mockProvider = {};

jest.mock("firebase/app", () => ({ initializeApp: jest.fn(() => mockApp) }));
jest.mock("firebase/firestore", () => ({ getFirestore: jest.fn(() => ({})) }));
jest.mock("firebase/analytics", () => ({
  getAnalytics: jest.fn(() => ({})),
  logEvent: jest.fn(),
}));
jest.mock("firebase/app-check", () => ({
  initializeAppCheck: jest.fn(),
  ReCaptchaEnterpriseProvider: jest.fn(() => mockProvider),
}));

beforeEach(() => {
  jest.resetModules();
  jest.clearAllMocks();
  delete process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY;
  delete process.env.REACT_APP_NEWSLETTER_ENABLED;
});

afterEach(() => {
  delete process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY;
  delete process.env.REACT_APP_NEWSLETTER_ENABLED;
});

test("initializes App Check before Firestore when the site key is configured", () => {
  process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY = "test-site-key";
  jest.isolateModules(() => {
    require("./firebase");
    const check = require("firebase/app-check");
    const firestore = require("firebase/firestore");
    expect(check.ReCaptchaEnterpriseProvider).toHaveBeenCalledWith("test-site-key");
    expect(check.initializeAppCheck).toHaveBeenCalledWith(mockApp, {
      provider: mockProvider,
      isTokenAutoRefreshEnabled: true,
    });
    expect(check.initializeAppCheck.mock.invocationCallOrder[0])
      .toBeLessThan(firestore.getFirestore.mock.invocationCallOrder[0]);
  });
});

test("leaves App Check uninitialized without a key", () => {
  jest.isolateModules(() => {
    require("./firebase");
    expect(require("firebase/app-check").initializeAppCheck).not.toHaveBeenCalled();
  });
});
