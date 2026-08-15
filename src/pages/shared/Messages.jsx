import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { MessageService } from '../../services/api';
import { ArrowLeft, Send, Search, MessageSquare, Compass, ShieldCheck } from 'lucide-react';

export default function Messages() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const appState = useApp();
  const { messages, sendChatMessage, currentUser, users, orders } = appState;

  const initialOrderId = searchParams.get('orderId');
  const initialUserId = searchParams.get('userId');

  const [activeOrderId, setActiveOrderId] = useState(initialOrderId);
  const [activeUserId, setActiveUserId] = useState(initialUserId);
  const [inputText, setInputText] = useState('');
  const [showChatOnMobile, setShowChatOnMobile] = useState(!!initialOrderId);
  
  const messagesEndRef = useRef(null);

  // Protection
  useEffect(() => {
    if (!currentUser) navigate('/login');
  }, [currentUser, navigate]);

  // Scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeOrderId]);

  if (!currentUser) return null;

  // Derive unique conversations based on orders and messages
  // Group messages by orderId
  const getConversations = () => {
    // Unique orderIds in messages or the query orderId
    const orderIds = Array.from(new Set([
      ...messages.filter(m => {
        // Must belong to an order where this user is sender or traveler
        const orderObj = orders.find(o => o.id === m.orderId);
        return orderObj && (orderObj.senderId === currentUser.id || orderObj.travelerId === currentUser.id);
      }).map(m => m.orderId),
      initialOrderId
    ].filter(Boolean)));

    return orderIds.map(orderId => {
      const orderObj = orders.find(o => o.id === orderId);
      if (!orderObj) return null;

      // Determine chat partner
      const partnerId = orderObj.senderId === currentUser.id ? orderObj.travelerId : orderObj.senderId;
      if (!partnerId) return null; // No partner matched yet
      
      const partnerUser = users.find(u => u.id === partnerId);
      if (!partnerUser) return null;

      // Find last message
      const chatMsgs = messages.filter(m => m.orderId === orderId);
      const lastMsg = chatMsgs[chatMsgs.length - 1];

      return {
        orderId,
        orderObj,
        partnerUser,
        lastMsgText: lastMsg ? lastMsg.text : 'Start conversation...',
        lastMsgTime: lastMsg ? lastMsg.time : 'Just now'
      };
    }).filter(Boolean);
  };

  const conversations = getConversations();

  // If no active conversation selected but some exist, select the first
  useEffect(() => {
    if (!activeOrderId && conversations.length > 0) {
      setActiveOrderId(conversations[0].orderId);
      setActiveUserId(conversations[0].partnerUser.id);
    }
  }, [conversations, activeOrderId]);

  const activeChatMessages = messages.filter(m => m.orderId === activeOrderId);
  const activePartnerUser = users.find(u => u.id === activeUserId);
  const activeOrder = orders.find(o => o.id === activeOrderId);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendChatMessage(activeOrderId, inputText.trim());
    setInputText('');
  };

  return (
    <div className="messages-page" style={{ textAlign: 'left' }}>
      <div className="wizard-header" style={{ marginBottom: '16px' }}>
        <button className="back-btn-text" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Back
        </button>
        <h2 className="page-title">Messages</h2>
      </div>

      <div className="chat-layout-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '20px', height: 'calc(100vh - 200px)', minHeight: '480px' }}>
        
        {/* Left Side: Conversations list */}
        <div className="chat-conversations-list card" style={{ padding: '16px 0', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <div style={{ padding: '0 16px 12px', borderBottom: '1px solid var(--color-border)' }}>
            <span className="text-muted" style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}>Active Chats</span>
          </div>

          {conversations.length === 0 ? (
            <div className="text-center" style={{ padding: '32px 16px' }}>
              <MessageSquare size={32} className="text-muted" style={{ margin: '0 auto 8px' }} />
              <p className="text-muted" style={{ fontSize: '13px' }}>No active chats.</p>
            </div>
          ) : (
            <div className="conversations-feed">
              {conversations.map(conv => (
                <div
                  key={conv.orderId}
                  className={`conversation-row-item ${activeOrderId === conv.orderId ? 'active' : ''}`}
                  onClick={() => {
                    setActiveOrderId(conv.orderId);
                    setActiveUserId(conv.partnerUser.id);
                    setShowChatOnMobile(true);
                  }}
                >
                  <img src={conv.partnerUser.profileImage} alt={conv.partnerUser.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div style={{ flex: 1, minWidth: '0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="font-semibold" style={{ fontSize: '13.5px', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>{conv.partnerUser.name}</span>
                      <span className="text-muted" style={{ fontSize: '10px' }}>{conv.lastMsgTime}</span>
                    </div>
                    <p className="text-muted" style={{ fontSize: '12px', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', marginTop: '2px' }}>
                      {conv.lastMsgText}
                    </p>
                    <span className="badge badge-active" style={{ fontSize: '9px', padding: '2px 6px', marginTop: '4px', textTransform: 'none' }}>
                      Order: {conv.orderId.slice(0, 8)}...
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Active Chat Window */}
        <div className="chat-window-wrapper">
          {activeOrderId && activePartnerUser ? (
            <div className="chat-window" style={{ height: '100%' }}>
              
              {/* Chat Header */}
              <div className="chat-header">
                <button
                  type="button"
                  className="mobile-back-to-list-btn"
                  onClick={() => setShowChatOnMobile(false)}
                  style={{
                    display: 'none',
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    marginRight: '12px',
                    cursor: 'pointer',
                    padding: 0,
                    alignItems: 'center'
                  }}
                >
                  <ArrowLeft size={20} />
                </button>
                <img src={activePartnerUser.profileImage} alt={activePartnerUser.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--color-primary)' }} />
                <div>
                  <h4 className="card-title font-bold" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '15px' }}>
                    {activePartnerUser.name}
                    {activePartnerUser.verified && <ShieldCheck size={14} fill="var(--color-primary)" color="white" />}
                  </h4>
                  <span className="text-muted" style={{ fontSize: '11px' }}>
                    Order Ref: {activeOrderId}
                  </span>
                </div>
              </div>

              {/* Chat Message Lists bubble */}
              <div className="chat-messages">
                {activeChatMessages.length === 0 ? (
                  <div className="text-center" style={{ margin: 'auto' }}>
                    <MessageSquare size={32} color="var(--color-primary)" style={{ opacity: 0.5, margin: '0 auto 8px' }} />
                    <p className="text-muted" style={{ fontSize: '13.5px' }}>Send a message to start coordinating handover times!</p>
                  </div>
                ) : (
                  activeChatMessages.map(msg => {
                    const isMe = msg.senderId === currentUser.id;
                    return (
                      <div key={msg.id} className={`chat-bubble ${isMe ? 'sent' : 'received'}`}>
                        <div>{msg.text}</div>
                        <span className="chat-time" style={{ fontSize: '9px', display: 'block', textAlign: 'right', marginTop: '4px', opacity: 0.8 }}>
                          {msg.time}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat input box */}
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
        .messages-page {
          text-align: left;
        }

        .conversation-row-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          cursor: pointer;
          border-bottom: 1px solid var(--color-border);
          transition: var(--transition);
        }

        .conversation-row-item:hover {
          background-color: var(--color-input);
        }

        .conversation-row-item.active {
          background-color: var(--color-primary-light);
          border-left: 3px solid var(--color-primary);
        }

        @media (max-width: 768px) {
          .chat-layout-grid {
            grid-template-columns: 1fr !important;
            height: calc(100vh - 240px);
          }
          .chat-conversations-list {
            display: ${showChatOnMobile ? 'none' : 'flex'} !important;
            width: 100% !important;
          }
          .chat-window-wrapper {
            display: ${showChatOnMobile ? 'block' : 'none'} !important;
            width: 100% !important;
            height: 100%;
          }
          .mobile-back-to-list-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </div>
  );
}
