
const BASE_URL= import.meta.env.VITE_BASE_URL

// console.log(process.env.REACT_APP_BASE_URL);
console.log(" BASE_URL is ",BASE_URL);

export const authEndPoints = {

  SIGNUP_API: BASE_URL + "/auth/register",
  LOGIN_API: BASE_URL + "/auth/login",
  CHECKAUTH_API:BASE_URL+"/auth/me",
  LOGOUT_API:BASE_URL+"/auth/logoutUser"
}

export const chatEndPoints = {
  get_conversation: (repository_id) =>
    BASE_URL + `/chat/conversations/${repository_id}`,

  get_conversation_detail: (conversation_id) =>
    BASE_URL + `/chat/conversation/${conversation_id}`,

  chat_with_AI: BASE_URL + "/chat/question",

  delete_conversation: (conversation_id) =>
    BASE_URL + `/chat/conversation/${conversation_id}`,
};



export const repoEndPoints = {

    get_repository:BASE_URL + "/repositories/repos",
    create_repository:BASE_URL + "/repositories/create_repo",
    delete_repository:(repository_id)=>BASE_URL + `/repositories/${repository_id}`,
    ingest_repository:BASE_URL+"/ingest/"
}