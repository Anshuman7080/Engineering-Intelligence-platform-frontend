import {
  setRepos,
  addRepo,
  removeRepo,
  clearActiveRepo,
  setLoading,
  setIngesting,
  setIngestingUrl,
  setRepoError,
} from "../../store/repoSlice"
import { apiConnector } from "../apiconnector";
import { repoEndPoints } from "../apis";
const {get_repository,create_repository,delete_repository,ingest_repository}=repoEndPoints;


export function ingestRepository({repository_url,token}) {
  return async (dispatch) => {
    dispatch(setIngesting(true));
    dispatch(setIngestingUrl(repository_url));
    dispatch(setRepoError(null));

    try {
      console.log("coming in repo ingestion");
      const response=await apiConnector("POST",ingest_repository,{repository_url},{
         Authorization: `Bearer ${token}`
      });
        console.log("response of adding repo",response);
       dispatch(fetchRepos(token));
    } catch (error) {
      console.log("error in ingestion thunk",error.message);
      dispatch(
        setRepoError(error.message || "Failed to ingest repository")
      );
    } finally {
      dispatch(setIngesting(false));
      dispatch(setIngestingUrl(null));
    }
  };
}

export function fetchRepos(token) {
  return async (dispatch) => {
    dispatch(setLoading(true));
    dispatch(setRepoError(null));

    try {
      console.log("Calling fetch repos");
       
      const response=await apiConnector("GET",get_repository,{},{
         Authorization: `Bearer ${token}`
      });
      const repos=response?.data;
      console.log("respos are",repos);
      
      dispatch(setRepos(repos));
    } catch (error) {
      dispatch(
        setRepoError(error.message || "Failed to fetch repositories")
      );
    } finally {
      dispatch(setLoading(false));
    }
  };
}

// Create repository
export function createRepo(url) {
  return async (dispatch) => {
    dispatch(setIngesting(true));
    dispatch(setIngestingUrl(url));
    dispatch(setRepoError(null));

    try {
      const repo = await mockApi.repositories.create(url);
      const response=await apiConnector("POST",create_repository,{},{
         Authorization: `Bearer ${token}`
      })
      dispatch(addRepo(repo));
    } catch (error) {
      dispatch(
        setRepoError(error.message || "Failed to add repository")
      );
    } finally {
      dispatch(setIngesting(false));
      dispatch(setIngestingUrl(null));
    }
  };
}


export function deleteRepo({repository_id,token}) {
  return async (dispatch, getState) => {
    dispatch(setLoading(true));
    dispatch(setRepoError(null));

    try {
      console.log("coming in delete repo",repository_id);
      const response=await apiConnector("DELETE",delete_repository(repository_id),{},{
        Authorization: `Bearer ${token}`
      });

      console.log("response of delete repo",response);

      const { repos } = getState();

      if (repos.activeRepoId === repository_id) {
        dispatch(clearActiveRepo());
      }

      dispatch(removeRepo(repository_id));
    } catch (error) {
      console.log("error in deleteing repo",error);
      dispatch(
        setRepoError(error.message || "Failed to delete repository")
      );
    } finally {
      dispatch(setLoading(false));
    }
  };
}