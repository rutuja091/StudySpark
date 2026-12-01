
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">S</span>
        <span>
          StudySpark<span className="brand-dot">.</span>
        </span>
      </Link>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={menuOpen ? "nav-links active" : "nav-links"}>
        <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>

        <a href="/#products" onClick={() => setMenuOpen(false)}>
          Products
        </a>

        <a href="/#about" onClick={() => setMenuOpen(false)}>
          About
        </a>

        <a href="/#contact" onClick={() => setMenuOpen(false)}>
          Contact
        </a>

        {!loading && (
          user ? (
            <>
              <Link
                to="/account"
                onClick={() => setMenuOpen(false)}
              >
                My Account
              </Link>

              <button
                type="button"
                className="nav-auth-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="nav-login"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="nav-signup"
                onClick={() => setMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )
        )}
      </nav>

      <a href="/#products" className="nav-cta">
        Explore Store <span>↗</span>
      </a>
    </header>
  );
}

export default Navbar;
