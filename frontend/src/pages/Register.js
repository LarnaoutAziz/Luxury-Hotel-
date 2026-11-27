import { useState } from "react";

function Register() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  const submit = () => {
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
        alert("Compte créé !");
      });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Inscription</h2>
      <input placeholder="Nom" onChange={e => setNom(e.target.value)} /><br /><br />
      <input placeholder="Email" onChange={e => setEmail(e.target.value)} /><br /><br />
      <input type="password" placeholder="Mot de passe" onChange={e => setMotDePasse(e.target.value)} /><br /><br />
      <button onClick={submit}>Créer compte</button>
    </div>
  );
}

export default Register;
