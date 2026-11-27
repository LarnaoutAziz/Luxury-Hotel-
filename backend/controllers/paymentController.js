const db = require("../config/db");

exports.payReservation = (req, res) => {
  const { reservation_id, montant, methode, services } = req.body;

  const sqlPay = `
    INSERT INTO payments (reservation_id, montant, methode, statut)
    VALUES (?, ?, ?, 'en attente')
  `;

  db.query(sqlPay, [reservation_id, montant, methode], (err) => {
    if (err) return res.status(500).json(err);

    const sqlUpdate = `
      UPDATE reservations SET statut='en_attente' WHERE id=?
    `;

    db.query(sqlUpdate, [reservation_id], (err2) => {
      if (err2) return res.status(500).json(err2);

      res.json({ 
        message: "✅ Paiement reçu. En attente de confirmation par l'admin.",
        success: true,
        status: 'en attente'
      });
    });
  });
};

exports.confirmPayment = (req, res) => {
  const { payment_id, reservation_id } = req.body;

  const sqlPayUpdate = `
    UPDATE payments SET statut='confirmé' WHERE id=?
  `;

  db.query(sqlPayUpdate, [payment_id], (err) => {
    if (err) return res.status(500).json(err);

    const sqlResUpdate = `
      UPDATE reservations SET statut='confirmée' WHERE id=?
    `;

    db.query(sqlResUpdate, [reservation_id], (err2) => {
      if (err2) return res.status(500).json(err2);

      res.json({ 
        message: "✅ Paiement confirmé. Réservation confirmée.",
        success: true
      });
    });
  });
};

exports.getPaymentByReservation = (req, res) => {
  const reservation_id = req.params.reservation_id;

  const sql = `
    SELECT id, reservation_id, montant, methode, statut
    FROM payments
    WHERE reservation_id = ?
    LIMIT 1
  `;

  db.query(sql, [reservation_id], (err, results) => {
    if (err) return res.status(500).json(err);
    
    if (results.length === 0) {
      return res.status(404).json({ message: "Aucun paiement trouvé" });
    }
    
    res.json(results[0]);
  });
};
