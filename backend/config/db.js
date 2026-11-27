const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "hotel_db"
});

db.connect((err) => {
  if (err) {
    console.error("Erreur de connexion à la base de données:", err.message);
    process.exit(1);
  } else {
    console.log("✅ Connecté à la base de données hotel_db");
  }
});

module.exports = db;
