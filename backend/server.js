const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const roomRoutes = require("./routes/rooms");
const reservationRoutes = require("./routes/reservations");
const paymentRoutes = require("./routes/payments");
const serviceRoutes = require("./routes/services");



const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/services", serviceRoutes);


app.get("/", (req, res) => {
  res.send("API Hotel fonctionne !");
});

app.listen(5000, () => {
  console.log("Serveur lancé sur http://localhost:5000");
});
