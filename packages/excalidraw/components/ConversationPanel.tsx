import React, { useState } from "react";
import { llmService } from "../llm/llm";
import { useApp, useExcalidrawAppState } from "./App";
import type { Message } from "../types";

interface ConversationPanelProps {
  messages: readonly Message[];
  setMessages: (messages: Message[]) => void;
}

export const ConversationPanel = ({ messages, setMessages }: ConversationPanelProps) => {
  const app = useApp();
  const appState = useExcalidrawAppState();
  const [newMessage, setNewMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const handleSendMessage = async () => {
    if (newMessage.trim() === "") {
      return;
    }

    const userMessage: Message = {
      id: new Date().toISOString(),
      text: newMessage,
      parentId: replyingTo,
    };

    setMessages([...messages, userMessage]);
    setNewMessage("");
    setReplyingTo(null);

    const llmResponse = await llmService.generate(newMessage);

    const llmMessage: Message = {
      id: new Date().toISOString() + "-llm",
      text: llmResponse,
      parentId: userMessage.id,
    };

    setMessages([...messages, userMessage, llmMessage]);
  };

  const handleReply = (messageId: string) => {
    setReplyingTo(messageId);
  };

  const handleLinkToShape = (messageId: string) => {
    const selectedElementIds = Object.keys(appState.selectedElementIds);
    if (selectedElementIds.length === 1) {
      const shapeId = selectedElementIds[0];
      setMessages(
        messages.map((message) =>
          message.id === messageId ? { ...message, shapeId } : message,
        ),
      );

      const element = app.scene.getElementsMapIncludingDeleted().get(shapeId);
      if (element) {
        app.mutateElement(element, { conversationId: messageId });
      }
    } else {
      alert("Please select a single shape to link to.");
    }
  };

  const handlePinMessage = (messageId: string) => {
    setMessages(
      messages.map((message) => {
        if (message.id === messageId) {
          return { ...message, pinned: !message.pinned };
        }
        return { ...message, pinned: false };
      }),
    );
  };

  const renderMessages = (parentId: string | null) => {
    return messages
      .filter((message) => message.parentId === parentId)
      .map((message) => (
        <div
          key={message.id}
          style={{
            marginLeft: parentId ? "20px" : "0",
            border: message.pinned ? "2px solid green" : "1px solid #ccc",
            padding: "5px",
            margin: "5px 0",
          }}
        >
          <p>{message.text}</p>
          {message.shapeId && <p>Linked to shape: {message.shapeId}</p>}
          <button onClick={() => handleReply(message.id)}>Reply</button>
          <button onClick={() => handleLinkToShape(message.id)} style={{ marginLeft: "5px" }}>
            Link to Shape
          </button>
          <button onClick={() => handlePinMessage(message.id)} style={{ marginLeft: "5px" }}>
            {message.pinned ? "Unpin" : "Pin"}
          </button>
          {renderMessages(message.id)}
        </div>
      ));
  };

  return (
    <div style={{ padding: "10px" }}>
      <h3>Conversation Panel</h3>
      <div>
        {renderMessages(null)}
      </div>
      <div style={{ marginTop: "10px" }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder={replyingTo ? `Replying to message...` : "Type a message..."}
          style={{ width: "100%", boxSizing: "border-box" }}
        />
        <button onClick={handleSendMessage} style={{ marginTop: "5px" }}>
          {replyingTo ? "Send Reply" : "Send"}
        </button>
        {replyingTo && (
          <button onClick={() => setReplyingTo(null)} style={{ marginTop: "5px", marginLeft: "5px" }}>
            Cancel Reply
          </button>
        )}
      </div>
    </div>
  );
};
