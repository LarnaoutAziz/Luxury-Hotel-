const express = require("express");
const router = express.Router();

const {
  createReservation,
  getAllReservations,
  getUserReservations,
  cancelReservation
} = require("../controllers/reservationController");

router.post("/", createReservation);
router.get("/", getAllReservations);
router.get("/user/:userId", getUserReservations);
router.put("/cancel/:id", cancelReservation);

module.exports = router;
