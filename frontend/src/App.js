import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  Menu,
  X,
  Send,
  Paperclip,
  User,
  Bot,
  Settings,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Mic
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import SettingsModal from "./components/SettingsModal";
import LivingRobot from "./components/LivingRobot";


// Reusable CodeBlock component with Copy button
const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-lg overflow-hidden border border-gray-700">
      <div className="flex justify-between items-center px-4 py-2 bg-gray-950 text-gray-400 text-xs font-mono">
        <span>{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-gray-100 transition-colors"
        >
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          background: '#030712',
          padding: '1rem',
          fontSize: '0.875rem'
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

// Reusable MessageCopyButton component
const MessageCopyButton = ({ text, role }) => {
  const [copied, setCopied] = useState(false);

  // Do not show for user messages
  if (role === 'user') return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <button
        onClick={handleCopy}
        className="p-1.5 rounded-lg bg-gray-800/40 hover:bg-gray-700/80 text-[var(--text-muted)] hover:text-indigo-400 transition-all backdrop-blur-sm border border-white/5 shadow-sm"
        title="Copy message"
      >
        {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
      </button>
    </div>
  );
};

function App() {
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem("ai_chat_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({
    appearance: 'dark',
    language: 'English',
    responseLength: 'medium',
    toneStyle: 'professional',
    userName: '',
    userRole: '',
    memoryEnabled: true,
    aboutMe: '',
    respondHow: '',
    codeFormatting: true,
    markdown: true,
    emojis: true,
    systemPromptOverride: '',
    model: 'llama3'
  });
  const [availableModels, setAvailableModels] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [robotState, setRobotState] = useState('idle');


  const chatBoxRef = useRef(null);
  const textareaRef = useRef(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem("ai_chat_history", JSON.stringify(conversations));
  }, [conversations]);

  // Sync current conversation messages with activeId
  useEffect(() => {
    // Check for shared chat in URL hash
    const hashData = window.location.hash.slice(1);
    if (hashData.startsWith('share=')) {
      try {
        const decoded = JSON.parse(atob(hashData.split('=')[1]));
        setMessages(decoded.messages);
        setActiveId('shared');
        // Clean URL after loading
        window.history.replaceState(null, '', window.location.pathname);
        return;
      } catch (e) {
        console.error("Failed to parse shared chat", e);
      }
    }

    if (activeId) {
      const active = conversations.find(c => c.id === activeId);
      if (active) {
        setMessages(active.messages);
        // Sync with backend memory
        fetch("http://localhost:8000/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(active.messages.map(m => ({
            role: m.role === 'bot' ? 'assistant' : 'user',
            content: m.text
          })))
        }).catch(err => console.error("Restore failed:", err));
      }
    } else {
      setMessages([]);
    }
  }, [activeId]);

  // UI Effects
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTo({ top: chatBoxRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, isTyping]);

  // Fetch models
  useEffect(() => {
    fetch("http://localhost:8000/models")
      .then(res => res.json())
      .then(data => setAvailableModels(data.models))
      .catch(err => console.error("Models fetch failed:", err));
  }, []);

  const updateSettings = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleClearMemory = async () => {
    try {
      await fetch("http://localhost:8000/clear", { method: "POST" });
      alert("Backend Memory wiped!");
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteChats = () => {
    if (window.confirm("Nuclear option? This wipes ALL local and cloud history.")) {
      setConversations([]);
      setMessages([]);
      setActiveId(null);
      handleClearMemory();
    }
  };

  const startNewChat = async () => {
    setActiveId(null);
    setMessages([]);
    setInput("");
    await fetch("http://localhost:8000/clear", { method: "POST" });
  };

  const handleExportChats = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(conversations, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "chat_history_" + Date.now() + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const switchConversation = (id) => {
    setActiveId(id);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const deleteConversation = (e, id) => {
    e.stopPropagation();
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  };

  const sendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { role: "user", text: input, timestamp };

    // Create new conversation if none active
    let currentId = activeId;
    if (!currentId) {
      currentId = Date.now().toString();
      const newConv = {
        id: currentId,
        title: input.slice(0, 30) + (input.length > 30 ? "..." : ""),
        timestamp: new Date().toLocaleDateString(),
        messages: [userMsg]
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveId(currentId);
    } else {
      setConversations(prev => prev.map(c =>
        c.id === currentId ? { ...c, messages: [...c.messages, userMsg] } : c
      ));
    }

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput("");
    setIsTyping(true);
    setRobotState('thinking');


    try {
      const historyPayload = messages.map(m => ({
        role: m.role === 'bot' ? 'assistant' : 'user',
        content: m.text
      }));

      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentInput,
          settings,
          history: historyPayload
        })
      });

      const data = await res.json();
      const botMsg = {
        role: "bot",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
      setConversations(prev => prev.map(c =>
        c.id === currentId ? { ...c, messages: [...c.messages, botMsg] } : c
      ));

      setRobotState('happy');
      setTimeout(() => setRobotState('idle'), 2000);

    } catch (error) {
      console.error(error);
      setRobotState('error');
      setTimeout(() => setRobotState('idle'), 3000);
    } finally {
      setIsTyping(false);
    }
  };


  const recognitionRef = useRef(null);

  const toggleListening = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setRobotState('listening');
    };

    recognition.onend = () => {
      setIsListening(false);
      setRobotState(prev => prev === 'listening' ? 'idle' : prev);
    };


    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => prev + (prev.length > 0 ? " " : "") + transcript);
    };

    recognition.start();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-300 ${settings.appearance === 'light' ? 'light-mode bg-[var(--bg-main)] text-[var(--text-main)]' : 'bg-[var(--bg-main)] text-[var(--text-main)]'}`}>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 border-r transition-all duration-300 ease-in-out lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        bg-[var(--bg-sidebar)] border-[var(--border-color)]
      `}>
        <div className="flex flex-col h-full">
          <div className="p-4 space-y-4">
            <button
              onClick={startNewChat}
              className="flex items-center gap-2 w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg active:scale-95"
            >
              <Plus size={18} />
              <span className="font-bold text-sm">New Chat</span>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 space-y-1 py-4 custom-scrollbar">
            <h3 className="text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest mb-4 px-3 flex justify-between items-center">
              <span>Chat History</span>
              <span className="bg-indigo-500/10 text-indigo-500 px-1.5 py-0.5 rounded text-[9px]">{conversations.length}</span>
            </h3>

            {conversations.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] px-3 italic opacity-60">No recent chats.</p>
            ) : (
              conversations.map(conv => (
                <div
                  key={conv.id}
                  onClick={() => switchConversation(conv.id)}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all border-l-2 ${activeId === conv.id
                    ? 'bg-indigo-600/5 border-indigo-500 text-indigo-500'
                    : 'border-transparent text-[var(--text-main)] hover:bg-[var(--settings-item-hover)]'
                    }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate leading-tight">{conv.title}</p>
                  </div>
                  <button
                    onClick={(e) => deleteConversation(e, conv.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 hover:text-red-500 rounded transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))
            )}
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-sidebar)]">
            <div className="flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-sm font-black text-white shadow-lg">
                  {settings.userName ? settings.userName[0].toUpperCase() : <User size={20} />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--text-main)] truncate max-w-[100px]">{settings.userName || 'Guest'}</p>
                  <p className="text-[10px] text-[var(--text-muted)] truncate">{settings.userRole || 'AI Explorer'}</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 text-[var(--text-muted)] hover:text-indigo-500 transition-colors"
              >
                <Settings size={20} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden main-chat-container">
        <header className="glass-morphism h-16 flex items-center justify-between px-6 border-b z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 lg:hidden hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors">
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center p-1.5 shadow-md border border-white/10 ring-1 ring-white/5">
                <LivingRobot state={robotState} size={20} />
              </div>
              <h1 className="font-bold text-lg text-indigo-500 tracking-tight">AI Assistant</h1>
            </div>


          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                const active = conversations.find(c => c.id === activeId);
                if (!active) return alert("Select a conversation to share!");

                const shareData = btoa(JSON.stringify({
                  title: active.title,
                  messages: active.messages
                }));
                const shareLink = `${window.location.origin}${window.location.pathname}#share=${shareData}`;

                navigator.clipboard.writeText(shareLink);
                alert("Shareable link copied to clipboard!");
              }}
              className="p-2.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors text-[var(--text-muted)] hover:text-indigo-500"
              title="Share Chat"
            >
              <Share2 size={20} />
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors text-[var(--text-muted)]"
            >
              <Settings size={20} />
            </button>
          </div>
        </header>

        <section ref={chatBoxRef} className="flex-1 overflow-y-auto px-4 py-8 custom-scrollbar">
          <div className="max-w-3xl mx-auto space-y-8">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-8 pt-20 animate-in fade-in zoom-in-95 duration-700">
                <div className="relative">
                  <div className="absolute -inset-4 bg-indigo-500/20 blur-3xl rounded-full"></div>
                  <div className="relative p-8 bg-indigo-600/10 rounded-[2.5rem] border border-indigo-500/20 ring-1 ring-indigo-500/20">
                    <LivingRobot state={robotState} size={64} className="text-indigo-500" />
                  </div>

                </div>
                <div className="space-y-3">
                  <h3 className="text-3xl font-black text-[var(--text-main)] tracking-tight">How can I help you?</h3>
                  <p className="text-sm text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed opacity-60">I can answer questions, write code, or just chat. What's on your mind?</p>
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex w-full gap-4 animate-in slide-in-from-bottom-2 group ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role !== 'user' && (
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg border bg-[var(--bg-card)] border-[var(--border-color)] text-indigo-500">
                      <LivingRobot state="idle" size={24} />
                    </div>

                  )}
                  <div className={`flex flex-col max-w-[85%] ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`relative px-5 py-4 shadow-sm border group ${m.role === 'user' ? 'bg-[var(--user-bubble-bg)] text-[var(--user-bubble-text)] border-[var(--border-color)] rounded-2xl rounded-tr-none' : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] rounded-2xl rounded-tl-none'}`}>
                      <div className={`prose max-w-none text-[15px] ${m.role === 'user' ? 'prose-invert' : 'prose-slate dark:prose-invert'}`}>
                        {settings.markdown ? (
                          <ReactMarkdown
                            components={{
                              code({ node, inline, className, children, ...props }) {
                                const match = /language-(\w+)/.exec(className || '');
                                return !inline && settings.codeFormatting ? (
                                  <CodeBlock language={match ? match[1] : ''} value={String(children).replace(/\n$/, '')} />
                                ) : (
                                  <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-black/30 font-mono text-xs" {...props}>{children}</code>
                                );
                              }
                            }}
                          >
                            {m.text}
                          </ReactMarkdown>
                        ) : (
                          <p className="whitespace-pre-wrap">{m.text}</p>
                        )}
                      </div>
                      <MessageCopyButton text={m.text} role={m.role} />
                    </div>
                  </div>
                </div>
              ))
            )}
            {isTyping && (
              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)] flex items-center justify-center text-indigo-500">
                  <LivingRobot state="thinking" size={24} />
                </div>

                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] px-5 py-3.5 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
                  <span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="p-6 w-full border-t border-[var(--border-color)] bg-transparent">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={sendMessage} className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-color)] shadow-lg overflow-hidden focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all duration-300">
              <div className="flex items-end px-4 py-3 gap-2">
                <button type="button" className="p-2 text-[var(--text-muted)] hover:text-indigo-500 transition-colors mb-1 rounded-lg hover:bg-white/5">
                  <Paperclip size={20} />
                </button>
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-2 transition-colors mb-1 rounded-lg hover:bg-white/5 ${isListening ? 'text-red-500 animate-pulse' : 'text-[var(--text-muted)] hover:text-indigo-500'}`}
                >
                  <Mic size={20} />
                </button>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything..."
                  rows={1}
                  id="chat-input"
                  className="flex-1 max-h-32 bg-transparent border-none focus:ring-0 text-[15px] py-2 text-[var(--text-main)] placeholder:text-gray-500 placeholder:opacity-70 resize-none custom-scrollbar"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className={`p-2.5 rounded-xl transition-all mb-1 ${input.trim() && !isTyping ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-500 active:scale-95' : 'text-[var(--text-muted)] opacity-30 cursor-not-allowed'}`}
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
            <footer className="mt-4">
              <p className="text-center text-[10px] text-[var(--text-muted)] font-medium uppercase tracking-[0.1em] opacity-40">
                Privacy Protected • AI Assistant v1.2 • Powered by Ollama
              </p>
            </footer>
          </div>
        </section>
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        updateSettings={updateSettings}
        onClearMemory={handleClearMemory}
        onDeleteChats={handleDeleteChats}
        onExportChats={handleExportChats}
        availableModels={availableModels}
      />
    </div>
  );
}

export default App;
