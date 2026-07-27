
import {
  setConversations,
  setActiveConversation,
  setActiveConversationId,
  clearActiveConversation,
   appendAiMessage,
  appendUserMessage,
  setLoadingConversations,
  setLoadingActiveConversation,
  setAiResponding,
  setChatError,
  setConversationsForRepo,
  setCurrentRepoConversations,
    clearConversationCacheForRepo,
  removeConversation,

} from "../../store/chatSlice";
import { apiConnector } from "../apiconnector";
import { chatEndPoints } from "../apis";
const {get_conversation,
    get_conversation_detail,
    chat_with_AI,
    delete_conversation,}=chatEndPoints

export function fetchConversations({ repository_id, token }) {
  return async (dispatch, getState) => {

    const state = getState();

    const cached =
      state.chat.conversationsByRepo[repository_id];

    if (cached) {
      console.log("Conversation list loaded from cache");

      dispatch(setCurrentRepoConversations(repository_id));
      return;
    }

    dispatch(setLoadingConversations(true));
    dispatch(setChatError(null));

    try {

      const response = await apiConnector(
        "GET",
        get_conversation(repository_id),
        {},
        {
          Authorization: `Bearer ${token}`,
        }
      );

      dispatch(
        setConversationsForRepo({
          repositoryId: repository_id,
          conversations: response.data,
        })
      );

    } catch (error) {
      dispatch(setChatError(error.message));
    } finally {
      dispatch(setLoadingConversations(false));
    }
  };
}


export function fetchConversationDetails({conversation_id,token}) {
  return async (dispatch,getState) => {
    
    const state=getState();
    const cached=state.chat.conversationCache[conversation_id]
    if(cached){
      console.log("conversation loaded from cache");
      dispatch(setActiveConversation(cached));
      return;
    }

    dispatch(setLoadingActiveConversation(true));
    dispatch(setChatError(null));

    try {

      console.log("calling fetchConversationDetails")
      
      // console.log("get_conversation_details",get_conversation_detail(conversation_id))
      const response = await apiConnector("GET",get_conversation_detail(conversation_id),{}, 
        {Authorization: `Bearer ${token}`}
    )

    // console.log("response of fetch conv detail--->",response);
      const conversation=response?.data;
      const conversationId=response?.data?.id;
      console.log("conversation is",conversation);
      // console.log("conversation_id is",conversationId)
      // console.log("Clicked id",conversation_id)
      dispatch(setActiveConversation(conversation));
      // dispatch(setActiveConversationId(conversationId));
    } catch (error) {
      console.log("coming in error",error);
      dispatch(
        setChatError(error.message || "Failed to load conversation history")
      );
    } finally {
      dispatch(setLoadingActiveConversation(false));
    }
  };
}


export function askAiQuestion({repository_id, conversation_id, question,token}) {
  return async (dispatch) => {
    dispatch(setAiResponding(true));
    dispatch(setChatError(null));

    try {

      console.log("coming in ask AI question");

      dispatch(appendUserMessage(question));

      const result = await apiConnector("POST",chat_with_AI,{repository_id,conversation_id,question},
        {Authorization: `Bearer ${token}`},
      )

      console.log("result of ask question is",result);
     
      if (!conversation_id) {
        const response = await apiConnector("GET",get_conversation(repository_id),{},
        {Authorization: `Bearer ${token}` },
        );
        console.log("response of !conversation_id",response);
        const conversations=response?.data;
        // dispatch(setConversations(conversations));
        dispatch(
          setConversationsForRepo({
              repositoryId: repository_id,
              conversations,
          })
      );
      }

     dispatch(
    appendAiMessage({
        conversation_id: result.data.conversation_id,
        answer: result.data.answer,
    })
);
   
    } catch (error) {
      console.log("error is ",error);
      dispatch(setChatError(error.message || "Failed to get AI response"));

    
      if (
        !conversation_id ||
        (conversation_id === "temp")
      ) {
        dispatch(clearActiveConversation());
      } else {
        
        const response = await apiConnector("GET",get_conversation(repository_id),{},
        {Authorization: `Bearer ${token}` },
        );

        console.log("response of get_conversation in error",response);
        const conversations=response?.data;
        dispatch(setActiveConversation(conversations));
      }
    } finally {
      dispatch(setAiResponding(false));
    }
  };
}


export function deleteConversation({conversation_id,token}) {
  return async (dispatch, getState) => {
    dispatch(setChatError(null));

    try {
      const response=await apiConnector("DELETE",delete_conversation(conversation_id),{},
        {Authorization: `Bearer ${token}`},
        
      )

      const { chat } = getState();

      if (chat.activeConversationId === conversation_id) {
        dispatch(clearActiveConversation());
      }

      dispatch(removeConversation(conversation_id));
      dispatch(clearConversationCacheForRepo(repository_id));
    } catch (error) {
      console.log("error in deleting conversation",error);
      dispatch(setChatError(error.message || "Failed to delete conversation"));
    }
  };
}