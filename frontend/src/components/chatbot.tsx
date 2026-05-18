"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useChatStore, type ChatMessage, type SuggestedBook } from "@/store/chat-store";
import {
  MessageSquare,
  X,
  Send,
  Plus,
  History,
  Trash2,
  ArrowLeft,
  BookOpen,
  Sparkles,
  Bot,
} from "lucide-react";

// ── Quick Action Chips ─────────────────────────────────────────

const QUICK_ACTIONS = [
  { label: "📚 Recommend a book", message: "Can you recommend a great book for me?" },
  { label: "🔥 Best sellers", message: "What are your best selling books right now?" },
  { label: "🎭 Fiction picks", message: "Show me your top fiction books" },
  { label: "🔬 Science reads", message: "What science books do you have?" },
  { label: "💡 Help", message: "What can you help me with?" },
];

// ── Typing Indicator ───────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="chat-message-enter flex items-start gap-3 mb-4">
      <div className="chat-avatar-bot">
        <Bot size={16} />
      </div>
      <div className="chat-bubble-bot">
        <div className="typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
}

// ── Message Bubble ─────────────────────────────────────────────

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === "user";

  // Simple markdown-ish rendering
  const renderContent = (text: string) => {
    // Bold
    let html = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    // Italic
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
    // Line breaks
    html = html.replace(/\n/g, "<br/>");
    // Bullet points
    html = html.replace(/^[•\-]\s+/gm, "&#8226; ");

    return html;
  };

  return (
    <div className={`chat-message-enter flex items-start gap-3 mb-4 ${isUser ? "flex-row-reverse" : ""}`}>
      {!isUser && (
        <div className="chat-avatar-bot">
          <Bot size={16} />
        </div>
      )}
      <div className={isUser ? "chat-bubble-user" : "chat-bubble-bot"}>
        <div
          dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }}
          className="text-sm leading-relaxed"
        />
      </div>
      {isUser && (
        <div className="chat-avatar-user">
          <span className="text-xs font-bold">You</span>
        </div>
      )}
    </div>
  );
}

// ── Suggested Books Cards ──────────────────────────────────────

function SuggestedBooksBar({ books }: { books: SuggestedBook[] }) {
  if (!books.length) return null;

  return (
    <div className="chat-message-enter px-4 pb-3">
      <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-2 font-semibold flex items-center gap-1">
        <Sparkles size={10} /> Suggested Books
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {books.map((book) => (
          <a
            key={book.id}
            href={`/books/${book.id}`}
            className="chat-book-card flex-shrink-0"
          >
            <BookOpen size={14} className="text-emerald-400 mb-1" />
            <p className="text-xs font-semibold text-white truncate w-full">{book.title}</p>
            <p className="text-[10px] text-slate-400 truncate w-full">{book.author}</p>
            <p className="text-[10px] font-bold text-emerald-400 mt-1">${book.price.toFixed(2)}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

// ── Conversation History Panel ─────────────────────────────────

function HistoryPanel() {
  const { conversations, switchConversation, deleteConversation, newConversation, setShowHistory, loadConversations } = useChatStore();

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  return (
    <div className="chat-history-panel">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <button onClick={() => setShowHistory(false)} className="chat-icon-btn">
          <ArrowLeft size={16} />
        </button>
        <h3 className="text-sm font-semibold text-white">Conversations</h3>
        <button onClick={newConversation} className="chat-icon-btn" title="New conversation">
          <Plus size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {conversations.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">No conversations yet</p>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              className="chat-history-item group"
              onClick={() => switchConversation(conv.id)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{conv.title}</p>
                <p className="text-[10px] text-slate-400">
                  {new Date(conv.updated_at).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-400 p-1"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── Main ChatBot Component ─────────────────────────────────────

export default function ChatBot() {
  const {
    isOpen,
    isLoading,
    showHistory,
    messages,
    suggestedBooks,
    toggleChat,
    sendMessage,
    setShowHistory,
    newConversation,
  } = useChatStore();

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    await sendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickAction = (message: string) => {
    sendMessage(message);
  };

  return (
    <>
      {/* ── Floating Action Button ──────────────────────────────── */}
      <button
        id="chatbot-fab"
        onClick={toggleChat}
        className={`chat-fab ${isOpen ? "chat-fab-hidden" : "chat-fab-visible"}`}
        aria-label="Open chat assistant"
      >
        <div className="chat-fab-inner">
          <MessageSquare size={24} className="text-white" />
        </div>
        <div className="chat-fab-ping" />
      </button>

      {/* ── Chat Panel ──────────────────────────────────────────── */}
      <div className={`chat-panel ${isOpen ? "chat-panel-open" : "chat-panel-closed"}`}>
        {/* Header */}
        <div className="chat-header">
          <div className="flex items-center gap-3">
            <div className="chat-header-avatar">
              <Bot size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">Nexus AI</h2>
              <div className="flex items-center gap-1">
                <span className="chat-status-dot" />
                <span className="text-[10px] text-emerald-300">Online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setShowHistory(true)} className="chat-icon-btn" title="Conversation history">
              <History size={16} />
            </button>
            <button onClick={newConversation} className="chat-icon-btn" title="New conversation">
              <Plus size={16} />
            </button>
            <button onClick={toggleChat} className="chat-icon-btn" title="Close chat">
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="chat-header-accent" />

        {/* History overlay */}
        {showHistory && <HistoryPanel />}

        {/* Messages Area */}
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-welcome">
              <div className="chat-welcome-avatar">
                <Bot size={32} className="text-white" />
              </div>
              <h3 className="text-base font-bold text-white mt-3">Hi there! I&apos;m Nexus 👋</h3>
              <p className="text-xs text-slate-300 mt-1 max-w-[220px] leading-relaxed">
                Your personal book assistant. Ask me for recommendations, browse our catalog, or just chat about books!
              </p>
              <div className="flex flex-wrap gap-2 mt-4 justify-center">
                {QUICK_ACTIONS.map((action) => (
                  <button
                    key={action.label}
                    onClick={() => handleQuickAction(action.message)}
                    className="chat-chip"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble key={i} msg={msg} />
          ))}

          {isLoading && <TypingIndicator />}

          <SuggestedBooksBar books={suggestedBooks} />

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="chat-input-area">
          <div className="chat-input-wrapper">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about books..."
              className="chat-input"
              disabled={isLoading}
              maxLength={2000}
              id="chatbot-input"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="chat-send-btn"
              aria-label="Send message"
              id="chatbot-send"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-[9px] text-slate-500 text-center mt-1.5">
            Nexus AI • Powered by NexusBooks
          </p>
        </div>
      </div>
    </>
  );
}
