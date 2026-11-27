const db = require("../config/db");

exports.getAllRooms = (req, res) => {
  const sql = "SELECT * FROM rooms";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

exports.addRoom = (req, res) => {
  const { numero, type, prix, description, image } = req.body;

  console.log("=== AJOUT CHAMBRE ===");
  console.log("Données reçues du frontend:");
  console.log("  numero:", numero);
  console.log("  type:", type);
  console.log("  prix:", prix);
  console.log("  description:", description);
  console.log("  image:", image, "(vide?", !image, ")");

  const sql = "INSERT INTO rooms (numero, type, prix, description, image) VALUES (?, ?, ?, ?, ?)";

  db.query(sql, [numero, type, prix, description, image], (err) => {
    if (err) return res.status(500).json(err);
    res.json("Chambre ajoutée avec succès");
  });
};

exports.updateRoom = (req, res) => {
  const { numero, type, prix, description, disponible, image } = req.body;

  console.log("=== UPDATE ROOM ===");
  console.log("ID:", req.params.id);
  console.log("Données reçues:", { numero, type, prix, description, disponible, image });

  const sql = `
    UPDATE rooms 
    SET numero=?, type=?, prix=?, description=?, disponible=?, image=?
    WHERE id=?
  `;

  db.query(
    sql,
    [numero, type, prix, description, disponible, image, req.params.id],
    (err, result) => {
      if (err) {
        console.error("❌ Erreur update:", err);
        return res.status(500).json(err);
      }
      console.log("✓ Chambre modifiée avec succès");
      res.json("Chambre modifiée");
    }
  );
};

exports.deleteRoom = (req, res) => {
  const sql = "DELETE FROM rooms WHERE id=?";
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json("Chambre supprimée");
  });
};
