const express = require("express");
const router = express.Router();
const { payReservation, confirmPayment, getPaymentByReservation } = require("../controllers/paymentController");

router.post("/", payReservation);
router.put("/confirm", confirmPayment);
router.get("/reservation/:reservation_id", getPaymentByReservation);

module.exports = router;
