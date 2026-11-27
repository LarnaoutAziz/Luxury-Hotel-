const express = require("express");
const router = express.Router();

const {
  getAllServices,
  addService,
  deleteService
} = require("../controllers/serviceController");

router.get("/", getAllServices);
router.post("/", addService);
router.delete("/:id", deleteService);

module.exports = router;
