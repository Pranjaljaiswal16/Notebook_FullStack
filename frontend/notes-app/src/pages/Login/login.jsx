import Passwordinput from "../../components/Input/Passwordinput";
import { useState } from "react";
import Navbar from "../../components/Navbar/Navbar";
import { Link, useNavigate } from "react-router-dom";
import { validateEmail } from "../../utils/helper";
import axiosInstance from "../../utils/axiosInstance";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError("");

    // Login API call

    try {
      const response = await axiosInstance.post("/login", {
        email: email,
        password: password,
      });

      // Handle successful login

      if (response.data && response.data.accessToken) {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("user", JSON.stringify(response.data.user));

        navigate("/");
      }
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setError(error.response.data.message);
      } else {
        setError("An error occurred during login. please try again later.")
      }
    }
  };

  return (
    <div>
      <Navbar />

      <main className="flex min-h-[calc(100vh-68px)] items-start justify-center px-4 pb-12 pt-12 sm:items-center sm:pt-8">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white px-6 py-8 shadow-xl shadow-slate-200/50 sm:px-9 sm:py-10">
          <form onSubmit={handleLogin}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Welcome back</p>
            <h4 className="mb-7 text-3xl font-semibold tracking-tight text-slate-900">Login</h4>

            <input
              type="text"
              placeholder="Email"
              className="input-box"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Passwordinput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <p className="text-red-600">{error}</p>}

            <button type="submit" className="btn-primary">
              Login
            </button>

            <p className="mt-4 text-center text-sm">
              Not registered yet?{" "}
              <Link to="/signup" className="font-medium text-primary underline">
                Create an Account
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Login;
