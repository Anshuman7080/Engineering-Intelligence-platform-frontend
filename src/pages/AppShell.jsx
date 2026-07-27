import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Menu, X, Terminal, AlertCircle, Loader2 } from "lucide-react";
import { fetchRepos, createRepo, deleteRepo } from "../services/operations/repoAPI";
import { ingestRepository } from "../services/operations/repoAPI";
import { fetchConversations, deleteConversation } from "../services/operations/chatAPI";
import Sidebar from "../components/Sidebar";
import ChatPanel from "../components/ChatPanel";
import Modal from "../components/Modal";

export function AppShell() {
  const dispatch = useDispatch();


  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [repoToDelete, setRepoToDelete] = useState(null);
  const [convToDelete, setConvToDelete] = useState(null);
  

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  

  const [repoUrl, setRepoUrl] = useState("");
  const [ingestError, setIngestError] = useState("");

  const { activeRepoId, ingesting } = useSelector((state) => state.repos);
  const {token}=useSelector((state)=>state.auth);
  // console.log("activeRepoId===>>>>",activeRepoId)

 
  useEffect(() => {
    dispatch(fetchRepos(token));
  }, [dispatch]);

 
  useEffect(() => {
    if (activeRepoId) {
      dispatch(fetchConversations({"repository_id":activeRepoId,token}));
    }

    setIsMobileDrawerOpen(false);
  }, [activeRepoId, dispatch]);

  const handleIngestSubmit = async (e) => {
    e.preventDefault();
    setIngestError("");

    if (!repoUrl.trim()) {
      setIngestError("Repository URL is required.");
      return;
    }

    if (!/^https?:\/\/(www\.)?github\.com\/[\w-]+\/[\w.-]+$/.test(repoUrl.trim())) {
      setIngestError("Please provide a valid GitHub repository URL (e.g. https://github.com/user/repo)");
      return;
    }

    try {
     await  dispatch(ingestRepository({"repository_url":repoUrl.trim(),token}));
      setRepoUrl("");
      setIsIngestModalOpen(false);
    }catch (err) {
  const message =
    err instanceof Error ? err.message : "Failed to ingest repository.";
  setIngestError(message);
}

  };

  const handleConfirmDeleteRepo = () => {
    if (repoToDelete) {
      dispatch(deleteRepo({"repository_id":repoToDelete.id,token}));
      setRepoToDelete(null);
    }
  };

  const handleConfirmDeleteConv = () => {
    if (convToDelete) {
      dispatch(deleteConversation({"conversation_id":convToDelete.id,token}));
      setConvToDelete(null);
    }
  };


  return (
    <div className="h-screen w-screen flex bg-[#07080b] text-gray-200 overflow-hidden font-sans">
      
     
      <div className="hidden md:block h-full shrink-0">
        <Sidebar
          onIngestClick={() => setIsIngestModalOpen(true)}
          onDeleteRepoClick={(repo) => setRepoToDelete(repo)}
          onDeleteConvClick={(conv) => setConvToDelete(conv)}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />
      </div>

     
      {isMobileDrawerOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
         
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setIsMobileDrawerOpen(false)}
          />
        
          <div className="relative flex flex-col w-72 h-full bg-[#0f111a] border-r border-[#1f2232] transform transition-transform duration-300 translate-x-0 animate-in slide-in-from-left duration-300">
            <div className="absolute top-3.5 right-3.5">
              <button 
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-200 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 min-h-0 pt-8">
              <Sidebar
                onIngestClick={() => {
                  setIsMobileDrawerOpen(false);
                  setIsIngestModalOpen(true);
                }}
                onDeleteRepoClick={(repo) => {
                  setIsMobileDrawerOpen(false);
                  setRepoToDelete(repo);
                }}
                onDeleteConvClick={(conv) => {
                  setIsMobileDrawerOpen(false);
                  setConvToDelete(conv);
                }}
                isCollapsed={false}
                setIsCollapsed={() => {}}
              />
            </div>
          </div>
        </div>
      )}

    
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        
        {/* Mobile Header Bar (Only visible under medium breakpoint) */}
        <header className="md:hidden h-14 bg-[#0c0d15] border-b border-[#1f2232] px-4 flex items-center justify-between shrink-0 select-none">
          <button
            onClick={() => setIsMobileDrawerOpen(true)}
            className="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-[#181a24] rounded-lg transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          <div className="flex items-center gap-1.5">
            <Terminal size={14} className="text-purple-400" />
            <span className="font-bold text-xs tracking-tight text-gray-300">RAG Codebase</span>
          </div>

          <div className="w-8" /> {/* Visual spacer */}
        </header>

        {/* Chat Workspace Panel */}
        <ChatPanel 
          onIngestClick={() => setIsIngestModalOpen(true)} 
        />
      </div>

     
      <Modal
        isOpen={isIngestModalOpen}
        onClose={() => {
          if (!ingesting) {
            setIsIngestModalOpen(false);
            setIngestError("");
            setRepoUrl("");
          }
        }}
        title="Ingest Repository"
      >
        <form onSubmit={handleIngestSubmit} className="space-y-4">
          <p className="text-xs text-gray-400 leading-relaxed">
            Provide only PythonGitHub repository HTTPS URL. We will scan all files, indexes, and directory setups to allow you to perform code QA.
          </p>

          {ingestError && (
            <div className="flex items-start gap-2 p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-red-200 text-xs">
              <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={14} />
              <span>{ingestError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xxs font-bold text-gray-400 uppercase tracking-wider">GitHub Repository URL</label>
            <input
              type="text"
              placeholder="https://github.com/username/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              disabled={ingesting}
              className="w-full bg-[#131522] border border-[#202438] focus:border-purple-500/60 rounded-xl py-2.5 px-4 text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500/30 transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#1f2232]">
            <button
              type="button"
              onClick={() => {
                setIsIngestModalOpen(false);
                setIngestError("");
                setRepoUrl("");
              }}
              disabled={ingesting}
              className="px-4 py-2 border border-[#202438] hover:bg-[#181a24] text-gray-300 rounded-xl text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={ingesting}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {ingesting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Ingesting...</span>
                </>
              ) : (
                <span>Ingest Codebase</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

     
      <Modal
        isOpen={!!repoToDelete}
        onClose={() => setRepoToDelete(null)}
        title="Delete Repository"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-300 leading-relaxed">
            Are you sure you want to delete <strong className="text-gray-100">{repoToDelete?.repository_name}</strong>?
          </p>
          <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-lg text-red-200 text-xs">
            <strong>Warning:</strong> This action cannot be undone. It will remove the indexed codebase records and delete all associated chat conversations.
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-[#1f2232]">
            <button
              onClick={() => setRepoToDelete(null)}
              className="px-4 py-2 border border-[#202438] hover:bg-[#181a24] text-gray-300 rounded-xl text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDeleteRepo}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>

     
      <Modal
        isOpen={!!convToDelete}
        onClose={() => setConvToDelete(null)}
        title="Delete Chat Thread"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-300 leading-relaxed">
            Are you sure you want to delete the chat thread <strong className="text-gray-100">"{convToDelete?.title}"</strong>?
          </p>
          <div className="flex justify-end gap-3 pt-3 border-t border-[#1f2232]">
            <button
              onClick={() => setConvToDelete(null)}
              className="px-4 py-2 border border-[#202438] hover:bg-[#181a24] text-gray-300 rounded-xl text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDeleteConv}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              Delete Thread
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
}

export default AppShell;
