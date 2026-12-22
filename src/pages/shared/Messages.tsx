import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { chatApi } from '../../api/chatApi';
import { ArrowLeft, Send, MessageSquare, ShieldCheck } from 'lucide-react';

export default function Messages() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser, currentRole } = useApp();

  const initialChatId = searchParams.get('chatId');
  const initialOrderId = searchParams.get('orderId');
  const isValidOrderId = !!initialOrderId && initialOrderId !== 'undefined' && initialOrderId !== 'null' && initialOrderId !== '';

  const [chats, setChats] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) { navigate('/login'); return; }
    
    const initializeChat = async () => {
      if (isValidOrderId) {
        try {
          // If a chat for this order already exists, backend will either create or return it.
          // In some cases, chatApi.create handles the chat setup gracefully.
          await chatApi.create(initialOrderId!);
        } catch (err) {
          console.log('Chat setup note:', err);
        }
      }
      loadChats();
    };

    initializeChat();
  }, [currentUser, navigate, isValidOrderId, initialOrderId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (activeChatId) loadMessages(activeChatId);
  }, [activeChatId]);

  const normalizeChat = (chat: any) => {
    const id = chat?.id ?? chat?.chatId ?? chat?.chat_id;
    return {
      ...chat,
      id,
      chatId: id,
      parcelId: chat?.parcelId ?? chat?.parcel_id ?? chat?.parcel?.id,
      lastMessage: chat?.lastMessage ?? chat?.latestMessage ?? chat?.last_message ?? chat?.messageText ?? chat?.content ?? 'No messages yet'
    };
  };

  const normalizeMessage = (msg: any) => ({
    ...msg,
    senderId: msg?.senderId ?? msg?.userId ?? msg?.sender?.id ?? null,
    senderName: msg?.senderName ?? msg?.sender?.name ?? msg?.sender?.displayName ?? '',
    content: msg?.content ?? msg?.messageText ?? msg?.text ?? '',
    createdAt: msg?.createdAt ?? msg?.timestamp ?? msg?.sentAt ?? ''
  });

  const loadChats = async () => {
    try {
      const data = await chatApi.getMyChats();
      const normalized = (data || []).map(normalizeChat);
      const deduped = Array.from(new Map(
        normalized.map(chat => [
          String(chat?.parcelId ?? chat?.id ?? chat?.chatId ?? 'unknown-chat'),
          chat
        ])
      ).values());

      setChats(deduped);
      if (!activeChatId && deduped.length > 0) {
        setActiveChatId(deduped[0].id);
      }
    } catch (err) {
      console.error('Failed to load chats', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (chatId: string) => {
    try {
      const data = await chatApi.getChatHistory(chatId);
      setMessages((data || []).map(normalizeMessage));
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatId) return;
    try {
      const trimmed = inputText.trim();
      await chatApi.sendMessage(activeChatId, trimmed);
      setInputText('');
      await loadChats();
      await loadMessages(activeChatId);
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  if (!currentUser) return null;

  const activeChat = chats.find(c => c.id === activeChatId);

  return (
    <div className="messages-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '16px' }}>
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Messages</h2>
      </div>

      <div className="chat-layout-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '20px', height: 'calc(100vh - 200px)', minHeight: '480px' }}>
        
        {/* Left: Conversations */}
        <div className="chat-conversations-list card" style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <div style={{ padding: '0 16px 12px', borderBottom: '1px solid var(--color-border)' }}>
            <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}>Active Chats</span>
          </div>

          {loading ? (
            <div className="text-center" style={{ padding: '32px 16px' }}>
              <p className="text-muted" style={{ fontSize: '13px' }}>Loading chats...</p>
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center" style={{ padding: '32px 16px' }}>
              <MessageSquare size={32} className="text-muted" style={{ margin: '0 auto 8px' }} />
              <p className="text-muted" style={{ fontSize: '13px' }}>No active chats.</p>
            </div>
          ) : (
            <div className="conversations-feed">
              {chats.map(chat => (
                <div
                  key={chat.id}
                  className={`conversation-row-item ${activeChatId === chat.id ? 'active' : ''}`}
                  onClick={() => setActiveChatId(chat.id)}
                >
                  <div style={{ flex: 1, minWidth: '0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="font-semibold" style={{ fontSize: '13.5px' }}>
                        Chat #{chat.id?.slice(0, 8)}
                      </span>
                    </div>
                    <p className="text-muted" style={{ fontSize: '12px', marginTop: '2px' }}>
                      {chat.lastMessage || 'No messages yet'}
                    </p>
                    <span className="badge badge-active" style={{ fontSize: '9px', padding: '2px 6px', marginTop: '4px', textTransform: 'none' }}>
                      Parcel: {chat.parcelId?.slice(0, 8)}...
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Chat window */}
        <div className="chat-window-wrapper">
          {activeChatId && activeChat ? (
            <div className="chat-window" style={{ height: '100%' }}>
              
              <div className="chat-header">
                <MessageSquare size={20} color="var(--color-primary)" />
                <div>
                  <h4 className="card-title font-bold" style={{ fontSize: '15px' }}>
                    Chat #{activeChatId.slice(0, 8)}
                  </h4>
                  <span className="text-muted" style={{ fontSize: '11px' }}>
                    Parcel: {activeChat.parcelId}
                  </span>
                </div>
              </div>

              <div className="chat-messages">
                {messages.length === 0 ? (
                  <div className="text-center" style={{ margin: 'auto' }}>
                    <MessageSquare size={32} color="var(--color-primary)" style={{ opacity: 0.5, margin: '0 auto 8px' }} />
                    <p className="text-muted" style={{ fontSize: '13.5px' }}>Send a message to start coordinating!</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const normalized = normalizeMessage(msg);
                    const isMe = (normalized.senderId && String(normalized.senderId) === String(currentUser.id)) ||
                                 (normalized.senderName && normalized.senderName === (currentUser.displayName || currentUser.username));
                    const ownRole = currentRole === 'TRAVELER' ? 'TRAVELER' : 'SENDER';
                    const messageRole = isMe ? ownRole : ownRole === 'TRAVELER' ? 'SENDER' : 'TRAVELER';
                    return (
                      <div key={idx} className={`chat-bubble ${isMe ? 'sent' : 'received'} ${messageRole.toLowerCase()}`}>
                        <div>{normalized.content || 'Message'}</div>
                        <span className="chat-time" style={{ fontSize: '9px', display: 'block', textAlign: 'right', marginTop: '4px', opacity: 0.8 }}>
                          {normalized.createdAt || 'Just now'}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSend} className="chat-input-container">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Type a message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0 16px', height: '44px', width: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Send size={16} />
                </button>
              </form>

            </div>
          ) : (
            <div className="card text-center" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
              <MessageSquare size={48} className="text-muted" style={{ marginBottom: '16px' }} />
              <h3>Select a Conversation</h3>
              <p className="text-muted" style={{ maxWidth: '300px', margin: '8px auto 0', fontSize: '13.5px' }}>
                Choose a chat from the active listings to view messages and coordinate delivery details.
              </p>
            </div>
          )}
        </div>

      </div>

      <style>{`
        .messages-page { text-align: left; }
        .conversation-row-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          cursor: pointer;
          border-bottom: 1px solid var(--color-border);
          transition: var(--transition);
        }
        .conversation-row-item:hover { background-color: var(--color-input); }
        .conversation-row-item.active { background-color: var(--color-primary-light); border-left: 3px solid var(--color-primary); }
        .chat-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--color-border);
          background-color: var(--color-white);
        }
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          height: calc(100% - 130px);
        }
        .chat-window {
          display: flex;
          flex-direction: column;
          height: 100%;
          border-radius: var(--radius-md);
          border: 1px solid var(--color-border);
          background-color: var(--color-white);
          overflow: hidden;
        }
        .chat-input-container {
          display: flex;
          gap: 10px;
          padding: 12px 16px;
          border-top: 1px solid var(--color-border);
          background-color: var(--color-white);
        }
        .chat-bubble {
          max-width: 75%;
          padding: 10px 14px;
          border-radius: 18px;
          font-size: 13.5px;
          line-height: 1.4;
        }
        .chat-bubble.sent {
          background-color: var(--color-primary);
          color: white;
          align-self: flex-end;
          border-bottom-right-radius: 4px;
        }
        .chat-bubble.received {
          background-color: var(--color-input);
          color: var(--color-text);
          align-self: flex-start;
          border-bottom-left-radius: 4px;
        }
        .chat-bubble.sender {
          background-color: #2563eb;
          color: white;
          border: 0;
        }
        .chat-bubble.traveler {
          background-color: #c2410c;
          color: white;
          border: 0;
        }
        @media (max-width: 768px) {
          .chat-layout-grid { grid-template-columns: 1fr !important; height: calc(100vh - 240px); }
        }
      `}</style>
    </div>
  );
}
