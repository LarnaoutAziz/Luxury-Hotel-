import { Link } from "react-router-dom";

function Navbar() {
  return (
    <div style={{
      padding: 15,
      background: "#222",
      color: "white",
      display: "flex",
      gap: 20
    }}>
      <Link to="/" style={{ color: "white", textDecoration: "none" }}>
        Accueil
      </Link>

      <Link to="/login" style={{ color: "white", textDecoration: "none" }}>
        Login / Register
      </Link>
    </div>
  );
}

export default Navbar;
