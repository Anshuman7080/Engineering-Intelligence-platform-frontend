# AI Repository Q&A Platform - Frontend

This is the frontend dashboard of the AI repository Q&A platform. It is a React application built with Vite, styled with Tailwind CSS, and powered by Redux Toolkit for clean state management.

It is currently configured in **UI-only mode** with persistent mock data to facilitate testing of layouts, micro-interactions, and visual flow.

## 🛠 Tech Stack

- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4 (native compiler plugin for Vite)
- **State Management**: Redux Toolkit & React-Redux
- **Routing**: React Router DOM v6
- **Icons**: Lucide React
- **Syntax & Markdown**: Custom lightweight renderer supporting Markdown headings, lists, bold text, inline code, and block code copy-to-clipboard blocks.

## 📁 Project Directory Structure

```text
frontend/
├── src/
│   ├── api/
│   │   └── mockApi.js       <-- Mock API layer simulating backend FastAPI schemas
│   ├── components/
│   │   ├── ChatPanel.jsx    <-- Selected repo dashboard, thread feed & sticky input
│   │   ├── MarkdownRenderer.jsx <-- Custom Markdown & syntax block formatter
│   │   ├── Modal.jsx        <-- Responsive dialog overlays (full-screen on mobile)
│   │   └── Sidebar.jsx      <-- Tree layout showing repos, chats & profile controls
│   ├── pages/
│   │   ├── AppShell.jsx     <-- Master layout, handles mobile drawers & modal triggers
│   │   ├── Login.jsx        <-- Centered glassmorphic card for login validations
│   │   └── Signup.jsx       <-- Centered glassmorphic card for registration
│   ├── store/
│   │   ├── authSlice.js     <-- Manages login, registration & session checks
│   │   ├── chatSlice.js     <-- Manages conversation lists & question response streams
│   │   ├── repoSlice.js     <-- Manages repository lists, status & cleanup
│   │   └── store.js         <-- Redux store configuration combining all slices
│   ├── App.css              <-- Cleared default styles
│   ├── App.jsx              <-- Top-level Routing and Redux provider setup
│   ├── index.css            <-- Core Tailwind v4 setup & custom dark-theme variables
│   └── main.jsx             <-- React entrypoint
├── package.json
└── vite.config.js
```

## 🔄 API Integration & Mocking

All communication with the backend is abstracted behind the service layer inside [mockApi.js](file:///c:/AI%20Engineering%20Intelligence%20Platform/frontend/src/api/mockApi.js).

The mock data shapes (field names, nesting, types) match the FastAPI backend response models exactly:
- **Authentication**: `RegisterRequest` / `LoginRequest` return an `AuthResponse` containing `{ access_token, token_type }`. `GET /auth/me` returns `UserResponse` (`id`, `username`, `email`).
- **Repositories**: `GET /repositories/` lists repos. `POST /repositories/` takes a URL and returns `RepositoryResponse` (`id`, `repository_name`, `repository_url`, `created_at`).
- **Chat & Conversations**: `POST /chat/question` sends `ChatRequest` and returns `ChatResponse` (`conversation_id`, `answer`). `GET /chat/conversations/{repo_id}` lists chats, `GET /chat/conversation/{conv_id}` gets messages list.

### Connecting the Real Backend

To wire up the real FastAPI backend later:
1. Replace imports or implementation inside [mockApi.js](file:///c:/AI%20Engineering%20Intelligence%20Platform/frontend/src/api/mockApi.js) with standard `fetch` or `axios` network requests targeting your API host.
2. The Redux store slices (e.g. `authSlice.js`, `repoSlice.js`, `chatSlice.js`) consume the service actions via `createAsyncThunk` and will automatically react to backend responses, requiring **no changes to any UI components**.

## 🚀 Running Locally

1. Install dependencies (if not already done):
   ```bash
   npm install
   ```
2. Run the local Vite dev server:
   ```bash
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```
