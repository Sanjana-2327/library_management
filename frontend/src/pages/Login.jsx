import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // for navigation after login/register
import { useAuth } from "../context/AuthContext"; // custom Auth context

export default function Login() {
  // Get login & register functions from Auth context
  const { login, register } = useAuth();

  // Navigation hook
  const nav = useNavigate();

  // State to toggle between login and register forms
  const [mode, setMode] = useState("login");

  // Form state for user inputs
  const [form, setForm] = useState({
    name: "",       // only used during registration
    email: "",
    password: "",
    role: "MEMBER", // default role when registering
  });

  // Handle input field changes
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Handle form submission
  const onSubmit = async (e) => {
    e.preventDefault(); // prevent page reload
    if (mode === "login") {
      // Call login from Auth context
      await login(form.email, form.password);
    } else {
      // Call register with full form data
      await register(form);
    }
    // Redirect user to homepage after login/register
    nav("/");
  };

  return (
    <div>
      {/* Top header with app title */}
      <header>
        <div className="container">
          <h1 className="site-title">Library</h1>
        </div>
      </header>

      {/* Login/Register form container */}
      <div className="login-container">
        <div className="login-box">
          {/* Form title + toggle button */}
          <div className="login-header">
            <h2>{mode === "login" ? "Login" : "Register"}</h2>
            <button
              className="toggle-btn"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {/* Toggle between login & register modes */}
              {mode === "login" ? "Register" : "Login"}
            </button>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="login-form">
            {/* Show Name & Role selection only during registration */}
            {mode === "register" && (
              <>
                <input
                  placeholder="Name"
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  required
                />
                <select name="role" value={form.role} onChange={onChange}>
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </>
            )}

            {/* Email field */}
            <input
              placeholder="Email"
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              required
            />

            {/* Password field */}
            <input
              placeholder="Password"
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              required
            />

            {/* Submit button */}
            <button type="submit" className="submit-btn">
              {mode === "login" ? "Login" : "Create account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
