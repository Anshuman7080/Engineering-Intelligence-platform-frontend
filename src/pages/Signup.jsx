import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {  clearAuthError } from "../store/authSlice";
import { Terminal, Lock, Mail, User, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import {registerUser} from "../services/operations/authAPI"

export function Signup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const validateForm = () => {
    const tempErrors = {};
    if (!username.trim()) {
      tempErrors.username = "Username is required";
    }
    if (!email) {
      tempErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = "Invalid email format";
    }
    if (!password) {
      tempErrors.password = "Password is required";
    } else if (password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    console.log("coming in handleSubmit");
    e.preventDefault();
    if (!validateForm()) return;
    dispatch(registerUser({ username, email, password }));
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#07080b] px-4 relative overflow-hidden select-none">
      
   
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />

    
      <div className="w-full max-w-md bg-[#0f111a]/80 border border-[#1f2232] rounded-2xl shadow-2xl p-8 backdrop-blur-md relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
        
      
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-purple-600/20 border border-purple-500/40 rounded-xl flex items-center justify-center mb-3">
            <Terminal className="text-purple-400" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-100 tracking-tight">Create account</h2>
          <p className="text-sm text-gray-400 mt-1">Get started with codebase RAG Q&A</p>
        </div>

      
        {error && (
          <div className="mb-5 flex items-start gap-3 p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-red-200 text-sm animate-in fade-in duration-300">
            <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={16} />
            <span>{error}</span>
          </div>
        )}

      
        <form onSubmit={handleSubmit} className="space-y-4">
          
     
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <User size={18} />
              </span>
              <input
                type="text"
                placeholder="developer"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                className={`w-full bg-[#131522] border ${
                  errors.username ? "border-red-500/50 focus:border-red-500" : "border-[#202438] focus:border-purple-500/60"
                } rounded-xl py-2.5 pl-11 pr-4 text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500/30 transition-all`}
              />
            </div>
            {errors.username && (
              <span className="text-xs text-red-400 block mt-0.5">{errors.username}</span>
            )}
          </div>

          
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <Mail size={18} />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className={`w-full bg-[#131522] border ${
                  errors.email ? "border-red-500/50 focus:border-red-500" : "border-[#202438] focus:border-purple-500/60"
                } rounded-xl py-2.5 pl-11 pr-4 text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500/30 transition-all`}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-red-400 block mt-0.5">{errors.email}</span>
            )}
          </div>

       
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <Lock size={18} />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className={`w-full bg-[#131522] border ${
                  errors.password ? "border-red-500/50 focus:border-red-500" : "border-[#202438] focus:border-purple-500/60"
                } rounded-xl py-2.5 pl-11 pr-4 text-gray-200 placeholder-gray-500 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500/30 transition-all`}
              />
            </div>
            {errors.password && (
              <span className="text-xs text-red-400 block mt-0.5">{errors.password}</span>
            )}
          </div>


         
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl shadow-lg shadow-purple-600/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:pointer-events-none mt-4"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Registering...</span>
              </>
            ) : (
              <span>Sign Up</span>
            )}
          </button>
        </form>

        
        <div className="mt-6 text-center text-sm text-gray-400 border-t border-[#1f2232] pt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;
