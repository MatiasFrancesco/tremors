import { render, screen } from "@testing-library/react";
import Home from "./page";

describe("Home", () => {
  it("renders an empty main landmark", () => {
    render(<Home />);

    expect(screen.getByRole("main")).toBeEmptyDOMElement();
  });
});
