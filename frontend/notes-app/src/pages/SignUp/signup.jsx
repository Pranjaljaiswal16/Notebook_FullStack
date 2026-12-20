import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Passwordinput from "../../components/Input/Passwordinput";
import Navbar from "../../components/Navbar/Navbar";
import { validateEmail } from "../../utils/helper";
import axiosInstance from "../../utils/axiosInstance";

const SignUp = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSignUp = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8 || !/[A-Z]/.test(password)) {
      setError(
        "Password must be at least 8 characters long and contain at least one uppercase letter.",
      );
      return;
    }
    setError("");

    try {
      const response = await axiosInstance.post("/create-account", {
        fullName: name,
        email: email,
        password: password,
      });

      // Handle successful Register

      if (response.data && response.data.error) {
        setError(response.data.message);
        return;
      }

      if (response.data && response.data.accessToken) {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        navigate("/");
      } else {
        setError("Account created, but sign in could not be completed. Please log in.");
        navigate("/login");
      }
    } catch (error) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        setError(error.response.data.message);
      } else {
        setError("An error occurred during sign up. Please try again later.");
      }
    }
  };

  return (
    <div>
      <Navbar />

      <main className="flex min-h-[calc(100vh-68px)] items-start justify-center px-4 pb-12 pt-10 sm:items-center sm:pt-8">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white px-6 py-8 shadow-xl shadow-slate-200/50 sm:px-9 sm:py-10">
          <form onSubmit={handleSignUp}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Get started</p>
            <h4 className="mb-7 text-3xl font-semibold tracking-tight text-slate-900">Create your account</h4>

            <input
              type="text"
              placeholder="Name"
              className="input-box"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            <input
              type="email"
              placeholder="Email"
              className="input-box"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <Passwordinput
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            {error && <p className="text-red-600">{error}</p>}

            <button type="submit" className="btn-primary">
              Sign Up
            </button>

            <p className="text-sm text-center mt-4">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-primary underline">
                Login
              </Link>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
};

export default SignUp;
