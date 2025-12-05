import React, { useState, useEffect } from "react";
import { apiFetch } from "../../utils/apiFetch";
import { BACKEND_URL } from "../../config";
import imageCompression from "browser-image-compression"

const ForumSection = ({ classId, isActive = true, forumType = "qa" }) => {
  const [questionText, setQuestionText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [forumPosts, setForumPosts] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [replyAnonymous, setReplyAnonymous] = useState({});
  const [replyImageFile, setReplyImageFile] = useState({});
  const [replyAttachmentFile, setReplyAttachmentFile] = useState({});
  const [showReplyBox, setShowReplyBox] = useState({});
  const [expandedThreads, setExpandedThreads] = useState({});
  const [editingPostId, setEditingPostId] = useState(null);
  const [editText, setEditText] = useState("");
  const [expandedImage, setExpandedImage] = useState(null);

  const username = localStorage.getItem("username") || "Unknown Student";
  const realName = localStorage.getItem("realName") || "Unknown Student";
  const userId = localStorage.getItem("id");
  const baseRole = localStorage.getItem("baseRole");
  const isProfessor = baseRole === "PROFESSOR";
  
  // Forum titles and descriptions
  const forumConfig = {
    qa: {
      title: "Lecture Questions",
      description: "Instructor posts questions for the class",
      placeholder: "Post a question for your students...",
      allowStudentPosts: false
    },
    discussion: {
      title: "Student Discussion",
      description: "Discuss course topics with your classmates",
      placeholder: "Start a discussion...",
      allowStudentPosts: true
    }
  };

  const config = forumConfig[forumType] || forumConfig.qa;
  const canPost = isProfessor || config.allowStudentPosts;

  // console.log(realName);

  async function compressImage(file) {
    const options = {
      maxSizeMB: 0.5,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
    };

    try {
      const compressed = await imageCompression(file, options);
      return compressed;
    } catch (err) {
      console.error("Image compression failed:", err);
      return file;
    }
  }

  const fetchForumPosts = async () => {
    try {
      const response = await apiFetch(`/api/class/forum/${classId}?forumType=${forumType}`);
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
      }
    } catch (error) {
      console.error("Error fetching forum posts:", error);
    }
  };

  useEffect(() => {
    fetchForumPosts();
  }, [classId, forumType]);

  // Auto-refresh forum posts when component is active
  useEffect(() => {
    if (isActive) {
      const interval = setInterval(() => {
        fetchForumPosts();
      }, 5000); // Refresh every 5 seconds

      return () => clearInterval(interval);
    }
  }, [isActive, classId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!questionText.trim()) return;

    const formData = new FormData();
    formData.append("classId", classId);
    formData.append("postedBy", isAnonymous ? "Anonymous Student" : username);
    formData.append("realName", isAnonymous ? "Anonymous Student" : realName);
    formData.append("content", questionText);
    formData.append("timestamp", new Date().toISOString());
    formData.append("userId", userId);
    formData.append("forumType", forumType);
    // parentId intentionally omitted for top-level question
    if (imageFile) {
      formData.append("image", imageFile);
    }
    if (attachmentFile) {
      formData.append("file", attachmentFile);
    }

    try {
      const response = await apiFetch(`/api/class/forum/post`, {
        method: "POST",
        body: formData,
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
    setImageFile(null);
    setAttachmentFile(null);
  };

  const handleReplySubmit = async (e, parentId) => {
    e.preventDefault();

    if (!replyText[parentId]?.trim()) return;

    const formData = new FormData();
    formData.append("classId", classId);
    formData.append("postedBy", replyAnonymous[parentId] ? "Anonymous Student" : username);
    formData.append("realName", replyAnonymous[parentId] ? "Anonymous Student" : realName);
    formData.append("content", replyText[parentId]);
    formData.append("timestamp", new Date().toISOString());
    formData.append("userId", userId);
    formData.append("parentId", parentId);
    formData.append("forumType", forumType);
    if (replyImageFile[parentId]) {
      formData.append("image", replyImageFile[parentId]);
    }
    if (replyAttachmentFile[parentId]) {
      formData.append("file", replyAttachmentFile[parentId]);
    }

    try {
      const response = await apiFetch(`/api/class/forum/post`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        await fetchForumPosts();
        setReplyText((prev) => ({ ...prev, [parentId]: "" }));
        setReplyImageFile((prev) => ({ ...prev, [parentId]: null }));
        setReplyAttachmentFile((prev) => ({ ...prev, [parentId]: null }));
        setShowReplyBox((prev) => ({ ...prev, [parentId]: false }));
        setExpandedThreads((prevExpanded) => ({
          ...prevExpanded,
          [parentId]: true,
        }));
      } else {
        console.log(response.text)
        console.error("Failed to post reply");
      }
    } catch (error) {
      console.error("Error posting reply:", error);
    }
  };

  const handleEditSubmit = async (postId) => {
    try {
      const response = await apiFetch(
        `/api/class/forum/update/${postId}`,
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
      const response = await apiFetch(
        `/api/class/forum/delete/${postId}`,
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
      .filter((post) => ((post.parentId ?? null) === parentId))
      .map((post) => {
        const postId = post.id || post._id;
        return (
          <div
            key={postId}
            className="p-4 bg-white rounded shadow-sm mb-3 border border-light card"
            style={{ marginLeft: `${level * 30}px` }}
          >
          <div className="d-flex justify-content-between align-items-center">
            {editingPostId === postId ? (
              <input
                type="text"
                className="form-control"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />
            ) : (
              <>
                <div>
                  <h5 className="fw-bold">{post.content}</h5>
                  {post.imageUrl && (
                    <div className="mb-2 d-flex justify-content-center">
                      <img
                        src={`${BACKEND_URL}${post.imageUrl}`}
                        alt="Forum Post"
                        onClick={() => setExpandedImage(`${BACKEND_URL}${post.imageUrl}`)}
                        style={{
                          maxWidth: "300px",
                          maxHeight: "180px",
                          borderRadius: "8px",
                          marginTop: "12px",
                          cursor: "pointer",
                          transition: "transform 0.2s"
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
                      />
                    </div>
                  )}
                  {post.fileName && (
                    <div className="mb-2 mt-2">
                      {/* Check if file is an image */}
                      {post.fileType && post.fileType.startsWith('image/') ? (
                        <div className="d-flex justify-content-center">
                          <img
                            src={`${BACKEND_URL}/api/class/forum/file/${postId}`}
                            alt={post.fileName}
                            onClick={() => setExpandedImage(`${BACKEND_URL}/api/class/forum/file/${postId}`)}
                            style={{
                              maxWidth: "300px",
                              maxHeight: "180px",
                              borderRadius: "8px",
                              cursor: "pointer",
                              transition: "transform 0.2s"
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
                          />
                        </div>
                      ) : (
                        <div className="d-flex align-items-center gap-2 p-2 bg-light rounded">
                          <i className="bi bi-file-earmark-arrow-down text-primary" style={{ fontSize: "1.5rem" }}></i>
                          <div className="flex-grow-1">
                            <div className="fw-semibold">{post.fileName}</div>
                            <div className="text-muted small">
                              {post.fileSize ? `${(post.fileSize / 1024).toFixed(2)} KB` : 'Unknown size'}
                            </div>
                          </div>
                          <a
                            href={`${BACKEND_URL}/api/class/forum/file/${postId}`}
                            download={post.fileName}
                            className="btn btn-sm btn-primary"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <i className="bi bi-download"></i> Download
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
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
                  [postId]: !showReplyBox[postId],
                })
              }
            >
              {showReplyBox[postId] ? "Cancel" : "Reply"}
            </button>

            {posts.some((p) => (p.parentId === postId)) && (
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() =>
                  setExpandedThreads({
                    ...expandedThreads,
                    [postId]: !expandedThreads[postId],
                  })
                }
              >
                {expandedThreads[postId] ? "Hide Thread" : "Show Thread"}
              </button>
            )}

            {(String(post.userId) === String(userId) || isProfessor) && (
              <>
                {String(post.userId) === String(userId) && (
                  <button
                    className="btn btn-sm btn-outline-warning"
                    onClick={() => {
                      setEditingPostId(postId);
                      setEditText(post.content);
                    }}
                  >
                    Edit
                  </button>
                )}
                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => handleDelete(postId)}
                >
                  Delete
                </button>
                {editingPostId === postId && (
                  <button
                    className="btn btn-sm btn-success"
                    onClick={() => handleEditSubmit(postId)}
                  >
                    Save
                  </button>
                )}
              </>
            )}
          </div>
          
          {showReplyBox[postId] && (
            <form onSubmit={(e) => handleReplySubmit(e, postId)}>
              <textarea
                className="form-control mb-2"
                placeholder="Write a reply..."
                value={replyText[postId] || ""}
                onChange={(e) =>
                  setReplyText({ ...replyText, [postId]: e.target.value })
                }
                rows={2}
                required={false}
              />
              {!isProfessor && (
                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`anonymousReplyCheck-${postId}`}
                    checked={replyAnonymous[postId] || false}
                    onChange={(e) =>
                      setReplyAnonymous({
                        ...replyAnonymous,
                        [postId]: e.target.checked,
                      })
                    }
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`anonymousReplyCheck-${postId}`}
                  >
                    Post as Anonymous
                  </label>
                </div>
              )}
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary btn-sm" disabled={!replyText.trim() && !imageFile && !attachmentFile}>
                  Submit Reply
                </button>
                <label className="btn btn-secondary btn-sm mb-0">
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const compressed = await compressImage(file);
                        setReplyImageFile({
                          ...replyImageFile,
                          [postId]: compressed,
                        });
                      }
                    }}
                  />
                </label>
                {replyImageFile[postId] && (
                  <span className="align-self-center text-success small">Image selected</span>
                )}
                <label className="btn btn-outline-secondary btn-sm mb-0">
                  Attach File
                  <input
                    type="file"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setReplyAttachmentFile({
                          ...replyAttachmentFile,
                          [postId]: file,
                        });
                      }
                    }}
                  />
                </label>
                {replyAttachmentFile[postId] && (
                  <span className="align-self-center text-success small">{replyAttachmentFile[postId].name}</span>
                )}
              </div>
            </form>
          )}
          {expandedThreads[postId] !== false &&
            postId &&
            renderPosts(posts, postId, level + 1)}
        </div>
      );
    });
  };

  return (
    <div className="bg-white rounded p-4 shadow-sm mb-5 border border-light">
      <h4 className="fw-bold ms-1 mb-3">{config.title}</h4>
      <p className="text-muted small ms-1 mb-3">{config.description}</p>

      {canPost && (
        <form onSubmit={handleSubmit} className="mb-4">
          <textarea
            className="form-control mb-2"
            placeholder={config.placeholder}
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            rows={3}
            required={false}
          />

          {!isProfessor && (
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="anonymousCheck-mainPost"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="anonymousCheck-mainPost">
                Post as Anonymous
              </label>
            </div>
          )}

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={!questionText.trim() && !imageFile && !attachmentFile}>
              Post {forumType === "qa" ? "Question" : "Discussion"}
            </button>
            <label className="btn btn-secondary mb-0">
              Upload Image
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={async (e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const compressed = await compressImage(file);
                    setImageFile(compressed);
                  }
                }}
              />
            </label>
            {imageFile && (
              <span className="align-self-center text-success">Image selected</span>
            )}
            <label className="btn btn-outline-secondary mb-0">
              Attach File
              <input
                type="file"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setAttachmentFile(file);
                  }
                }}
              />
            </label>
            {attachmentFile && (
              <span className="align-self-center text-success">{attachmentFile.name}</span>
            )}
          </div>
        </form>
      )}

      {!canPost && (
        <div className="alert alert-info mb-4">
          <i className="bi bi-info-circle me-2"></i>
          Only instructors can create new posts in this section. You can reply to existing posts below.
        </div>
      )}

      <div className="question-list" style={{ maxHeight: "70vh", overflowY: "auto" }}>
        {forumPosts.length === 0 ? (
          <p className="text-muted">No questions yet. Start the discussion!</p>
        ) : (
          renderPosts(forumPosts)
        )}
      </div>

      {expandedImage && (
        <div
          className="expanded-image-overlay"
          onClick={() => setExpandedImage(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            cursor: "zoom-out"
          }}
        >
          <img
            src={expandedImage}
            alt="Expanded"
            style={{
              maxWidth: "95%",
              maxHeight: "95%",
              borderRadius: "12px",
              boxShadow: "0 0 20px rgba(0,0,0,0.5)"
            }}
          />
        </div>
      )}
    </div>
  );
};

export default ForumSection;
