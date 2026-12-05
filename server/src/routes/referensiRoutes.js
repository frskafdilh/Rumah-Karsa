import express from "express";
import {
  getTipeProperti,
  getLokasi,
} from "../controllers/propertiController.js";

const router = express.Router();

router.get("/tipe-properti", getTipeProperti);
router.get("/lokasi", getLokasi);

export default router;
