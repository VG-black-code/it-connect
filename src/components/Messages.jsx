import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";

export default function Messages({ chatWithUid }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => setCurrentUser(user));
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!currentUser || !chatWithUid) return;

    const chatId = [currentUser.uid, chatWithUid].sort().join("_");
    const messagesRef = collection(db, "messages", chatId, "messages");
    
    const q = query(messagesRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs.sort((a,b) => a.timestamp - b.timestamp));
    });

    return () => unsubscribe();
  }, [currentUser, chatWithUid]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    const chatId = [currentUser.uid, chatWithUid].sort().join("_");
    const messagesRef = collection(db, "messages", chatId, "messages");
    await addDoc(messagesRef, {
      sender: currentUser.uid,
      text: newMessage,
      timestamp: serverTimestamp(),
    });
    setNewMessage("");
  };

  return (
    <div className="messages-container">
      <div className="messages-list">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`message-item ${msg.sender === currentUser.uid ? "sent" : "received"}`}
          >
            {msg.text}
          </div>
        ))}
      </div>
      <div className="message-input">
        <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}
