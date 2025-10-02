import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ForumSection from './ForumSection';

// Mock localStorage
beforeAll(() => {
  Storage.prototype.getItem = jest.fn((key) => {
    if (key === 'username') return 'TestUser';
    if (key === 'realName') return 'Test Real Name';
    if (key === 'id') return '123';
    return null;
  });
});

beforeEach(() => {
  // Mock fetch before each test
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve([]),
      ok: true,
    })
  );
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('ForumSection', () => {
  it('should render the forum header and post button', async () => {
    // act
    render(<ForumSection classId="test-class" />);
    // assert
    await screen.findByText(/Class Forum/i);
    expect(screen.getByText(/Class Forum/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Post Question/i })).toBeInTheDocument();
  });

  it('should show "No questions yet" when forumPosts is empty', async () => {
    // act
    render(<ForumSection classId="test-class" />);
    // assert
    await screen.findByText(/No questions yet/i);
    expect(screen.getByText(/No questions yet/i)).toBeInTheDocument();
  });

  it('should allow typing a question and toggling anonymous', () => {
    // act
    render(<ForumSection classId="test-class" />);
    const textarea = screen.getByPlaceholderText(/Ask a question/i);
    fireEvent.change(textarea, { target: { value: 'My test question?' } });
    const checkbox = screen.getByLabelText(/Post as Anonymous/i);
    fireEvent.click(checkbox);
    // assert
    expect(textarea.value).toBe('My test question?');
    expect(checkbox.checked).toBe(true);
  });

  it('should handle image file selection', async () => {
    // act
    render(<ForumSection classId="test-class" />);
    const fileInput = document.querySelector('input[type="file"]');
    const file = new File(['dummy content'], 'test.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [file] } });
    // assert
    await waitFor(() => expect(screen.getByText(/Image selected/i)).toBeInTheDocument());
  });

  it('should submit a question', async () => {
    // arrange
    const mockFetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve([]),
        ok: true,
      })
    );
    global.fetch = mockFetch;

    // act
    render(<ForumSection classId="test-class" />);
    fireEvent.change(screen.getByPlaceholderText(/Ask a question/i), {
      target: { value: 'My test question?' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Post Question/i }));

    // assert
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled();
    });
  });

  it('renders a forum post and allows reply UI', async () => {
    // arrange
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () =>
          Promise.resolve([
            {
              _id: '1',
              content: 'Test post',
              postedBy: 'TestUser',
              realName: 'Test Real Name',
              timestamp: new Date().toISOString(),
              userId: '123',
              parentId: null,
              replies: [],
            },
          ]),
        ok: true,
      })
    );

    // act
    render(<ForumSection classId="test-class" />);
    // assert
    expect(await screen.findByText(/Test post/i)).toBeInTheDocument();
  });
});