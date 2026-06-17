import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Plus, Search, Trash2, Sparkles, FileText, Clock, Loader2 } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import type { ChatMessage } from '../types';
import { chatApi, documentsApi } from '../services/api';

export default function AIChat() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [activeConvo, setActiveConvo] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploadingFile, setUploadingFile] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConvo) {
      fetchMessages(activeConvo);
    } else {
      setMessages([]);
    }
  }, [activeConvo]);

  useEffect(scrollToBottom, [messages, isTyping, uploadingFile]);

  const fetchConversations = async () => {
    try {
      const res = await chatApi.getConversations();
      setConversations(res.data);
      if (!activeConvo && res.data.length > 0) {
        setActiveConvo(res.data[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch conversations', err);
    }
  };

  const fetchMessages = async (id: string) => {
    try {
      const res = await chatApi.getConversation(id);
      const msgs = res.data.messages.map((m: any, i: number) => ({
        id: m.id || `${id}-${i}`,
        ...m
      }));
      setMessages(msgs);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    try {
      const res = await chatApi.sendMessage(activeConvo, currentInput);
      const aiMsg = res.data.message;
      
      setMessages((prev) => [...prev, aiMsg]);
      
      if (!activeConvo) {
        setActiveConvo(res.data.conversation_id);
        fetchConversations();
      }
    } catch (err) {
      console.error('Failed to send message', err);
      setMessages((prev) => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;
    try {
      await chatApi.deleteConversation(id);
      if (activeConvo === id) {
        setActiveConvo(null);
      }
      fetchConversations();
    } catch (err) {
      console.error('Failed to delete conversation', err);
    }
  };

  const handleNewChat = () => {
    setActiveConvo(null);
    setMessages([]);
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setUploadingFile(true);
      
      try {
        const res = await documentsApi.upload(file, 'General');
        
        const sysMsg: ChatMessage = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `📄 **File Uploaded Successfully!**\n\nI have processed and indexed **${file.name}** under the **${res.data.subject}** subject. You can now ask questions specifically about its contents!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        
        setMessages((prev) => [...prev, sysMsg]);
      } catch (err) {
        console.error('Failed to upload file inside chat', err);
        alert('Failed to upload and index file.');
      } finally {
        setUploadingFile(false);
        e.target.value = '';
      }
    }
  };

  const filteredConvos = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const currentConvoObj = conversations.find(c => c.id === activeConvo);

  return (
    <div className="flex h-[calc(100vh-5rem)] gap-6 animate-fade-in">
      {/* Chat History Sidebar */}
      {sidebarOpen && (
        <div className="w-80 flex-shrink-0 flex flex-col glass-panel-solid overflow-hidden" id="chat-history-sidebar">
          <div className="p-4 border-b border-white/[0.06]">
            <button onClick={handleNewChat} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5" id="new-chat-btn">
              <Plus size={18} /> New Chat
            </button>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-lumina-outline" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-9 py-2 text-body-sm"
                id="chat-search"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-hide px-2 pb-2 space-y-1">
            {filteredConvos.map((convo) => (
              <button
                key={convo.id}
                onClick={() => setActiveConvo(convo.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors group ${
                  activeConvo === convo.id
                    ? 'bg-lumina-secondary-container/20 border border-lumina-primary-container/20'
                    : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-start justify-between">
                  <p className="text-body-sm font-medium text-lumina-on-surface truncate flex-1">{convo.title}</p>
                  <Trash2 
                    size={14} 
                    onClick={(e) => handleDelete(e, convo.id)}
                    className="text-lumina-outline opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5 hover:text-lumina-error z-10 relative" 
                  />
                </div>
                <p className="text-label-sm text-lumina-on-surface-variant truncate mt-1">{convo.last_message || 'New conversation'}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Clock size={10} className="text-lumina-outline" />
                  <span className="text-[10px] text-lumina-outline">{new Date(convo.timestamp).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col glass-panel-solid overflow-hidden" id="chat-main">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="ai-pulse" />
            <div>
              <h2 className="font-geist text-title-md text-lumina-on-surface">
                {currentConvoObj ? currentConvoObj.title : 'New AI Chat Session'}
              </h2>
              <p className="text-label-sm text-lumina-on-surface-variant">
                {messages.length} messages
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {messages.length === 0 && !isTyping && !uploadingFile && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-full bg-lumina-secondary-container/20 flex items-center justify-center mb-4">
                <Sparkles className="text-lumina-primary-container w-8 h-8" />
              </div>
              <h3 className="font-geist text-headline-sm text-lumina-on-surface mb-2">How can I help you study?</h3>
              <p className="text-body-md text-lumina-on-surface-variant max-w-md">
                Ask me questions about your uploaded documents, request summaries, or have me explain complex topics. You can attach a document directly below.
              </p>
            </div>
          )}
        
          {messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
            >
              <div className="max-w-[85%]">
                <div className={msg.role === 'user' ? 'msg-user' : 'msg-ai'}>
                  <div className="text-body-md text-lumina-on-surface whitespace-pre-wrap">
                    {msg.content}
                  </div>
                </div>
                {/* Source citations */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {msg.sources.map((src: any, i: number) => (
                      <span key={i} className="inline-flex items-center gap-1.5 text-[10px] font-geist text-lumina-primary-container bg-lumina-secondary-container/20 px-2 py-1 rounded-full">
                        <FileText size={10} />
                        {src.document_name}
                      </span>
                    ))}
                  </div>
                )}
                <p className={`text-[10px] text-lumina-outline mt-1.5 ${msg.role === 'user' ? 'text-right' : ''}`}>
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}

          {/* Uploading indicator */}
          {uploadingFile && (
            <div className="flex justify-start">
              <div className="msg-ai flex items-center gap-2">
                <Loader2 size={16} className="text-lumina-primary-container animate-spin" />
                <span className="text-body-sm text-lumina-on-surface-variant">Uploading and indexing document...</span>
              </div>
            </div>
          )}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="msg-ai flex items-center gap-2">
                <Sparkles size={16} className="text-lumina-primary-container animate-pulse" />
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-lumina-primary-container animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-lumina-primary-container animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-lumina-primary-container animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="px-6 py-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              style={{ display: 'none' }}
              accept=".pdf,.docx,.doc,.txt,.pptx,.md"
            />
            <button 
              onClick={handleAttachClick}
              disabled={uploadingFile}
              className="p-2.5 rounded-lg hover:bg-white/[0.05] transition-colors text-lumina-on-surface-variant disabled:opacity-40" 
              id="attach-file-btn"
            >
              <Paperclip size={20} />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about your study materials..."
              className="ai-input-bar flex-1"
              id="chat-input"
              disabled={isTyping || uploadingFile}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping || uploadingFile}
              className="btn-primary p-2.5 rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
              id="send-message-btn"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
