import express from "express";
import jiliGamesController from "../controllers/jiliGamesController.js";

const router = express.Router();

// Seamless Wallet Callback (NexusGGR -> DinWin)
router.post("/gold_api", jiliGamesController.goldApiCallback);

// NexusGGR API Routes (DinWin -> NexusGGR)
router.get("/api/nexus/games", jiliGamesController.gameList);
router.get("/api/nexus/launch", jiliGamesController.getGameLink);
router.get("/api/nexus/players", jiliGamesController.getActivePlayers);

// Page Routes
router.get("/jili/slots", jiliGamesController.gameSlotsPage(1000));
router.get("/jili/casino", jiliGamesController.gameCategoriesPage(5000));

export default router;
