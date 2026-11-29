import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppRoutes from "./routes";

jest.mock("./js/firebase", () => ({
  analytics: {},
  logEvent: jest.fn(),
  db: {},
}));

beforeEach(() => {
  window.matchMedia = jest.fn(() => ({
    matches: false,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
});

test.each(["/spotify-gate", "/red-ocean", "/red-ocean/"])(
  "shows the Red Ocean campaign without the site layout at %s",
  (path) => {
    const { container } = render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("Escucha Red Ocean")).toBeInTheDocument();
    expect(container.querySelector(".Header")).not.toBeInTheDocument();
    expect(document.title).toContain("Red Ocean");
    expect(document.head.querySelector('link[rel="canonical"]'))
      .toHaveAttribute("href", "https://elzenmusic.com/red-ocean");
    expect(document.head.querySelector('meta[name="robots"]'))
      .toHaveAttribute("content", path === "/spotify-gate" ? "noindex, follow" : "index, follow");
  }
);

test.each(["/", "/laurel-muse", "/laurel-muse/"])(
  "shows Laurel Muse without the site layout at %s",
  (path) => {
    const { container } = render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Laurel Muse" })).toBeInTheDocument();
    expect(container.querySelector(".Header")).not.toBeInTheDocument();
    expect(document.title).toContain("Laurel Muse");
    expect(document.head.querySelector('link[rel="canonical"]'))
      .toHaveAttribute("href", "https://elzenmusic.com/");
    expect(document.head.querySelector('meta[property="og:image"]'))
      .toHaveAttribute("content", "https://elzenmusic.com/images/covers/laurel-muse.jpg");
  }
);
