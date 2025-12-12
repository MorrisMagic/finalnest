import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext"; // ✅ make sure this path is correct

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth(); // ✅ get setUser from context
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      }, { withCredentials: true });

      // Backend should send user data in response
      if (res.data.user) {
        setUser(res.data.user); // <-- update context immediately
        navigate("/"); // go to home
      } else if (res.data.msg) {
        setError(res.data.msg);
      }
    } catch (err) {
      console.log(err);
      setError("Something went wrong. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-white">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#FF385C] mb-2">NestAway</h1>
          <h2 className="text-2xl font-semibold text-gray-900">Log in</h2>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {error && (
              <div className="text-red-500 text-sm font-medium">{error}</div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF385C] focus:border-transparent transition-all duration-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <Link to="/forgot-password" className="text-sm text-[#FF385C] hover:text-[#E61E4D] font-medium">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF385C] focus:border-transparent transition-all duration-200"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#FF385C] text-white py-3 px-4 rounded-lg font-semibold hover:bg-[#E61E4D] transition-colors duration-200 focus:ring-2 focus:ring-[#FF385C] focus:ring-offset-2"
            >
              Continue
            </button>
          </form>
        </div>

        <div className="text-center mt-8">
          <p className="text-gray-600">
            Don't have an account?{" "}
            <Link to="/signup" className="text-[#FF385C] font-semibold hover:text-[#E61E4D] underline">
              Sign up
            </Link>
          </p>
        </div>

        <div className="text-center mt-8 text-xs text-gray-500 space-y-2">
          <div className="flex justify-center space-x-4">
            <Link to="/privacy" className="hover:text-gray-700">Privacy</Link>
            <Link to="/terms" className="hover:text-gray-700">Terms</Link>
            <Link to="/sitemap" className="hover:text-gray-700">Sitemap</Link>
          </div>
          <div>© 2025 NestAway, Inc.</div>
        </div>
      </div>
    </div>
  );
}
