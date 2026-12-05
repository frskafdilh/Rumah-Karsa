
import express from "express";
import {
  getAllProperti,
  getDetailProperti,
  getFotoProperti,
} from "../controllers/propertiController.js";

const router = express.Router();

router.get("/", getAllProperti);
router.get("/:id/foto", getFotoProperti);
router.get("/:id", getDetailProperti);

export default router;
