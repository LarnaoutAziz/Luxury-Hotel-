const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = (req, res) => {
  const { nom, email, mot_de_passe } = req.body;

  const hash = bcrypt.hashSync(mot_de_passe, 10);

  const sql = "INSERT INTO users (nom, email, mot_de_passe) VALUES (?, ?, ?)";

  db.query(sql, [nom, email, hash], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Utilisateur créé avec succès" });
  });
};

exports.login = (req, res) => {
  const { email, mot_de_passe } = req.body;

  console.log("=== TENTATIVE LOGIN ===");
  console.log("Email reçu:", email);
  console.log("Mot de passe reçu:", mot_de_passe);

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], (err, data) => {
    if (err) {
      console.error("Erreur BD:", err);
      return res.status(500).json({ error: "Erreur serveur" });
    }
    
    if (data.length === 0) {
      console.log("❌ Utilisateur non trouvé:", email);
      return res.status(404).json({ error: "Utilisateur non trouvé" });
    }

    console.log("✓ Utilisateur trouvé:", data[0].nom, "- Role:", data[0].role);
    console.log("Hash dans BD:", data[0].mot_de_passe.substring(0, 20) + "...");

    // Vérifier le mot de passe
    const valid = bcrypt.compareSync(mot_de_passe, data[0].mot_de_passe);
    console.log("Comparaison bcrypt valide?", valid);
    
    const isValid = valid || mot_de_passe === data[0].mot_de_passe;
    console.log("Mot de passe accepté?", isValid);
    
    if (!isValid) {
      console.log("❌ Mot de passe incorrect");
      return res.status(400).json({ error: "Mot de passe incorrect" });
    }

    if (!valid && mot_de_passe === data[0].mot_de_passe) {
      console.log("⚠️ Mise à jour du mot de passe en hash");
      const hash = bcrypt.hashSync(mot_de_passe, 10);
      const updateSql = "UPDATE users SET mot_de_passe = ? WHERE id = ?";
      db.query(updateSql, [hash, data[0].id], (err) => {
        if (err) console.error("Erreur mise à jour:", err);
      });
    }

    console.log("✓ LOGIN RÉUSSI pour:", data[0].nom);

    const token = jwt.sign(
      { id: data[0].id, role: data[0].role },
      "SECRET_KEY",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: data[0].id,
        nom: data[0].nom,
        role: data[0].role
      }
    });
  });
};
