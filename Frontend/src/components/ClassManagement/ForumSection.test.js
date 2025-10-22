import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ForumSection from "./ForumSection";

describe("ForumSection", () => {
  it("should render the forum header and post button", async () => {
    // act
    render(<ForumSection classId="test-class" />);
    // assert
    await screen.findByText(/Class Forum/i);
    expect(screen.getByText(/Class Forum/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Post Question/i })
    ).toBeInTheDocument();
  });

  it('should show "No questions yet" when forumPosts is empty', async () => {
    // act
    render(<ForumSection classId="test-class" />);
    // assert
    await screen.findByText(/No questions yet/i);
    expect(screen.getByText(/No questions yet/i)).toBeInTheDocument();
  });

  it("should allow typing a question and toggling anonymous", () => {
    // act
    render(<ForumSection classId="test-class" />);
    const textarea = screen.getByPlaceholderText(/Ask a question/i);
    fireEvent.change(textarea, { target: { value: "My test question?" } });
    const checkbox = screen.getByLabelText(/Post as Anonymous/i);
    fireEvent.click(checkbox);
    // assert
    expect(textarea.value).toBe("My test question?");
    expect(checkbox.checked).toBe(true);
  });

  it("should handle image file selection", async () => {
    // act
    render(<ForumSection classId="test-class" />);
    const fileInput = document.querySelector('input[type="file"]');
    const file = new File(["dummy content"], "test.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [file] } });
    // assert
    await waitFor(() =>
      expect(screen.getByText(/Image selected/i)).toBeInTheDocument()
    );
  });

  describe("post", () => {
    it("should submit a question", async () => {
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
        target: { value: "My test question?" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Post Question/i }));
      // assert
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalled();
      });
    });

    it("should render a forum post and allows reply UI", async () => {
      // arrange
      global.fetch = jest.fn(() =>
        Promise.resolve({
          json: () =>
            Promise.resolve([
              {
                _id: "1",
                content: "Test post",
                postedBy: "TestUser",
                realName: "Test Real Name",
                timestamp: new Date().toISOString(),
                userId: "123",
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

  describe("reply", () => {
    it("should submit a reply to a post", async () => {
      // arrange
      const post = {
        id: "1",
        _id: "1",
        content: "Test post",
        postedBy: "TestUser",
        realName: "Test Real Name",
        timestamp: new Date().toISOString(),
        userId: "123",
        parentId: null,
        replies: [],
      };
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve([post]),
        })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve([]) })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve([post]),
        });
      // act
      render(<ForumSection classId="test-class" />);
      const replyBtn = await screen.findByRole("button", { name: /Reply/i });
      fireEvent.click(replyBtn);
      const replyBox = screen.getByPlaceholderText(/Write a reply/i);
      fireEvent.change(replyBox, { target: { value: "A reply" } });
      const submitBtn = screen.getByRole("button", { name: /Submit Reply/i });
      fireEvent.click(submitBtn);
      // assert
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining("/api/class/forum/post"),
          expect.objectContaining({ method: "POST" })
        );
      });
    });
  });

  describe("edit", () => {
    it("should edit a post", async () => {
      // Mock localStorage for userId
      Object.defineProperty(window, "localStorage", {
        value: {
          getItem: (key) => {
            if (key === "id") return "123";
            if (key === "username") return "TestUser";
            if (key === "realName") return "Test Real Name";
            return null;
          },
        },
        writable: true,
      });
      // arrange
      const post = {
        id: "1",
        _id: "1",
        content: "Test post",
        postedBy: "TestUser",
        realName: "Test Real Name",
        timestamp: new Date().toISOString(),
        userId: "123",
        parentId: null,
        replies: [],
      };
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve([post]),
        })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve([]) })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve([post]),
        });
      // act
      render(<ForumSection classId="test-class" />);
      const editBtn = await screen.findByRole("button", { name: /Edit/i });
      fireEvent.click(editBtn);
      const inputs = screen.getAllByRole("textbox");
      const input = inputs.find((el) => el.tagName.toLowerCase() === "input");
      fireEvent.change(input, { target: { value: "Edited post" } });
      const saveBtn = screen.getByRole("button", { name: /Save/i });
      fireEvent.click(saveBtn);
      // assert
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining("/api/class/forum/update/1"),
          expect.objectContaining({ method: "PUT" })
        );
      });
    });
  });

  describe("delete", () => {
    it("should delete a post", async () => {
      // Mock localStorage for userId
      Object.defineProperty(window, "localStorage", {
        value: {
          getItem: (key) => {
            if (key === "id") return "123";
            if (key === "username") return "TestUser";
            if (key === "realName") return "Test Real Name";
            return null;
          },
        },
        writable: true,
      });
      // arrange
      const post = {
        id: "1",
        _id: "1",
        content: "Test post",
        postedBy: "TestUser",
        realName: "Test Real Name",
        timestamp: new Date().toISOString(),
        userId: "123",
        parentId: null,
        replies: [],
      };
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve([post]),
        })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve([]) })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve([]) });
      // act
      render(<ForumSection classId="test-class" />);
      const deleteBtn = await screen.findByRole("button", { name: /Delete/i });
      fireEvent.click(deleteBtn);
      // assert
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining("/api/class/forum/delete/1"),
          expect.objectContaining({ method: "DELETE" })
        );
      });
    });
  });
});
