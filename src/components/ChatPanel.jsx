import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { 
  Send, 
  Terminal, 
  Sparkles, 
  Database,
  ArrowRight,
  Code2,
  FolderOpen,
  MessageSquarePlus,
  ArrowUpRight
} from "lucide-react";
import { appendUserMessage } from "../store/chatSlice";
import { MarkdownRenderer } from "./MarkdownRenderer";
import {askAiQuestion}  from "../services/operations/chatAPI"

export function ChatPanel({ onIngestClick }) {
  const [question, setQuestion] = useState("");
  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);
  const dispatch = useDispatch();

  const { repos, activeRepoId } = useSelector((state) => state.repos);
  const { activeConversation, activeConversationId, aiResponding,loadingActiveConversation } = useSelector((state) => state.chat);
  const {token}=useSelector((state)=>state.auth);
  const activeRepo = repos.find((r) => r.id === activeRepoId);
  // console.log("activaeConversation is --->",activeConversation)
  // console.log("activeRepo is",activeRepo);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [question]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiResponding]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || aiResponding) return;

    dispatch(
      askAiQuestion({
        repository_id: activeRepoId,
        conversation_id: activeConversationId === "temp" ? null : activeConversationId,
        question: question.trim(),
        token
      })
    );
    setQuestion("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handlePromptClick = (promptText) => {
    if (aiResponding) return;
    dispatch(
      askAiQuestion({
        repoId: activeRepoId,
        convId: activeConversationId === "temp" ? null : activeConversationId,
        question: promptText,
      })
    );
  };


  if (!activeRepo) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#07080b] relative select-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/5 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-lg text-center space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500 relative z-10">
          <div className="w-16 h-16 mx-auto bg-purple-600/10 border border-purple-500/30 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-600/5">
            <Database className="text-purple-400" size={32} />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-gray-100 sm:text-4xl">
              Ingest a codebase to begin
            </h1>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
              Connect a GitHub repository to ask questions, explain code flows, or generate unit tests based on your codebase structure.
            </p>
          </div>

          <button
            onClick={onIngestClick}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-purple-600/10 active:scale-95 transition-all cursor-pointer"
          >
            <span>Ingest Repository</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  
  const hasMessages = activeConversation?.messages && activeConversation.messages.length > 0;

  const SUGGESTED_PROMPTS = [
    { label: "Code Architecture", text: "What is the overall folder structure and architecture of this repository?" },
    { label: "Routing & APIs", text: "How are the API routes defined and handled in this codebase?" },
    { label: "Setup Guide", text: "How do I get started running and building this project locally?" }
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#07080b] min-w-0 relative">
      
      {/* Top Header Bar */}
      <header className="h-14 border-b border-[#1f2232] bg-[#0c0d15]/80 backdrop-blur px-6 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 bg-purple-600/10 border border-purple-500/30 rounded-md flex items-center justify-center shrink-0">
            <Code2 size={13} className="text-purple-400" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-gray-200 truncate leading-none mb-0.5">
              {activeRepo.repository_name}
            </h2>
            <p className="text-xxs text-gray-500 truncate leading-none">
              {activeRepo.repository_url}
            </p>
          </div>
        </div>
        
        {/* Repo metadata (desktop) */}
        <div className="hidden sm:flex items-center gap-2 text-xxs text-gray-500">
          <span className="px-2 py-0.5 bg-[#181a24] rounded-md border border-[#202334]">
            Status: {activeRepo.status}
          </span>
          <span>•</span>
          <span>Added {new Date(activeRepo.created_at).toLocaleDateString()}</span>
        </div>
      </header>

      
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 md:px-8 space-y-6 scrollbar-thin">

      {loadingActiveConversation ? (

    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">

      <div className="flex items-center justify-center py-6">
        <div className="flex items-center gap-3 text-purple-400">
          <Terminal size={20} className="animate-spin" />
          <span className="text-sm">Loading conversation...</span>
        </div>
      </div>

      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className={`flex gap-4 ${
            item % 2 === 0 ? "justify-end" : "justify-start"
          }`}
        >
          {item % 2 !== 0 && (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 shrink-0 animate-pulse" />
          )}

          <div
            className={`rounded-xl border ${
              item % 2 === 0
                ? "bg-[#181b28] border-purple-500/10 w-[60%]"
                : "bg-[#0f111a] border-[#1f2232] w-[75%]"
            } p-4 animate-pulse`}
          >
            <div className="h-3 bg-gray-700 rounded w-20 mb-4"></div>

            <div className="space-y-2">
              <div className="h-3 bg-gray-700 rounded w-full"></div>
              <div className="h-3 bg-gray-700 rounded w-5/6"></div>
              <div className="h-3 bg-gray-700 rounded w-3/4"></div>
            </div>
          </div>

          {item % 2 === 0 && (
            <div className="w-8 h-8 rounded-lg bg-purple-600 shrink-0 animate-pulse" />
          )}
        </div>
      ))}

    </div>

  ) :!hasMessages ? (
        
        <div className="max-w-2xl mx-auto h-full flex flex-col justify-center py-12 space-y-8 animate-in fade-in duration-300">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 mx-auto bg-purple-600/10 border border-purple-500/30 rounded-xl flex items-center justify-center">
                <Sparkles className="text-purple-400" size={22} />
              </div>
              <h3 className="text-xl font-bold text-gray-200">
                Ask anything about {activeRepo.repository_name}
              </h3>
              <p className="text-sm text-gray-400">
                Type your question below.....
              </p>
            </div>

           
          </div>
        ):( <div className="max-w-3xl mx-auto space-y-6">
            {activeConversation.messages.map((message, idx) => {
              const isUser = message.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex gap-4 p-4 rounded-xl border ${
                    isUser
                      ? "bg-[#181b28] border-purple-500/10 max-w-[85%] ml-auto flex-row-reverse"
                      : "bg-[#0f111a] border-[#1f2232] max-w-full"
                  } animate-in fade-in duration-300`}
                >
                  {/* User/AI avatar */}
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
                      isUser
                        ? "bg-purple-600 text-white"
                        : "bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-sm"
                    }`}
                  >
                    {isUser ? "U" : "AI"}
                  </div>

                  {/* Content Bubble */}
                  <div className="flex-1 overflow-hidden min-w-0">
                    <div className="text-xs font-semibold text-gray-500 mb-1 select-none">
                      {isUser ? "You" : "RAG Assistant"}
                    </div>
                    {isUser ? (
                      <p className="text-gray-200 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                        {message.content}
                      </p>
                    ) : (
                      <MarkdownRenderer content={message.content} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Simulated Typing Indicator */}
            {aiResponding && (
              <div className="flex gap-4 p-4 rounded-xl bg-[#0f111a] border border-[#1f2232] max-w-full animate-pulse-slow">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shrink-0 font-bold text-xs">
                  AI
                </div>
                <div className="flex-1 space-y-2 mt-1">
                  <div className="text-xs font-semibold text-gray-500 select-none">RAG Assistant is thinking...</div>
                  <div className="flex items-center gap-1 mt-3">
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce duration-300" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce duration-300" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce duration-300" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>)}
      </div>

      {/* Sticky Bottom Input Box */}
      <footer className="p-4 sm:p-6 bg-gradient-to-t from-[#07080b] via-[#07080b] to-transparent shrink-0">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto relative">
          <div className="relative flex items-end bg-[#0f111a] border border-[#1f2232] focus-within:border-purple-500/50 rounded-2xl p-2.5 transition-all shadow-xl">
            
            {/* Input Text Area */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={aiResponding}
              placeholder={`Ask a question about ${activeRepo.repository_name}...`}
              className="flex-1 bg-transparent border-0 outline-none focus:ring-0 text-gray-200 placeholder-gray-500 text-sm py-2 px-3 resize-none max-h-[200px] scrollbar-thin focus:outline-none"
            />

            {/* Send Controls */}
            <button
              type="submit"
              disabled={!question.trim() || aiResponding}
              className={`p-2.5 rounded-xl transition-all shadow-md shrink-0 flex items-center justify-center cursor-pointer ${
                question.trim() && !aiResponding
                  ? "bg-purple-600 hover:bg-purple-500 text-white hover:scale-105 active:scale-95"
                  : "bg-[#181a24] text-gray-600 pointer-events-none"
              }`}
              aria-label="Send query"
            >
              <Send size={15} />
            </button>
          </div>
          
          <div className="text-center text-xxs text-gray-600 mt-2 select-none">
            RAG Assistant answers queries based on indexing repository files. Answers may vary.
          </div>
        </form>
      </footer>

    </div>
  );
}

export default ChatPanel;
