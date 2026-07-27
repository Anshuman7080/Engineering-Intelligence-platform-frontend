import {
  setLoading,
  setUser,
  setToken,
  setIsAuthenticated,
  setInitialChecked,
  setError,
  resetAuth,
} from "../../store/authSlice";
import { apiConnector } from "../apiconnector";

import { authEndPoints } from "../apis";
import {toast} from "react-hot-toast"

const { SIGNUP_API,
  LOGIN_API,
  CHECKAUTH_API,
  LOGOUT_API} =authEndPoints

export function registerUser({username,email,password}){
    return async(dispatch)=>{
      const toastId=toast.loading("Loading....")
        dispatch(setLoading(true));
        dispatch(setError(null));

        try{


            const response=await apiConnector("POST",SIGNUP_API,{
              username,
              email,password
            });
            dispatch(setToken(response?.data?.access_token));
            dispatch(setIsAuthenticated(true));

            toast.success("User registered successfully");

        }
        catch(error){
            dispatch(setError(error.message || "Registration Falied"));
            toast.error("Could not signup");
        }
        finally{
            dispatch(setLoading(false));
            toast.dismiss(toastId);
        }
    }
}


export function loginUser({email,password}){
    return async(dispatch)=>{
       const toastId=toast.loading("Loading....");
        dispatch(setLoading(true));
        dispatch(setError(null));

        try{ 

            const response=await apiConnector("POST",LOGIN_API,{
              email,password
            });
           
         console.log("reponse of login",response);
            dispatch(setToken(response?.data?.access_token));
           
            dispatch(setIsAuthenticated(true));
            toast.success("User login successfully");

        }
        catch(error){

            dispatch(setError(error.message || "Invalid email or password"));
            toast.error(error.message || "Invalid email or password")

        }finally{
            dispatch(setLoading(false));
            toast.dismiss(toastId);
        }

        
    }
}


export function checkAuth(token) {
  return async (dispatch) => {
    
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {

      if (!token) {
        dispatch(setToken(null));
        dispatch(setUser(null));
        dispatch(setIsAuthenticated(false));
        dispatch(setInitialChecked(true));
        return;
      }

      const response = await apiConnector("GET",CHECKAUTH_API,{},
         { Authorization: `Bearer ${token}` }
      )
      // console.log("reponse of checkAuth",response);
  
      // dispatch(setToken(token));
      dispatch(setUser(response?.data));
      dispatch(setIsAuthenticated(true));
      dispatch(setInitialChecked(true));

    } catch (error) {
      
      dispatch(resetAuth());
    } finally {
      dispatch(setLoading(false));
    }
  };
}


export function logoutUser() {
  return async (dispatch) => {
    try {
      dispatch(resetAuth());
    } catch (error) {
      dispatch(setError(error.message || "Logout failed"));
    }
  };
}