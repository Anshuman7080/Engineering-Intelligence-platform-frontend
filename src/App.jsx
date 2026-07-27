import React from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { store } from "./store/store";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AppShell from "./pages/AppShell";
import PrivateRoute from "./components/PrivateRoute";
import PublicRoute from "./components/PublicRoute";

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={
        <PublicRoute> <Login /></PublicRoute>   
            } />
          <Route path="/signup" element={<PublicRoute> < Signup/></PublicRoute> } />
          
          <Route path="/*" element={<PrivateRoute> < AppShell/></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
