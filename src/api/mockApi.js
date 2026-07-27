// Mock API service layer for future backend integration.
// This mimics the FastAPI endpoints exactly as found in the backend:
// - /auth/register, /auth/login, /auth/me
// - /repositories (GET list, POST create, DELETE delete)
// - /ingest (POST start ingestion)
// - /chat/conversations/{repo_id} (GET list)
// - /chat/conversation/{conversation_id} (GET detail, DELETE delete)
// - /chat/question (POST query + generate AI response)
//
// Persistence is simulated using localStorage.

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getLocalStorageData = (key, defaultVal) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultVal;
  } catch (e) {
    return defaultVal;
  }
};

const setLocalStorageData = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("localStorage error:", e);
  }
};

// Initial mock data if localStorage is empty
const INITIAL_REPOS = [
  {
    id: "repo-1",
    repository_name: "react",
    repository_url: "https://github.com/facebook/react",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "completed",
  },
  {
    id: "repo-2",
    repository_name: "fastapi",
    repository_url: "https://github.com/fastapi/fastapi",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "completed",
  }
];

const INITIAL_CONVERSATIONS = [
  {
    id: "conv-1",
    repository_id: "repo-1",
    title: "Understanding React Fiber",
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    messages: [
      { role: "user", content: "What is React Fiber and how does it work?" },
      { role: "assistant", content: "React Fiber is the current reconciliation engine in React. Its main goal is to enable incremental rendering of the virtual DOM.\n\nKey features include:\n- Ability to split interruptible work into chunks.\n- Ability to prioritize, rebase and reuse work in progress.\n- Ability to yield back and forth between parents and children to support layout in React.\n\nHere is a simple conceptual representation of a Fiber node structure:\n\n```javascript\nfunction FiberNode(tag, pendingProps, key) {\n  // Instance\n  this.tag = tag;\n  this.key = key;\n  this.type = null;\n  this.stateNode = null;\n\n  // Fiber\n  this.return = null; // Parent fiber\n  this.child = null;  // First child fiber\n  this.sibling = null; // Sibling fiber\n  this.index = 0;\n  \n  this.memoizedState = null;\n  this.updateQueue = null;\n}\n```" }
    ]
  },
  {
    id: "conv-2",
    repository_id: "repo-1",
    title: "Hooks vs Classes",
    updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    messages: [
      { role: "user", content: "Should I migrate my class components to hooks?" },
      { role: "assistant", content: "There is no urgent need to rewrite existing class components that work fine, but you should prefer writing new components with hooks.\n\n**Why Hooks?**\n1. **Reusing stateful logic**: Easier to share custom hooks than using render props or higher-order components.\n2. **Complexity**: Keeps related code together (e.g., subscribing and unsubscribing in the same `useEffect` rather than split across lifecycle methods).\n3. **Understanding**: Classes can be confusing with `this` bindings." }
    ]
  },
  {
    id: "conv-3",
    repository_id: "repo-2",
    title: "FastAPI Dependency Injection",
    updated_at: new Date().toISOString(),
    messages: [
      { role: "user", content: "How does Depends work in FastAPI?" },
      { role: "assistant", content: "FastAPI has a very powerful Dependency Injection system built on top of `Depends`.\n\nHere is a code example showing how dependencies can be shared:\n\n```python\nfrom fastapi import Depends, FastAPI, HTTPException\n\napp = FastAPI()\n\ndef get_db_session():\n    db = SessionLocal()\n    try:\n        yield db\n    finally:\n        db.close()\n\n@app.get(\"/users/\")\ndef read_users(db = Depends(get_db_session)):\n    return db.query(User).all()\n```\n\nWhen a request hits this endpoint, FastAPI calls `get_db_session`, passes the yielded database session as `db`, runs the path operation, and executes the cleanup code (after `yield`) when the request completes." }
    ]
  }
];

// Initialize localStorage if not present
if (!localStorage.getItem("mock_users")) {
  setLocalStorageData("mock_users", [
    { id: "user-1", username: "admin", email: "admin@rag.ai", password: "password123" }
  ]);
}
if (!localStorage.getItem("mock_repos")) {
  setLocalStorageData("mock_repos", INITIAL_REPOS);
}
if (!localStorage.getItem("mock_conversations")) {
  setLocalStorageData("mock_conversations", INITIAL_CONVERSATIONS);
}

// Helper tools for simulating database
const getUsers = () => getLocalStorageData("mock_users", []);
const getRepos = () => getLocalStorageData("mock_repos", []);
const getConversations = () => getLocalStorageData("mock_conversations", []);
const saveRepos = (repos) => setLocalStorageData("mock_repos", repos);
const saveConversations = (convs) => setLocalStorageData("mock_conversations", convs);

export const mockApi = {
  auth: {
    register: async (username, email, password) => {
      await delay(800);
      const users = getUsers();
      if (users.some((u) => u.email === email)) {
        throw new Error("A user with this email already exists.");
      }
      const newUser = { id: `user-${Date.now()}`, username, email, password };
      users.push(newUser);
      setLocalStorageData("mock_users", users);

      // Return AuthResponse structure
      const token = btoa(JSON.stringify({ userId: newUser.id, email: newUser.email }));
      localStorage.setItem("mock_token", token);
      return { access_token: token, token_type: "bearer" };
    },

    login: async (email, password) => {
      await delay(800);
      const users = getUsers();
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user) {
        throw new Error("Invalid email or password.");
      }

      // Return AuthResponse structure
      const token = btoa(JSON.stringify({ userId: user.id, email: user.email }));
      localStorage.setItem("mock_token", token);
      return { access_token: token, token_type: "bearer" };
    },

    getMe: async () => {
      await delay(300);
      const token = localStorage.getItem("mock_token");
      if (!token) throw new Error("Unauthorized");
      try {
        const decoded = JSON.parse(atob(token));
        const users = getUsers();
        const user = users.find((u) => u.id === decoded.userId);
        if (!user) throw new Error("User not found");
        // Return UserResponse
        return { id: user.id, username: user.username, email: user.email };
      } catch (e) {
        throw new Error("Invalid token");
      }
    },

    logout: async () => {
      await delay(300);
      localStorage.removeItem("mock_token");
      return { success: true };
    }
  },

  repositories: {
    list: async () => {
      await delay(600);
      return getRepos();
    },

    create: async (repository_url) => {
      await delay(1200); // Ingestion simulation delay
      const repos = getRepos();
      if (repos.some((r) => r.repository_url === repository_url)) {
        throw new Error("This repository has already been added.");
      }

      // Parse repository name from URL
      let repository_name = "unknown-repo";
      try {
        const parts = repository_url.replace(/\/$/, "").split("/");
        repository_name = parts[parts.length - 1] || repository_name;
      } catch (e) {}

      const newRepo = {
        id: `repo-${Date.now()}`,
        repository_name,
        repository_url,
        created_at: new Date().toISOString(),
        status: "completed", // Starts active in our list
      };

      repos.push(newRepo);
      saveRepos(repos);
      return newRepo; // Returns RepositoryResponse
    },

    delete: async (repository_id) => {
      await delay(600);
      const repos = getRepos();
      const filteredRepos = repos.filter((r) => r.id !== repository_id);
      saveRepos(filteredRepos);

      // Clean up associated conversations
      const convs = getConversations();
      const filteredConvs = convs.filter((c) => c.repository_id !== repository_id);
      saveConversations(filteredConvs);

      return { message: "Repository deleted successfully." };
    }
  },

  chat: {
    listConversations: async (repository_id) => {
      await delay(400);
      const convs = getConversations();
      // Filter conversations for this repository
      const repoConvs = convs.filter((c) => c.repository_id === repository_id);
      // Return ConversationItem format (id, title, updated_at)
      return repoConvs.map((c) => ({
        id: c.id,
        title: c.title,
        updated_at: c.updated_at,
      }));
    },

    getConversation: async (conversation_id) => {
      await delay(400);
      const convs = getConversations();
      const conv = convs.find((c) => c.id === conversation_id);
      if (!conv) throw new Error("Conversation not found");
      // Return ConversationResponse format (id, repository_id, title, messages)
      return conv;
    },

    deleteConversation: async (conversation_id) => {
      await delay(400);
      const convs = getConversations();
      const filteredConvs = convs.filter((c) => c.id !== conversation_id);
      saveConversations(filteredConvs);
      return { success: true };
    },

    askQuestion: async (repository_id, conversation_id, question) => {
      await delay(1500); // Simulate AI response delay
      const convs = getConversations();
      const repos = getRepos();
      const repo = repos.find((r) => r.id === repository_id);
      const repoName = repo ? repo.repository_name : "this repository";

      let activeConvId = conversation_id;
      let isNew = false;
      let messages = [];

      if (!activeConvId) {
        // Create new conversation
        isNew = true;
        activeConvId = `conv-${Date.now()}`;
        const newConv = {
          id: activeConvId,
          repository_id,
          title: question.length > 30 ? question.substring(0, 30) + "..." : question,
          updated_at: new Date().toISOString(),
          messages: []
        };
        convs.push(newConv);
        saveConversations(convs);
      }

      // Add user message
      const currentConvs = getConversations();
      const targetConv = currentConvs.find((c) => c.id === activeConvId);
      if (!targetConv) throw new Error("Conversation failed to initialize");

      targetConv.messages.push({ role: "user", content: question });

      // Generate simulated response based on question
      let answer = "";
      const lowerQ = question.toLowerCase();
      if (lowerQ.includes("help") || lowerQ.includes("api") || lowerQ.includes("route")) {
        answer = `In **${repoName}**, API routing is configured using standard routing files. Here is an example code structure of how you might declare endpoint routers in your application:\n\n\`\`\`javascript\nimport express from 'express';\nconst router = express.Router();\n\n// GET details endpoint\nrouter.get('/details', (req, res) => {\n  res.json({\n    repository: "${repoName}",\n    status: "active",\n    version: "1.0.0"\n  });\n});\n\nexport default router;\n\`\`\`\n\nWould you like me to analyze any specific route handler in this directory?`;
      } else if (lowerQ.includes("error") || lowerQ.includes("bug") || lowerQ.includes("fail")) {
        answer = `I found some references to error handling in **${repoName}**. It seems the codebase relies on standard exception catching blocks:\n\n- Standard middleware catches unhandled rejections.\n- Validation errors are thrown as HTTP exceptions.\n\nHere is the common utility function used to format exception payloads:\n\n\`\`\`python\ndef format_error_response(status_code: int, message: str):\n    return {\n        "success": False,\n        "error": {\n            "code": status_code,\n            "message": message\n        }\n    }\n\`\`\`\n\nLet me know if you want me to inspect the stack trace details!`;
      } else {
        answer = `Thanks for asking about **${repoName}**! \n\nI scanned the codebase for references to your query: *"${question}"*.\n\nHere is a summary of what I found in the workspace:\n1. **Core architecture**: The project follows a modular structure where endpoints are separated from models and business logic layers.\n2. **Code components**: File structures are organized cleanly, making the application highly maintainable.\n\nLet's write a mock utility to process similar requests in the future:\n\`\`\`javascript\n// Utility function generated based on user query\nexport function processQuery(query) {\n  console.log("Analyzing query in ${repoName}:", query);\n  return {\n    success: true,\n    processedAt: new Date().toISOString()\n  };\n}\n\`\`\`\n\nLet me know if you would like me to write tests or search for other files!`;
      }

      targetConv.messages.push({ role: "assistant", content: answer });
      targetConv.updated_at = new Date().toISOString();

      // Update titles for new conversations if they exist
      if (isNew) {
        // Create title based on question
        targetConv.title = question.length > 25 ? question.substring(0, 25) + "..." : question;
      }

      saveConversations(currentConvs);

      // Return ChatResponse structure: conversation_id, answer
      return {
        conversation_id: activeConvId,
        answer
      };
    }
  }
};
