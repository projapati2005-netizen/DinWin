import axios from "axios";
import connection from "../config/connectDB.js";

const NEXUS_URL = process.env.NEXUS_API_ENDPOINT || "https://api.nexusggr.com";
const AGENT_CODE = process.env.NEXUS_AGENT_CODE;
const AGENT_TOKEN = process.env.NEXUS_AGENT_TOKEN;

export const GAME_CATEGORIES_MAP = {
  SLOT: 1000,
  POKER: 2000,
  LOBBY: 3000,
  FISHING: 4000,
  CASINO: 5000,
};

const fetchNexusGameList = async (providerCode = "PRAGMATIC") => {
  const response = await axios.post(
    NEXUS_URL,
    {
      method: "game_list",
      agent_code: AGENT_CODE,
      agent_token: AGENT_TOKEN,
      provider_code: String(providerCode || "PRAGMATIC").toUpperCase(),
    },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 15000,
    },
  );
  return response.data;
};

const gameCategoriesPage = (GameCategoriesId) => async (req, res) => {
  try {
    const providerCode =
      req.query.provider ||
      (GameCategoriesId === 5000 ? "EVOLUTION" : "PRAGMATIC");

    const data = await fetchNexusGameList(providerCode);
    const games =
      data?.status === 1 && Array.isArray(data.games) ? data.games : [];

    const tabPath = req._parsedOriginalUrl?.pathname?.split("/")[2] || "";

    return res.render("jili/index.ejs", {
      gameName: providerCode,
      gameList: games,
      headerDisplay: "",
      tabAddressJili: tabPath,
      tabAddressJdb: tabPath,
    });
  } catch (error) {
    console.error(
      "gameCategoriesPage error:",
      error?.response?.data || error.message,
    );
    return res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const gameSlotsPage = (GameCategoriesId) => async (req, res) => {
  try {
    const providerCode =
      req.query.provider ||
      (GameCategoriesId === 5000 ? "EVOLUTION" : "PRAGMATIC");

    const data = await fetchNexusGameList(providerCode);
    const games =
      data?.status === 1 && Array.isArray(data.games) ? data.games : [];

    return res.render("jili/slots.ejs", {
      gameList: games,
    });
  } catch (error) {
    console.error(
      "gameSlotsPage error:",
      error?.response?.data || error.message,
    );
    return res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const getGameLink = async (req, res) => {
  try {
    const token = req.cookies?.auth;
    const gameCode =
      req.query.game_code || req.query.game_id || req.body?.game_code || "";
    const providerCode = String(
      req.query.provider_code || req.body?.provider_code || "PRAGMATIC",
    ).toUpperCase();
    const lang = req.query.lang || req.body?.lang || "en";
    const rtpRaw = req.query.rtp ?? req.body?.rtp;
    const lobbyUrl = req.query.lobby_url || req.body?.lobby_url;

    const [rows] = await connection.execute(
      "SELECT `id`, `phone`, `money`, `token`, `status` FROM `users` WHERE `token` = ? AND `veri` = 1",
      [token],
    );

    const user = rows[0];
    if (!token || !user || token !== user.token || Number(user.status) !== 1) {
      return res.status(401).json({
        message: "Login is required to access this api",
        isAuthorized: false,
      });
    }

    const userCode = String(user.phone || user.id || "").replace(/\s+/g, "");
    if (!userCode) {
      return res.status(400).json({
        message: "Valid user_code not found",
        isAuthorized: true,
      });
    }

    const payload = {
      method: "game_launch",
      agent_code: AGENT_CODE,
      agent_token: AGENT_TOKEN,
      user_code: userCode,
      provider_code: providerCode,
      lang,
    };

    if (gameCode) {
      payload.game_code = String(gameCode);
    }

    const parsedRtp = Number(rtpRaw);
    if (!Number.isNaN(parsedRtp) && parsedRtp > 0) {
      payload.rtp = Math.min(parsedRtp, 999);
    }

    if (typeof lobbyUrl === "string" && lobbyUrl.trim() !== "") {
      payload.lobby_url = lobbyUrl.trim();
    }

    const response = await axios.post(NEXUS_URL, payload, {
      headers: { "Content-Type": "application/json" },
      timeout: 15000,
    });

    const launchUrl = response?.data?.launch_url;
    if (response?.data?.status === 1 && launchUrl) {
      return res.redirect(launchUrl);
    }

    console.error("NexusGGR game_launch error:", response?.data);
    return res.status(503).json({
      message: response?.data?.msg || "Game server is currently unavailable!",
      code: response?.data?.code || null,
      isAuthorized: true,
    });
  } catch (error) {
    console.error(
      "getGameLink exception:",
      error?.response?.data || error.message,
    );
    return res.status(500).json({
      message: "Something went wrong!",
    });
  }
};

const gameList = async (req, res) => {
  try {
    const providerCode =
      req.query.provider || req.body?.provider_code || "PRAGMATIC";
    const data = await fetchNexusGameList(providerCode);

    if (data?.status === 1) {
      return res.status(200).json({
        status: true,
        games: data.games || [],
      });
    }

    return res.status(400).json({
      status: false,
      code: data?.code || null,
      message: data?.msg || "Failed to fetch game list",
    });
  } catch (error) {
    console.error("gameList error:", error?.response?.data || error.message);
    return res.status(500).json({
      status: false,
      message: "Error while fetching game list!",
    });
  }
};

const getActivePlayers = async (req, res) => {
  try {
    const response = await axios.post(
      NEXUS_URL,
      {
        method: "player_list",
        agent_code: AGENT_CODE,
        agent_token: AGENT_TOKEN,
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15000,
      },
    );

    if (response?.data?.status === 1) {
      return res.status(200).json({
        status: true,
        players: response.data.data || [],
      });
    }

    return res.status(400).json({
      status: false,
      code: response?.data?.code || null,
      message: response?.data?.msg || "Failed to fetch active players",
    });
  } catch (error) {
    console.error(
      "getActivePlayers error:",
      error?.response?.data || error.message,
    );
    return res.status(500).json({
      status: false,
      message: "Error while fetching active players",
    });
  }
};

const auth = async (req, res) => {
  try {
    const { reqId, token } = req.body;
    if (!reqId || !token) {
      return res
        .status(400)
        .json({ errorCode: 5, message: "Request ID and token are required" });
    }

    const [rows] = await connection.execute(
      "SELECT * FROM `users` WHERE `token` = ? AND `veri` = 1",
      [token],
    );

    if (rows[0]?.status == 1) {
      const username = rows[0]?.phone;
      const balance = Number(rows[0]?.money) || 0;
      const userToken = rows[0]?.token;

      return res.status(200).json({
        errorCode: 0,
        message: "Success",
        currency: "INR",
        username,
        balance,
        token: userToken,
      });
    }

    return res
      .status(401)
      .json({ errorCode: 4, message: "Token expired or invalid" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ errorCode: 4, message: "Error while fetching from database!" });
  }
};

const bet = async (req, res) => {
  const reqId = req.body?.reqId;
  const token = req.body?.token;
  const betAmount = Number(req.body?.betAmount) || 0;
  const winloseAmount = Number(req.body?.winloseAmount) || 0;
  const transactionId = req.body?.transactionId;

  try {
    if (!reqId || !token) {
      return res
        .status(400)
        .json({ errorCode: 4, message: "Request ID and token are required" });
    }

    const [rows] = await connection.execute(
      "SELECT * FROM `users` WHERE `token` = ? AND `veri` = 1",
      [token],
    );

    if (rows[0]?.status == 1) {
      const username = rows[0]?.phone;
      const balance = Number(rows[0]?.money) || 0;
      const userToken = rows[0]?.token;

      if (balance < betAmount) {
        return res.status(400).json({
          errorCode: 2,
          message: "Not enough balance to bet",
        });
      }

      const finalAmount = Number((balance - betAmount + winloseAmount).toFixed(2));

      await connection.query(
        "UPDATE users SET money = ?, total_money = ? WHERE `phone` = ?",
        [finalAmount, finalAmount, username],
      );

      return res.status(200).json({
        errorCode: 0,
        message: "success",
        username,
        currency: "INR",
        balance: finalAmount,
        txId: transactionId,
        token: userToken,
      });
    }

    return res
      .status(401)
      .json({ errorCode: 4, message: "Token expired or invalid" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ errorCode: 4, message: "Error while fetching from database!" });
  }
};

const cancelBet = async (req, res) => {
  const reqId = req.body?.reqId;
  const token = req.body?.token;
  const betAmount = Number(req.body?.betAmount) || 0;
  const winloseAmount = Number(req.body?.winloseAmount) || 0;

  try {
    if (!reqId || !token) {
      return res.status(400).json({
        errorCode: 4,
        message: "Request ID and token are required",
      });
    }

    const [rows] = await connection.execute(
      "SELECT * FROM `users` WHERE `token` = ? AND `veri` = 1",
      [token],
    );

    if (rows[0]?.status == 1) {
      const username = rows[0]?.phone;
      const balance = Number(rows[0]?.money) || 0;
      const userToken = rows[0]?.token;

      const finalAmount = Number((balance + betAmount - winloseAmount).toFixed(2));

      await connection.query(
        "UPDATE users SET money = ?, total_money = ? WHERE `phone` = ?",
        [finalAmount, finalAmount, username],
      );

      return res.status(200).json({
        errorCode: 0,
        message: "success",
        username,
        currency: "INR",
        balance: finalAmount,
        token: userToken,
      });
    }

    return res
      .status(401)
      .json({ errorCode: 4, message: "Token expired or invalid" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ errorCode: 5, message: "Error while fetching from database!" });
  }
};

const sessionBet = async (req, res) => {
  const reqId = req.body?.reqId;
  const token = req.body?.token;
  const betAmount = Number(req.body?.betAmount) || 0;
  const winloseAmount = Number(req.body?.winloseAmount) || 0;
  const preserve = Number(req.body?.preserve) || 0;

  try {
    if (!reqId || !token) {
      return res
        .status(400)
        .json({ errorCode: 4, message: "Request ID and token are required" });
    }

    const [rows] = await connection.execute(
      "SELECT * FROM `users` WHERE `token` = ? AND `veri` = 1",
      [token],
    );

    if (rows[0]?.status == 1) {
      const username = rows[0]?.phone;
      const balance = Number(rows[0]?.money) || 0;
      const userToken = rows[0]?.token;

      if (balance < betAmount) {
        return res.status(400).json({
          errorCode: 2,
          message: "Bet request failed!",
        });
      }

      let finalAmount = balance;

      if (preserve === 0 && betAmount > 0 && winloseAmount === 0) {
        finalAmount = Number((balance - betAmount).toFixed(2));
      } else if (preserve === 0 && betAmount === 0 && winloseAmount >= 0) {
        finalAmount = Number((balance + winloseAmount).toFixed(2));
      } else if (preserve > 0 && betAmount === 0 && winloseAmount === 0) {
        finalAmount = Number((balance - preserve).toFixed(2));
      } else if (preserve > 0 && betAmount >= 0 && winloseAmount >= 0) {
        finalAmount = Number(
          (balance + preserve - betAmount + winloseAmount).toFixed(2),
        );
      }

      await connection.query(
        "UPDATE users SET money = ?, total_money = ? WHERE `phone` = ?",
        [finalAmount, finalAmount, username],
      );

      return res.status(200).json({
        errorCode: 0,
        message: "success",
        username,
        currency: "INR",
        balance: finalAmount,
        token: userToken,
      });
    }

    return res
      .status(401)
      .json({ errorCode: 4, message: "Token expired or invalid" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ errorCode: 5, message: "Error while fetching from database!" });
  }
};

const cancelSessionBet = async (req, res) => {
  const reqId = req.body?.reqId;
  const token = req.body?.token;
  const betAmount = Number(req.body?.betAmount) || 0;
  const preserve = Number(req.body?.preserve) || 0;

  try {
    if (!reqId || !token) {
      return res
        .status(400)
        .json({ errorCode: 5, message: "Request ID and token are required" });
    }

    const [rows] = await connection.execute(
      "SELECT * FROM `users` WHERE `token` = ? AND `veri` = 1",
      [token],
    );

    if (rows[0]?.status == 1) {
      const username = rows[0]?.phone;
      const balance = Number(rows[0]?.money) || 0;
      const userToken = rows[0]?.token;

      let finalAmount = balance;

      if (preserve === 0) {
        finalAmount = Number((balance + betAmount).toFixed(2));
      } else if (preserve > 0) {
        finalAmount = Number((balance + preserve).toFixed(2));
      }

      await connection.query(
        "UPDATE users SET money = ?, total_money = ? WHERE `phone` = ?",
        [finalAmount, finalAmount, username],
      );

      return res.status(200).json({
        errorCode: 0,
        message: "success",
        username,
        currency: "INR",
        balance: finalAmount,
        token: userToken,
      });
    }

    return res
      .status(401)
      .json({ errorCode: 4, message: "Token expired or invalid" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ errorCode: 4, message: "Error while fetching from database!" });
  }
};

const jiliGamesController = {
  auth,
  bet,
  getGameLink,
  gameList,
  gameCategoriesPage,
  cancelBet,
  cancelSessionBet,
  sessionBet,
  gameSlotsPage,
  getActivePlayers,
};

export default jiliGamesController;
