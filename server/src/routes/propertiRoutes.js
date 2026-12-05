import express from "express";
import {
  getAllProperti,
  getDetailProperti,
  getFotoProperti,
  tambahProperti,
  editProperti,
  hapusProperti,
} from "../controllers/propertiController.js";
import {
  wajibMasuk,
  wajibPeran,
} from "../middleware/otentikasi.js";

const router = express.Router();

router.get("/", getAllProperti);
router.get("/:id/foto", getFotoProperti);
router.get("/:id", getDetailProperti);

router.post("/", wajibMasuk, wajibPeran("admin"), tambahProperti);
router.put("/:id", wajibMasuk, wajibPeran("admin"), editProperti);
router.delete("/:id", wajibMasuk, wajibPeran("admin"), hapusProperti);

export default router;