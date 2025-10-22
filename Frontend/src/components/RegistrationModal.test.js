import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import RegistrationModal from "./RegistrationModal";

jest.mock("../utils/handleLogin.js", () => ({
  loginUser: jest.fn(),
}));
jest.mock("../utils/apiFetch", () => ({
  apiFetch: jest.fn(),
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("RegistrationModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  it("should render registration modal and form fields", () => {
    // arrange
    // act
    render(<RegistrationModal />);
    // assert
    expect(screen.getByText(/Register to SmartClass/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/I am a/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Account/i })
    ).toBeInTheDocument();
  });

  it("should allow typing in all fields and selecting a role", () => {
    // arrange
    render(<RegistrationModal />);
    // act
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText(/I am a/i), {
      target: { value: "student" },
    });
    // assert
    expect(screen.getByLabelText(/Full Name/i).value).toBe("Test User");
    expect(screen.getByLabelText(/Username/i).value).toBe("testuser");
    expect(screen.getByLabelText(/Email Address/i).value).toBe(
      "test@example.com"
    );
    expect(screen.getByLabelText(/Password/i).value).toBe("password123");
    expect(screen.getByLabelText(/I am a/i).value).toBe("student");
  });

  it("should show error if registration fails", async () => {
    // arrange
    const { apiFetch } = require("../utils/apiFetch");
    apiFetch.mockResolvedValue({
      ok: false,
      headers: { get: () => "application/json" },
      json: async () => ({ message: "Registration failed!" }),
    });
    render(<RegistrationModal />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText(/I am a/i), {
      target: { value: "student" },
    });
    // act
    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));
    // assert
    await waitFor(() => {
      expect(screen.getByText(/Registration failed!/i)).toBeInTheDocument();
    });
  });

  it("should show error if registration throws", async () => {
    // arrange
    const { apiFetch } = require("../utils/apiFetch");
    apiFetch.mockRejectedValue(new Error("Network error"));
    render(<RegistrationModal />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText(/I am a/i), {
      target: { value: "student" },
    });
    // act
    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));
    // assert
    await waitFor(() => {
      expect(screen.getByText(/An error occurred/i)).toBeInTheDocument();
    });
  });

  it("should auto-login and navigate on successful registration", async () => {
    // arrange
    const { apiFetch } = require("../utils/apiFetch");
    const { loginUser } = require("../utils/handleLogin.js");
    apiFetch.mockResolvedValue({ ok: true });
    loginUser.mockResolvedValue({ destination: "/student-dashboard" });
    render(<RegistrationModal />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText(/I am a/i), {
      target: { value: "student" },
    });
    // act
    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));
    // assert
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
    });
  });

  it("should show login manually message if auto-login fails", async () => {
    // arrange
    const { apiFetch } = require("../utils/apiFetch");
    const { loginUser } = require("../utils/handleLogin.js");
    apiFetch.mockResolvedValue({ ok: true });
    loginUser.mockResolvedValue({ error: "Login failed" });
    render(<RegistrationModal />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByLabelText(/Username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: "password123" },
    });
    fireEvent.change(screen.getByLabelText(/I am a/i), {
      target: { value: "student" },
    });
    // act
    fireEvent.click(screen.getByRole("button", { name: /Create Account/i }));
    // assert
    await waitFor(() => {
      expect(
        screen.getByText(/Account created successfully! Login manually./i)
      ).toBeInTheDocument();
    });
  });
});
