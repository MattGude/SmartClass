import React, { useEffect, useState } from 'react';

function ConversationList({ userId, onSelect }) {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
        console.log("User ID not ready yet, skipping fetch");
        return;
      }
    fetch(`http://localhost:8080/api/conversations/user/${userId}`)
      .then(res => res.json())
      .then(data => {
        console.log("Fetched conversations:", data); // 🛠 Always console log to double-check
        setConversations(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch conversations", err);
        setLoading(false);
      });
  }, [userId]);

  if (loading) return <p>Loading conversations...</p>;

  return (
    <div>
      <h3>Your Conversations</h3>
      <ul>
        {conversations.map(conv => (
          <li key={conv.id}>
            <button onClick={() => onSelect(conv)}>
              {conv.title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ConversationList;
