import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth, rtdb } from "../services/firebaseConfig";
import {
  ref,
  push,
  onValue,
  update,
  remove,
  serverTimestamp,
} from "firebase/database";

// Define the Message interface
interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: number | null;
}

const Chat = () => {
  const { id: receiverId } = useParams(); // Get the receiver's ID from URL
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState<string>("");
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editText, setEditText] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const user = auth.currentUser;

  // Handle case when user is not logged in
  if (!user) {
    return <p>Please log in to chat.</p>;
  }

  // Handle case when no receiverId is provided
  if (!receiverId) {
    return (
      <div className="container py-5">
        <div
          className="card border-0 p-4 shadow-lg rounded-4 mx-auto text-center"
          style={{ maxWidth: "500px" }}
        >
          <h2 className="fw-bold mb-3" style={{ color: "#ff758c" }}>
            <i className="ri-chat-3-fill me-2"></i> Chat
          </h2>
          <p>Please select a user to chat with</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/matches")}
          >
            Go to Matches
          </button>
        </div>
      </div>
    );
  }

  const chatPath = `chats/${user.uid}_${receiverId}`;

  useEffect(() => {
    if (user && receiverId) {
      const chatRef = ref(rtdb, chatPath);

      const unsubscribe = onValue(chatRef, (snapshot) => {
        try {
          const messagesData = snapshot.val();
          if (messagesData) {
            const messagesArray: Message[] = Object.entries(messagesData).map(
              ([id, msg]: [string, any]) => ({
                id,
                senderId: msg.senderId,
                receiverId: msg.receiverId,
                text: msg.text,
                timestamp: msg.timestamp || null,
              })
            );
            messagesArray.sort(
              (a, b) => (a.timestamp || 0) - (b.timestamp || 0)
            );
            setMessages(messagesArray);
          } else {
            setMessages([]);
          }
        } catch (error) {
          console.error("Error fetching messages:", error);
        }
      });

      return () => unsubscribe();
    }
  }, [user, receiverId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (newMessage.trim()) {
      try {
        const chatRef = ref(rtdb, chatPath);
        await push(chatRef, {
          senderId: user.uid,
          receiverId,
          text: newMessage,
          timestamp: serverTimestamp(),
        });
        setNewMessage("");
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  const handleEditMessage = async () => {
    if (editingMessage && editText.trim()) {
      try {
        const messageRef = ref(rtdb, `${chatPath}/${editingMessage}`);
        await update(messageRef, { text: editText });
        setEditingMessage(null);
        setEditText("");
      } catch (error) {
        console.error("Error updating message:", error);
      }
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      const messageRef = ref(rtdb, `${chatPath}/${messageId}`);
      await remove(messageRef);
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  return (
    <div className="container py-5">
      <div
        className="card border-0 p-4 shadow-lg rounded-4 mx-auto"
        style={{ maxWidth: "500px" }}
      >
        <h2 className="text-center fw-bold mb-3" style={{ color: "#ff758c" }}>
          <i className="ri-chat-3-fill me-2"></i> Chat with {receiverId}
        </h2>

        <div
          className="chat-box border rounded p-3"
          style={{ height: "400px", overflowY: "auto" }}
        >
          {messages.length === 0 && (
            <p className="text-center text-muted mt-5">
              No messages yet. Start the conversation!
            </p>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`mb-2 p-2 rounded ${
                msg.senderId === user.uid
                  ? "bg-primary text-white text-end"
                  : "bg-light text-start"
              }`}
            >
              {editingMessage === msg.id ? (
                <div className="d-flex">
                  <input
                    type="text"
                    className="form-control me-1"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <button
                    className="btn btn-sm btn-success"
                    onClick={handleEditMessage}
                  >
                    <i className="ri-check-line"></i>
                  </button>
                  <button
                    className="btn btn-sm btn-secondary ms-1"
                    onClick={() => setEditingMessage(null)}
                  >
                    <i className="ri-close-line"></i>
                  </button>
                </div>
              ) : (
                <>
                  <strong>{msg.senderId === user.uid ? "You" : "Them"}:</strong>{" "}
                  {msg.text}
                  {msg.senderId === user.uid && (
                    <>
                      <button
                        className="btn btn-sm ms-2"
                        onClick={() => {
                          setEditingMessage(msg.id);
                          setEditText(msg.text);
                        }}
                      >
                        <i className="ri-edit-box-line"></i>
                      </button>
                      <button
                        className="btn btn-sm ms-1"
                        onClick={() => handleDeleteMessage(msg.id)}
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <div className="d-flex mt-3">
          <input
            type="text"
            className="form-control me-2 rounded-4"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                handleSendMessage();
              }
            }}
          />
          <button
            className="btn btn-primary rounded-4"
            onClick={handleSendMessage}
          >
            <i className="ri-send-plane-fill"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
