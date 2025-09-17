import express from "express";
import { sendMessage, getHistory, clearHistory } from "../controllers/chatController.js";

const router = express.Router();

router.post("/message", sendMessage);
router.get("/history/:sessionId", getHistory);
router.delete("/clear/:sessionId", clearHistory);

export default router;
