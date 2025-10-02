import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import LoginModal from "./LoginModal";

jest.mock("../utils/handleLogin.js", () => ({
  loginUser: jest.fn(),
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("LoginModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });
                                                                                                                                                                                                    
  it("should render login modal and form fields", () => {
    // arrange & act
    render(<LoginModal />);
    // assert
    expect(screen.getByText(/Login to SmartClass/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Remember me/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Login/i })).toBeInTheDocument();
  });

  it("should allow typing email and password and toggling remember me", () => {
    // arrange
    render(<LoginModal />);
    // act
    const emailInput = screen.getByPlaceholderText(/Enter email/i);
    const passwordInput = screen.getByPlaceholderText(/Password/i);
    const rememberMe = screen.getByLabelText(/Remember me/i);
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(rememberMe);
    // assert
    expect(emailInput.value).toBe("test@example.com");
    expect(passwordInput.value).toBe("password123");
    expect(rememberMe.checked).toBe(true);
  });

  it("should show error if loginUser returns error", async () => {
    // arrange
    const { loginUser } = require("../utils/handleLogin.js");
    loginUser.mockResolvedValue({ error: "Invalid credentials" });
    render(<LoginModal />);
    // act
    fireEvent.change(screen.getByPlaceholderText(/Enter email/i), { target: { value: "fail@example.com" } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: "badpass" } });
    fireEvent.click(screen.getByRole("button", { name: /Login/i }));
    // assert
    await waitFor(() => {
      expect(screen.getByText(/Invalid credentials/i)).toBeInTheDocument();
    });
  });

  it("should navigate to destination on successful login", async () => {
    // arrange
    const { loginUser } = require("../utils/handleLogin.js");
    loginUser.mockResolvedValue({ user: { base_role: "student" }, destination: "/student-dashboard" });
    render(<LoginModal />);
    // act
    fireEvent.change(screen.getByPlaceholderText(/Enter email/i), { target: { value: "student@example.com" } });
    fireEvent.change(screen.getByPlaceholderText(/Password/i), { target: { value: "goodpass" } });
    fireEvent.click(screen.getByRole("button", { name: /Login/i }));
    // assert
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
    });
  });

  it("should redirect if already logged in as student", () => {
    // arrange
    localStorage.setItem("user", JSON.stringify({ base_role: "student" }));
    // act
    render(<LoginModal />);
    // assert
    expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
  });

  it("should redirect if already logged in as professor", () => {
    // arrange
    localStorage.setItem("user", JSON.stringify({ base_role: "professor" }));
    // act
    render(<LoginModal />);
    // assert
    expect(mockNavigate).toHaveBeenCalledWith("/teacher-dashboard");
  });

  it("should redirect if already logged in as ta", () => {
    // arrange
    localStorage.setItem("user", JSON.stringify({ base_role: "ta" }));
    // act
    render(<LoginModal />);
    // assert
    expect(mockNavigate).toHaveBeenCalledWith("/ta-dashboard");
  });
});
