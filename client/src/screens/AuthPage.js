import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function AuthPage() {
  const [mode, setMode] = useState("login"); // 'login' or 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setError("");
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = mode === "login" ? "/auth/login" : "/auth/signup";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Request failed");
      }

      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        navigate("/home");
      } else {
        setError("Authentication failed");
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 320, margin: "100px auto", padding: 24 }}>
      <div style={{ display: "flex", marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => handleModeChange("login")}
          disabled={mode === "login"}
          style={{ flex: 1 }}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => handleModeChange("signup")}
          disabled={mode === "signup"}
          style={{ flex: 1 }}
        >
          Sign Up
        </button>
      </div>
      <h2>{mode === "login" ? "Login" : "Sign Up"}</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", marginTop: 4 }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Password:</label>
          <input
            type="password"
            value={password}
            required
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", marginTop: 4 }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{ width: "100%", padding: 8 }}
        >
          {loading
            ? mode === "login"
              ? "Logging in..."
              : "Signing up..."
            : mode === "login"
              ? "Login"
              : "Sign Up"}
        </button>
        {error && <div style={{ color: "red", marginTop: 12 }}>{error}</div>}

        {/* Use `user` so CRA/ESLint doesn't warn about an unused variable */}
        {user && null}
      </form>
    </div>
  );
}

export default AuthPage;
