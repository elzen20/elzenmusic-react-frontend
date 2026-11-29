import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { analytics, logEvent } from "../js/firebase";
import LaurelMuseLanding from "./LaurelMuseLanding";

jest.mock("../js/firebase", () => ({
  analytics: {},
  logEvent: jest.fn(),
}));

const releaseTime = new Date("2027-01-22T00:00:00-06:00").getTime();

function renderLanding() {
  return render(
    <MemoryRouter>
      <LaurelMuseLanding />
    </MemoryRouter>
  );
}

beforeEach(() => {
  logEvent.mockClear();
  jest.useFakeTimers();
  window.matchMedia = jest.fn((query) => ({
    matches: false,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
});

test("records a visit and pre-save click without counting countdown updates as visits", () => {
  jest.setSystemTime(releaseTime - 10000);
  renderLanding();

  expect(logEvent).toHaveBeenCalledTimes(1);
  expect(logEvent).toHaveBeenCalledWith(analytics, "laurel_muse_view");

  act(() => jest.advanceTimersByTime(1000));
  expect(logEvent).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole("link", { name: "Pre-save en Spotify" }), {
    ctrlKey: true,
  });
  expect(logEvent).toHaveBeenCalledWith(analytics, "laurel_muse_presave_click");
});

test("records a listening click separately after release", () => {
  jest.setSystemTime(releaseTime);
  renderLanding();

  fireEvent.click(screen.getByRole("link", { name: "Escuchar Laurel Muse" }), {
    ctrlKey: true,
  });
  expect(logEvent).toHaveBeenCalledWith(analytics, "laurel_muse_listen_click");
  expect(logEvent).not.toHaveBeenCalledWith(analytics, "laurel_muse_presave_click");
});

afterEach(() => {
  jest.useRealTimers();
});

test("counts down in the configured time zone and switches the link after release", () => {
  jest.setSystemTime(releaseTime - 2000);
  renderLanding();

  expect(screen.getByText("02")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Pre-save en Spotify" }))
    .toHaveAttribute("href", "https://push.fm/ps/n3dll7o3");

  act(() => jest.advanceTimersByTime(2000));

  expect(screen.getByText("Ya disponible")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Escuchar Laurel Muse" }))
    .toHaveAttribute("href", "https://push.fm/ps/n3dll7o3");
  expect(screen.queryByLabelText("Tiempo restante para el lanzamiento"))
    .not.toBeInTheDocument();
});

test("uses the mobile video and a still image when reduced motion is requested", () => {
  jest.setSystemTime(releaseTime - 86400000);
  window.matchMedia = jest.fn((query) => ({
    matches: query === "(max-width: 700px)",
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));

  const { container, unmount } = renderLanding();
  expect(container.querySelector("video")).toHaveAttribute(
    "src",
    expect.stringContaining("laurel-muse-mobile.mp4")
  );
  unmount();

  window.matchMedia = jest.fn((query) => ({
    matches: query === "(prefers-reduced-motion: reduce)",
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  const reduced = renderLanding();
  expect(reduced.container.querySelector("video")).not.toBeInTheDocument();
  expect(reduced.container.querySelector(".laurel-background"))
    .toHaveStyle({ backgroundImage: expect.stringContaining("laurel-muse-desktop.jpg") });
});
