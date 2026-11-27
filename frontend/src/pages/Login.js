import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Validation email
  const isValidEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // Validation mot de passe
  const isValidPassword = (pwd) => {
    return pwd.length >= 6;
  };

  const validateLoginForm = () => {
    if (!email.trim()) {
      setError("Veuillez entrer votre email");
      return false;
    }
    if (!isValidEmail(email)) {
      setError("Email invalide");
      return false;
    }
    if (!motDePasse.trim()) {
      setError("Veuillez entrer votre mot de passe");
      return false;
    }
    if (!isValidPassword(motDePasse)) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      return false;
    }
    return true;
  };

  const validateRegisterForm = () => {
    if (!nom.trim()) {
      setError("Veuillez entrer votre nom");
      return false;
    }
    if (!email.trim()) {
      setError("Veuillez entrer votre email");
      return false;
    }
    if (!isValidEmail(email)) {
      setError("Email invalide");
      return false;
    }
    if (!motDePasse.trim()) {
      setError("Veuillez entrer votre mot de passe");
      return false;
    }
    if (!isValidPassword(motDePasse)) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      return false;
    }
    return true;
  };

  const handleLogin = () => {
    setError("");
    if (!validateLoginForm()) {
      return;
    }

    setLoading(true);
    fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email,
        mot_de_passe: motDePasse
      })
    })
      .then(res => {
        if (!res.ok) {
          return res.text().then(text => {
            throw new Error(text);
          });
        }
        return res.json();
      })
      .then(data => {
        setLoading(false);
        if (data.token && data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
          localStorage.setItem("token", data.token);
          if (data.user.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/rooms");
          }
        } else {
          setError("Réponse serveur invalide");
        }
      })
      .catch(err => {
        setLoading(false);
        const errorMsg = err.message || "Erreur de connexion";
        if (errorMsg.includes("Utilisateur non trouvé")) {
          setError("Email ou mot de passe incorrect");
        } else if (errorMsg.includes("Mot de passe incorrect")) {
          setError("Email ou mot de passe incorrect");
        } else {
          setError(errorMsg || "Erreur de connexion avec le serveur");
        }
      });
  };

  const handleRegister = () => {
    setError("");
    if (!validateRegisterForm()) {
      return;
    }

    setLoading(true);
    fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom: nom,
        email: email,
        mot_de_passe: motDePasse
      })
    })
      .then(res => res.json())
      .then(data => {
        setLoading(false);
        if (data.error) {
          setError(data.error);
        } else {
          alert("Compte créé ! Veuillez vous connecter.");
          setIsLogin(true);
          setNom("");
          setEmail("");
          setMotDePasse("");
          setError("");
        }
      })
      .catch(err => {
        setLoading(false);
        setError("Erreur lors de l'inscription");
      });
  };

  const handleSubmit = () => {
    if (isLogin) {
      handleLogin();
    } else {
      handleRegister();
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px"
    }}>
      <div className="card shadow-lg" style={{ 
        width: "100%",
        maxWidth: "450px",
        borderRadius: "15px",
        border: "3px solid #CBA135",
        overflow: "hidden",
        backgroundColor: "#F5F5F5"
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(135deg, #1A1A2E 0%, #2E2E2E 100%)",
          color: "#CBA135",
          padding: "30px",
          textAlign: "center",
          borderBottom: "3px solid #CBA135"
        }}>
          <h1 style={{ fontSize: "2.5rem", margin: "0 0 10px 0" }}></h1>
          <h2 style={{ margin: "0", fontSize: "1.8rem", color: "#F5F5F5" }}>
            {isLogin ? "Connexion" : "Inscription"}
          </h2>
          <p style={{ margin: "10px 0 0 0", opacity: 0.9, color: "#CBA135" }}>
            {isLogin ? "Accédez à votre compte" : "Créez votre compte"}
          </p>
        </div>

        {/* Body */}
        <div className="card-body" style={{ padding: "30px", backgroundColor: "#F5F5F5" }}>
          {/* Message d'erreur */}
          {error && (
            <div style={{
              background: "#ffe0e0",
              border: "2px solid #CBA135",
              borderRadius: "8px",
              padding: "12px 15px",
              marginBottom: "20px",
              color: "#1A1A2E",
              fontSize: "0.95rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{error}</span>
                <button 
                  onClick={() => setError("")}
                  style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#1A1A2E" }}
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Toggle Buttons */}
          <div style={{ display: "flex", gap: "10px", marginBottom: "25px" }}>
            <button 
              onClick={() => {
                setIsLogin(true);
                setNom("");
                setEmail("");
                setMotDePasse("");
                setError("");
              }}
              style={{
                flex: 1,
                padding: "12px",
                border: "none",
                borderRadius: "8px",
                fontSize: "1rem",
                fontWeight: "bold",
                cursor: "pointer",
                background: isLogin ? "#1A1A2E" : "#E0E0E0",
                color: isLogin ? "#CBA135" : "#2E2E2E",
                transition: "all 0.3s"
              }}
            >
              Connexion
            </button>
            <button 
              onClick={() => {
                setIsLogin(false);
                setNom("");
                setEmail("");
                setMotDePasse("");
                setError("");
              }}
              style={{
                flex: 1,
                padding: "12px",
                border: "none",
                borderRadius: "8px",
                fontSize: "1rem",
                fontWeight: "bold",
                cursor: "pointer",
                background: !isLogin ? "#1A1A2E" : "#E0E0E0",
                color: !isLogin ? "#CBA135" : "#2E2E2E",
                transition: "all 0.3s"
              }}
            >
              Inscription
            </button>
          </div>

          {/* Register - Nom Field */}
          {!isLogin && (
            <div style={{ marginBottom: "15px" }}>
              <label style={{ fontSize: "0.9rem", fontWeight: "bold", color: "#2E2E2E", marginBottom: "8px", display: "block" }}>
                Nom complet
              </label>
              <input 
                className="form-control" 
                placeholder="aziz larnaout" 
                value={nom}
                onChange={e => setNom(e.target.value)}
                style={{
                  borderRadius: "8px",
                  border: "2px solid #E0E0E0",
                  padding: "12px",
                  fontSize: "1rem",
                  backgroundColor: "white",
                  color: "#1A1A2E",
                  transition: "border-color 0.3s"
                }}
                onFocus={(e) => e.target.style.borderColor = "#CBA135"}
                onBlur={(e) => e.target.style.borderColor = "#E0E0E0"}
              />
            </div>
          )}

          {/* Email Field */}
          <div style={{ marginBottom: "15px" }}>
            <label style={{ fontSize: "0.9rem", fontWeight: "bold", color: "#2E2E2E", marginBottom: "8px", display: "block" }}>
              Email
            </label>
            <input 
              className="form-control" 
              placeholder="votre@email.com" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{
                borderRadius: "8px",
                border: "2px solid #E0E0E0",
                padding: "12px",
                fontSize: "1rem",
                backgroundColor: "white",
                color: "#1A1A2E",
                transition: "border-color 0.3s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#CBA135"}
              onBlur={(e) => e.target.style.borderColor = "#E0E0E0"}
            />
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: "25px" }}>
            <label style={{ fontSize: "0.9rem", fontWeight: "bold", color: "#2E2E2E", marginBottom: "8px", display: "block" }}>
              Mot de passe (min. 6 caractères)
            </label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••" 
              value={motDePasse}
              onChange={e => setMotDePasse(e.target.value)}
              style={{
                borderRadius: "8px",
                border: "2px solid #E0E0E0",
                padding: "12px",
                fontSize: "1rem",
                backgroundColor: "white",
                color: "#1A1A2E",
                transition: "border-color 0.3s"
              }}
              onFocus={(e) => e.target.style.borderColor = "#CBA135"}
              onBlur={(e) => e.target.style.borderColor = "#E0E0E0"}
            />
          </div>

          {/* Submit Button */}
          <button 
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#E0E0E0" : "linear-gradient(135deg, #CBA135 0%, #9d7f2c 100%)",
              color: loading ? "#2E2E2E" : "#1A1A2E",
              border: "none",
              borderRadius: "8px",
              fontSize: "1.1rem",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "transform 0.2s",
              boxShadow: "0 4px 15px rgba(203, 161, 53, 0.4)"
            }}
            onMouseOver={(e) => !loading && (e.target.style.transform = "translateY(-2px)")}
            onMouseOut={(e) => (e.target.style.transform = "translateY(0)")}
          >
            {loading ? "⏳ Chargement..." : (isLogin ? "Se connecter" : "Créer compte")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
