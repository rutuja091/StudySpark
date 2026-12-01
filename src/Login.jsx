
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import "./Auth.css";

function Login() {
  const { signIn, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const successMessage = location.state?.message || "";

  const returnAfterLogin = () => {
    navigate(location.state?.from || "/", {
      state: {
        openCheckout: location.state?.openCheckout || false,
      },
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await signIn(identifier.trim(), password);

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    returnAfterLogin();
  };

  const handleGoogle = async () => {
    setError("");
    const { error } = await signInWithGoogle();

    if (error) {
      setError(error.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">S</div>

        <h1>Welcome Back!</h1>
        <p className="auth-subtitle">
          Login to continue your StudySpark journey.
        </p>

        {successMessage && (
          <div className="auth-success">{successMessage}</div>
        )}

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <label>Email Address or Mobile Number</label>
          <input
            type="text"
            placeholder="Enter email or 10-digit mobile number"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <div style={{ textAlign: "right" }}>
            <Link to="/forgot-password" className="auth-switch">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Login"}
          </button>
        </form>

        <div className="auth-divider">OR</div>

        <button
          type="button"
          className="google-button"
          onClick={handleGoogle}
        >
          <strong>G</strong> Continue with Google
        </button>

        <p className="auth-switch">
          Don't have an account? <Link to="/signup">Create Account</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to StudySpark
        </Link>
      </div>
    </div>
  );
}

export default Login;
