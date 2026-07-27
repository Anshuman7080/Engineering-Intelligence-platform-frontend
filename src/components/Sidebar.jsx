import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { 
  FolderPlus, 
  MessageSquare, 
  Plus, 
  Trash2, 
  LogOut, 
  ChevronLeft, 
  ChevronRight, 
  Terminal, 
  Folder,
  History,
  UserCheck
} from "lucide-react";
import { setActiveRepoId } from "../store/repoSlice";
import { setActiveConversationId, clearActiveConversation } from "../store/chatSlice";
import {fetchConversationDetails} from "../services/operations/chatAPI"
import { logoutUser } from "../services/operations/authAPI";
import { checkAuth } from "../services/operations/authAPI";

export function Sidebar({ 
  onIngestClick, 
  onDeleteRepoClick, 
  onDeleteConvClick,
  isCollapsed,
  setIsCollapsed
}) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { repos, activeRepoId, ingesting, ingestingUrl ,loading} = useSelector((state) => state.repos);
  const { conversations, activeConversationId,  loadingConversations} = useSelector((state) => state.chat);
  const {token}=useSelector((state)=>state.auth);
  // console.log("user is",user);

  // console.log("conversations are--->",conversations);
  // console.log("activeConversationId---",activeConversationId)

  const activeRepo = repos.find((r) => r.id === activeRepoId);

const handleSelectRepo = (repoId) => {
    dispatch(setActiveRepoId(repoId));
    dispatch(clearActiveConversation());

    dispatch(
        fetchConversations({
            repository_id: repoId,
            token,
        })
    );
};

const handleSelectConversation = (convId) => {

    dispatch(
        fetchConversationDetails({
            conversation_id: convId,
            token,
        })
    );

};



useEffect(()=>{
     if(token){
      console.log("coming in checkAuth");
      dispatch(checkAuth(token));
     }
},[]);

  const handleNewConversation = (e, repoId) => {
    e.stopPropagation();
    dispatch(clearActiveConversation());
  };

  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      dispatch(logoutUser());
    }
  };

 
  const getInitials = () => {
    if (!user || !user.username) return "U";
    return user.username.substring(0, 2).toUpperCase();
  };

  if (isCollapsed) {
    return (
      <aside className="w-16 h-full bg-[#0f111a] border-r border-[#1f2232] flex flex-col items-center py-4 justify-between transition-all duration-300 relative select-none z-20">
        <div className="flex flex-col items-center gap-6 w-full">
          {/* Logo / Expand Toggle */}
          <button 
            onClick={() => setIsCollapsed(false)}
            className="p-2 text-purple-400 hover:text-purple-300 hover:bg-[#181a24] rounded-xl transition-colors cursor-pointer"
            title="Expand Sidebar"
          >
            <ChevronRight size={20} />
          </button>

          {/* Quick Ingest Icon */}
          <button
            onClick={onIngestClick}
            className="p-3 bg-purple-600/10 border border-purple-500/20 hover:border-purple-500/40 text-purple-400 rounded-xl transition-all hover:scale-105 cursor-pointer"
            title="Ingest Repository"
          >
            <FolderPlus size={18} />
          </button>

          <div className="w-8 h-[1px] bg-[#1f2232]" />

          {/* Repo Icon List */}
          <div className="flex flex-col gap-3 w-full items-center max-h-[50vh] overflow-y-auto scrollbar-none">
            {repos?.map((repo) => {
              const isActive = repo.id === activeRepoId;
              return (
                <button
                  key={repo.id}
                  onClick={() => handleSelectRepo(repo.id)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs uppercase transition-all cursor-pointer ${
                    isActive 
                      ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20" 
                      : "bg-[#181a24] text-gray-400 hover:text-gray-200 border border-[#202334]"
                  }`}
                  title={repo.repository_name}
                >
                  {repo.repository_name.substring(0, 2)}
                </button>
              );
            })}

            {/* Ingesting State Loader */}
            {ingesting && (
              <div 
                className="w-10 h-10 rounded-xl bg-purple-950/20 border border-purple-500/30 flex items-center justify-center text-purple-400 animate-pulse"
                title={`Ingesting ${ingestingUrl}...`}
              >
                <Terminal size={14} className="animate-spin" />
              </div>
            )}
          </div>
        </div>

        {/* Profile / Logout area */}
        <div className="flex flex-col items-center gap-4">
          <div 
            className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-600/10 border border-purple-400/20"
            title={`${user?.username || 'User'} (${user?.email || ''})`}
          >
            {getInitials()}
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="w-72 h-full bg-[#0f111a] border-r border-[#1f2232] flex flex-col py-4 justify-between transition-all duration-300 relative select-none z-20">
      
   
      <div className="flex flex-col flex-1 min-h-0">
        
      
        <div className="flex items-center justify-between px-4 pb-4 border-b border-[#1f2232]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-600/20 border border-purple-500/30 rounded-lg flex items-center justify-center">
              <Terminal className="text-purple-400" size={16} />
            </div>
            <span className="font-bold text-gray-200 tracking-tight text-sm">RAG Codebase AI</span>
          </div>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 text-gray-400 hover:text-gray-200 hover:bg-[#181a24] rounded-lg transition-colors cursor-pointer"
            title="Collapse Sidebar"
          >
            <ChevronLeft size={16} />
          </button>
        </div>

       
        <div className="px-4 py-3">
          <button
            onClick={onIngestClick}
            className="w-full bg-[#181a24] hover:bg-[#1f2232] border border-[#202437] hover:border-purple-500/30 text-gray-200 text-sm font-medium py-2 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
          >
            <FolderPlus size={16} className="text-purple-400" />
            <span>Ingest Repository</span>
          </button>
        </div>

     
        <div className="flex-1 overflow-y-auto px-2 space-y-4 py-2 scrollbar-thin">
          <div>
            <h4 className="px-2 text-xxs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5 select-none">
              <Folder size={11} />
              <span>Repositories</span>
            </h4>
            
           {loading ? (
              <div className="flex items-center justify-center py-8">
                <Terminal size={18} className="animate-spin text-purple-400" />
                <span className="ml-2 text-sm text-gray-400">
                  Loading repositories...
                </span>
              </div>
            ) : repos.length === 0 && !ingesting ? (
              <div className="px-3 py-4 text-xs text-gray-500 italic text-center bg-[#141622]/40 rounded-xl border border-[#1f2232]/50 my-1">
                No repositories ingested yet.
              </div>
            ) : null}

            <div className="space-y-1">
              {repos?.map((repo) => {
                const isActive = repo.id === activeRepoId;
                
                return (
                  <div key={repo.id} className="group flex flex-col rounded-xl overflow-hidden">
                   
                    <div
                      onClick={() => handleSelectRepo(repo.id)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                        isActive
                          ? "bg-purple-950/20 text-purple-200 border border-purple-500/20 shadow-sm"
                          : "text-gray-400 hover:text-gray-200 hover:bg-[#131522]"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Folder 
                          size={15} 
                          className={isActive ? "text-purple-400 shrink-0" : "text-gray-500 shrink-0"} 
                        />
                        <span className="text-sm font-semibold truncate select-all">{repo.repository_name}</span>
                      </div>
                      
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleNewConversation(e, repo.id)}
                          className="p-1 text-gray-500 hover:text-purple-400 hover:bg-[#181a24] rounded transition-colors cursor-pointer"
                          title="New Chat"
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRepoClick(repo);
                          }}
                          className="p-1 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                          title="Delete Repo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    
                    {isActive && (
                      <div className="mt-1 pl-4 pr-1 py-1 border-l-2 border-purple-500/20 space-y-1 animate-in slide-in-from-top-2 duration-200">
                        
                        <div className="flex justify-between items-center px-2 py-1 text-xxs font-semibold uppercase text-gray-500 select-none">
                          <span className="flex items-center gap-1"><History size={10} /> Chats</span>
                          <button
                            onClick={(e) => handleNewConversation(e, repo.id)}
                            className="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus size={10} /> New
                          </button>
                        </div>

                       {loadingConversations ? (
                            <div className="flex items-center gap-2 px-2 py-3 text-purple-400">
                              <Terminal size={14} className="animate-spin" />
                              <span className="text-xs">Loading conversations...</span>
                            </div>
                          ) : conversations.length === 0 ? (
                            <div className="px-2 py-2 text-xxs text-gray-600 italic">
                              No conversations yet
                            </div>
                          ) : (
                            conversations?.map((conv) => {
                              const isConvActive = conv.id === activeConversationId;

                              return (
                                <div
                                  key={conv.id}
                                  onClick={() => handleSelectConversation(conv.id)}
                                  className={`group/conv flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer text-xs transition-all ${
                                    isConvActive
                                      ? "bg-[#181a24] text-purple-300 font-medium"
                                      : "text-gray-400 hover:text-gray-200 hover:bg-[#141622]/60"
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <MessageSquare
                                      size={13}
                                      className={
                                        isConvActive
                                          ? "text-purple-400 shrink-0"
                                          : "text-gray-500 shrink-0"
                                      }
                                    />
                                    <span className="truncate">{conv.title}</span>
                                  </div>

                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteConvClick(conv);
                                    }}
                                    className="opacity-0 group-hover/conv:opacity-100 p-0.5 text-gray-500 hover:text-red-400 rounded transition-opacity cursor-pointer shrink-0"
                                    title="Delete Conversation"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              );
                            })
                          )}
                      </div>
                    )}
                  </div>
                );
              })}

             
              {ingesting && (
                <div className="flex items-center justify-between px-3 py-2.5 rounded-xl border border-dashed border-purple-500/20 bg-purple-950/5 text-purple-400 animate-pulse-slow">
                  <div className="flex items-center gap-2 min-w-0">
                    <Terminal size={14} className="animate-spin shrink-0" />
                    <span className="text-sm font-semibold truncate italic">Ingesting...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

     
      <div className="px-4 pt-4 border-t border-[#1f2232] flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-purple-600/10 border border-purple-400/20 shrink-0">
            {getInitials()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-200 truncate leading-none mb-0.5">
              {user?.username || "Developer"}
            </p>
            <p className="text-xxs text-gray-500 truncate leading-none">
              {user?.email || "developer@rag.ai"}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer shrink-0"
          title="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
