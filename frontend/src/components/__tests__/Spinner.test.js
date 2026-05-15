import React from "react";
import { render } from "@testing-library/react";
import Spinner from "../Spinner/Spinner";

describe("Spinner", () => {
    it("should render without errors", () => {
        const { getByTestId } = render(<Spinner />);
        const spinner = getByTestId("spinner");
        expect(spinner).toBeInTheDocument();
    });

    it("should have a loading spinner element", () => {
        const { getByTestId } = render(<Spinner />);
        const loadingSpinner = getByTestId("spinner").querySelector(".loadingSpinner");
        expect(loadingSpinner).toBeInTheDocument();
    });
});
