const db = require("../config/db");

exports.createReservation = (req, res) => {
  const { user_id, room_id, date_debut, date_fin, services } = req.body;
  
  console.log("🔍 Réservation reçue avec services:", services);

  const checkSql = `
    SELECT * FROM reservations
    WHERE room_id = ?
    AND statut != 'annulée'
    AND (
      (date_debut <= ? AND date_fin >= ?)
      OR
      (date_debut <= ? AND date_fin >= ?)
      OR
      (? <= date_debut AND ? >= date_fin)
    )
  `;

  db.query(
    checkSql,
    [room_id, date_debut, date_debut, date_fin, date_fin, date_debut, date_fin],
    (err, results) => {
      if (err) return res.status(500).json(err);

      if (results.length > 0) {
        return res.status(400).json("❌ Chambre déjà réservée pour cette période");
      }

      const insertSql = `
        INSERT INTO reservations (user_id, room_id, date_debut, date_fin, statut, services)
        VALUES (?, ?, ?, ?, 'en_attente', ?)
      `;

      const servicesJson = services && services.length > 0 ? JSON.stringify(services) : null;
      console.log("💾 Services JSON à insérer:", servicesJson);

      db.query(insertSql, [user_id, room_id, date_debut, date_fin, servicesJson], (err, result) => {
        if (err) {
          console.error("❌ Erreur insertion réservation:", err);
          return res.status(500).json(err);
        }
        console.log("✅ Réservation créée avec ID:", result.insertId);
        res.json({ 
          message: "✅ Réservation créée avec succès",
          id: result.insertId
        });
      });
    }
  );
};


// Voir toutes les réservations
exports.getAllReservations = (req, res) => {
  const sql = `
    SELECT r.*, 
           u.nom AS user_nom, 
           rm.numero AS room_numero
    FROM reservations r
    LEFT JOIN users u ON r.user_id = u.id
    LEFT JOIN rooms rm ON r.room_id = rm.id
  `;

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};


// Voir réservations d’un utilisateur
exports.getUserReservations = (req, res) => {
  const sql = "SELECT * FROM reservations WHERE user_id = ?";
  db.query(sql, [req.params.userId], (err, data) => {
    if (err) return res.status(500).json(err);
    res.json(data);
  });
};

// Annuler réservation
exports.cancelReservation = (req, res) => {
  const sql = "UPDATE reservations SET statut='annulée' WHERE id=?";
  db.query(sql, [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json("Réservation annulée");
  });
};
