const db = require("../config/db");

// Voir tous les services
exports.getAllServices = (req, res) => {
  const sql = "SELECT id, nom, prix FROM services";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// Ajouter un service
exports.addService = (req, res) => {
  const { nom, prix } = req.body;
  const sql = "INSERT INTO services (nom, prix) VALUES (?, ?)";
  
  db.query(sql, [nom, prix], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Service ajouté", id: result.insertId });
  });
};

// Supprimer un service
exports.deleteService = (req, res) => {
  const sql = "DELETE FROM services WHERE id = ?";
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Service supprimé" });
  });
};
