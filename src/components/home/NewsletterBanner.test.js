import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../js/firebase";
import NewsletterBanner from "./NewsletterBanner";

jest.mock("../../js/firebase", () => ({ db: {} }));
jest.mock("firebase/firestore", () => ({
  addDoc: jest.fn(),
  collection: jest.fn(),
  serverTimestamp: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  window.matchMedia = jest.fn(() => ({
    matches: false,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  delete process.env.REACT_APP_NEWSLETTER_ENABLED;
  delete process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY;
});

afterEach(() => {
  delete process.env.REACT_APP_NEWSLETTER_ENABLED;
  delete process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY;
});

function renderBanner() {
  return render(<MemoryRouter><NewsletterBanner /></MemoryRouter>);
}

test("keeps subscriptions unavailable by default", () => {
  renderBanner();
  expect(screen.getByText("Las suscripciones aún no están disponibles.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Me quiero suscribir" })).toBeDisabled();
  expect(addDoc).not.toHaveBeenCalled();
});

test("keeps subscriptions disabled if App Check is not configured", () => {
  process.env.REACT_APP_NEWSLETTER_ENABLED = "true";
  renderBanner();
  expect(screen.getByRole("button", { name: "Me quiero suscribir" })).toBeDisabled();
});

test("saves an explicitly consented subscription when enabled", async () => {
  process.env.REACT_APP_NEWSLETTER_ENABLED = "true";
  process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY = "test-site-key";
  const subscribers = {};
  const timestamp = {};
  collection.mockReturnValue(subscribers);
  serverTimestamp.mockReturnValue(timestamp);
  addDoc.mockResolvedValue({});
  renderBanner();

  fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "fan@example.com" } });
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(screen.getByRole("button", { name: "Me quiero suscribir" }).closest("form"));

  await screen.findByText("¡Gracias por suscribirte!");
  expect(collection).toHaveBeenCalledWith(db, "newsletter_subscribers");
  expect(addDoc).toHaveBeenCalledWith(subscribers, {
    email: "fan@example.com",
    consent: true,
    consentVersion: "newsletter-v1",
    source: "website",
    createdAt: timestamp,
  });
  expect(screen.getByLabelText("Correo electrónico")).toHaveValue("");
});

test("requires consent and reports database errors", async () => {
  process.env.REACT_APP_NEWSLETTER_ENABLED = "true";
  process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY = "test-site-key";
  const errorLog = jest.spyOn(console, "error").mockImplementation(() => {});
  addDoc.mockRejectedValue(new Error("permission-denied"));
  renderBanner();

  fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "fan@example.com" } });
  const form = screen.getByRole("button", { name: "Me quiero suscribir" }).closest("form");
  fireEvent.submit(form);
  expect(addDoc).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.submit(form);
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("No pudimos guardar tu correo"));
  expect(screen.getByLabelText("Correo electrónico")).toHaveValue("fan@example.com");
  errorLog.mockRestore();
});
