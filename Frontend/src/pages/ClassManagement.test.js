import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ClassManagement from './ClassManagement';

jest.mock('../components/Navbar', () => () => <nav data-testid="navbar" />);
jest.mock('../components/LoginModal', () => () => <div data-testid="login-modal" />);

describe('ClassManagement', () => {
  it('renders navbar, class name, and default questions tab', () => {
    // arrange & act
    render(<ClassManagement />);
    // assert
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByText(/Class Name/i)).toBeInTheDocument();
    expect(screen.getByText(/Questions/i)).toBeInTheDocument();
    expect(screen.getByText(/What is the main benefit of using interactive learning/i)).toBeInTheDocument();
  });

  it('switches to Students tab and shows students content', () => {
    // arrange
    render(<ClassManagement />);
    // act
    const studentTabs = screen.getAllByRole('button', { name: /Students/i });
    fireEvent.click(studentTabs[1]);
    // assert
    expect(screen.getByText(/Students list goes here/i)).toBeInTheDocument();
  });

  it('switches to Materials tab and shows materials content', () => {
    // arrange
    render(<ClassManagement />);
    // act
    const materialTabs = screen.getAllByRole('button', { name: /Materials/i });
    fireEvent.click(materialTabs[1]);
    // assert
    expect(screen.getByText(/Uploaded materials go here/i)).toBeInTheDocument();
  });

  it('shows the LoginModal', () => {
    // arrange & act
    render(<ClassManagement />);
    // assert
    expect(screen.getByTestId('login-modal')).toBeInTheDocument();
  });

  it('shows Create Question button and modal trigger', () => {
    // arrange & act
    render(<ClassManagement />);
    // assert
    const createBtn = screen.getByRole('button', { name: /Create Question/i });
    expect(createBtn).toBeInTheDocument();
    expect(createBtn).toHaveAttribute('data-bs-toggle', 'modal');
    expect(createBtn).toHaveAttribute('data-bs-target', '#createQuestionModal');
  });

it('switches to Questions tab and shows questions content', () => {
    // arrange
    render(<ClassManagement />);
    // act
    const studentTabs = screen.getAllByRole('button', { name: /Students/i });
    fireEvent.click(studentTabs[1]);
    const questionTabs = screen.getAllByRole('button', { name: /Questions/i });
    fireEvent.click(questionTabs[0]);
    // assert
    expect(screen.getByText(/What is the main benefit of using interactive learning/i)).toBeInTheDocument();
  });
});
