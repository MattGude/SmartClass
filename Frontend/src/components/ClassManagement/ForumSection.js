import React, { useState, useEffect } from "react";
import { BACKEND_URL } from "../../config";

const ForumSection = ({ classId }) => {
  const [questionText, setQuestionText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [forumPosts, setForumPosts] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [replyAnonymous, setReplyAnonymous] = useState({});
  const [showReplyBox, setShowReplyBox] = useState({});
  const [expandedThreads, setExpandedThreads] = useState({});
  const [editingPostId, setEditingPostId] = useState(null);
  const [editText, setEditText] = useState("");

  const username = localStorage.getItem("username") || "Unknown Student";
  const realName = localStorage.getItem("realName") || "Unknown Student";
  const userId = localStorage.getItem("id");

  console.log(realName);

  const fetchForumPosts = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/class/forum/${classId}`);
      if (response.ok) {
        const data = await response.json();
        setForumPosts(data);

        const expandedState = {};
        data.forEach((post) => {
          if (data.some((p) => p.parentId === post.id)) {
            expandedState[post.id] = true;
          }
        });
        setExpandedThreads(expandedState);
      } else {
        console.error("Failed to fetch forum posts");
      }
    } catch (error) {
      console.error("Error fetching forum posts:", error);
    }
  };

  useEffect(() => {
    fetchForumPosts();
  }, [classId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!questionText.trim()) return;

    const newPost = {
      classId: classId,
      postedBy: isAnonymous ? "Anonymous Student" : username,
      realName: isAnonymous ? "Anonymous Student" : realName,
      content: questionText,
      timestamp: new Date().toISOString(),
      userId: userId,
      parentId: null,
    };

    try {
      const response = await fetch(`${BACKEND_URL}/api/class/forum/post`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPost),
      });

      if (response.ok) {
        await fetchForumPosts();
      } else {
        console.error("Failed to post question");
      }
    } catch (error) {
      console.error("Error posting question:", error);
    }

    setQuestionText("");
    setIsAnonymous(false);
  };

  const handleReplySubmit = async (e, parentId) => {
    e.preventDefault();

    if (!replyText[parentId]?.trim()) return;

    const newReply = {
      classId: classId,
      postedBy: replyAnonymous[parentId] ? "Anonymous Student" : username,
      realName: replyAnonymous[parentId] ? "Anonymous Student" : realName,
      content: replyText[parentId],
      timestamp: new Date().toISOString(),
      userId: userId,
      parentId: parentId,
    };

    try {
      const response = await fetch(`${BACKEND_URL}/api/class/forum/post`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newReply),
      });

      if (response.ok) {
        await fetchForumPosts();
        setReplyText((prev) => ({ ...prev, [parentId]: "" }));
        setShowReplyBox((prev) => ({ ...prev, [parentId]: false }));
        setExpandedThreads((prevExpanded) => ({
          ...prevExpanded,
          [parentId]: true,
        }));
      } else {
        console.error("Failed to post reply");
      }
    } catch (error) {
      console.error("Error posting reply:", error);
    }
  };

  const handleEditSubmit = async (postId) => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/class/forum/update/${postId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: editText,
            userId: userId,
          }),
        }
      );

      if (response.ok) {
        await fetchForumPosts();
        setEditingPostId(null);
        setEditText("");
      } else {
        console.error("Failed to update post");
      }
    } catch (error) {
      console.error("Error updating post:", error);
    }
  };

  const handleDelete = async (postId) => {
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/class/forum/delete/${postId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userId,
          }),
        }
      );

      if (response.ok) {
        await fetchForumPosts();
      } else {
        console.error("Failed to delete post");
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const renderPosts = (posts, parentId = null, level = 0) => {
    return posts
      .filter((post) => (post.parentId ?? null) === parentId)
      .map((post) => (
        <div
          key={post.id}
          className="p-4 bg-white rounded shadow-sm mb-3 border border-light card"
          style={{ marginLeft: `${level * 30}px` }}
        >
          <div className="d-flex justify-content-between align-items-center">
            {editingPostId === post.id ? (
              <input
                type="text"
                className="form-control"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />
            ) : (
              <h5 className="fw-bold">{post.content}</h5>
            )}
            <small className="text-muted">
              {new Date(post.timestamp).toLocaleString()}
            </small>
          </div>
          <p className="text-secondary mt-2">
            {post.parentId ? "Replied by: " : "Asked by: "}
            {post.postedBy === "Anonymous Student"
              ? "Anonymous Student"
              : post.realName}
          </p>
          <div className="d-flex gap-2 mb-2">
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() =>
                setShowReplyBox({
                  ...showReplyBox,
                  [post.id]: !showReplyBox[post.id],
                })
              }
            >
              {showReplyBox[post.id] ? "Cancel" : "Reply"}
            </button>

            {posts.some((p) => p.parentId === post.id) && (
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() =>
                  setExpandedThreads({
                    ...expandedThreads,
                    [post.id]: !expandedThreads[post.id],
                  })
                }
              >
                {expandedThreads[post.id] ? "Hide Thread" : "Show Thread"}
              </button>
            )}

            {String(post.userId) === String(userId) && (
              <>
                <button
                  className="btn btn-sm btn-outline-warning"
                  onClick={() => {
                    setEditingPostId(post.id);
                    setEditText(post.content);
                  }}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleDelete(post.id)}
                >
                  Delete
                </button>
                {editingPostId === post.id && (
                  <button
                    className="btn btn-sm btn-success"
                    onClick={() => handleEditSubmit(post.id)}
                  >
                    Save
                  </button>
                )}
              </>
            )}
          </div>
          
          {showReplyBox[post.id] && (
            <form onSubmit={(e) => handleReplySubmit(e, post.id)}>
              <textarea
                className="form-control mb-2"
                placeholder="Write a reply..."
                value={replyText[post.id] || ""}
                onChange={(e) =>
                  setReplyText({ ...replyText, [post.id]: e.target.value })
                }
                rows={2}
              />
              <div className="form-check mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id={`anonymousReplyCheck-${post.id}`}
                  checked={replyAnonymous[post.id] || false}
                  onChange={(e) =>
                    setReplyAnonymous({
                      ...replyAnonymous,
                      [post.id]: e.target.checked,
                    })
                  }
                />
                <label
                  className="form-check-label"
                  htmlFor={`anonymousReplyCheck-${post.id}`}
                >
                  Post as Anonymous
                </label>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Submit Reply
              </button>
            </form>
          )}
          {expandedThreads[post.id] !== false &&
            post.id &&
            renderPosts(posts, post.id, level + 1)}
        </div>
      ));
  };

  return (
    <div className="bg-white rounded p-4 shadow-sm mb-5 border border-light">
      <h4 className="fw-bold mb-3">Class Forum</h4>

      <form onSubmit={handleSubmit} className="mb-4">
        <textarea
          className="form-control mb-2"
          placeholder="Ask a question..."
          value={questionText}
          onChange={(e) => setQuestionText(e.target.value)}
          rows={3}
        />

        <div className="form-check mb-2">
          <input
            className="form-check-input"
            type="checkbox"
            id="anonymousCheck"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
          />
          <label className="form-check-label" htmlFor="anonymousCheck">
            Post as Anonymous
          </label>
        </div>

        <button type="submit" className="btn btn-primary">
          Post Question
        </button>
      </form>

      <div className="question-list">
        {forumPosts.length === 0 ? (
          <p className="text-muted">No questions yet. Start the discussion!</p>
        ) : (
          renderPosts(forumPosts)
        )}
      </div>
    </div>
  );
};

export default ForumSection;
