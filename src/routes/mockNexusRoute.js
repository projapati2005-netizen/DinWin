import express from "express";

const router = express.Router();

// 1. Mock NexusGGR API Endpoint (POST /mock-nexus/api)
router.post("/api", (req, res) => {
  const { method, user_code, provider_code, game_code, agent_code } = req.body || {};

  if (method === "money_info") {
    return res.json({
      status: 1,
      agent: { agent_code, balance: 500000 }
    });
  }

  if (method === "provider_list") {
    return res.json({
      status: 1,
      providers: [
        { code: "JILI", name: "JILI Gaming", type: "slot", status: 1 },
        { code: "PRAGMATIC", name: "Pragmatic Play", type: "slot", status: 1 },
        { code: "SPORTSBOOK", name: "Nexus Sportsbook", type: "sport", status: 1 }
      ]
    });
  }

  if (method === "game_list") {
    return res.json({
      status: 1,
      games: [
        { game_code: "super_ace", game_name: "Super Ace" },
        { game_code: "fortune_gems", game_name: "Fortune Gems" }
      ]
    });
  }

  if (method === "game_launch") {
    const siteEndpoint = process.env.SITE_ENDPOINT || `http://localhost:${process.env.PORT || 3000}`;
    const launchUrl = `${siteEndpoint}/mock-nexus/play?user_code=${encodeURIComponent(
      user_code || "player_1001"
    )}&provider=${encodeURIComponent(provider_code || "JILI")}&game=${encodeURIComponent(
      game_code || "super_ace"
    )}`;

    return res.json({
      status: 1,
      launch_url: launchUrl
    });
  }

  return res.json({ status: 0, msg: "INVALID_METHOD" });
});

// 2. ডেমো গেম সিমুলেটর পেজ (GET /mock-nexus/play)
router.get("/play", (req, res) => {
  const userCode = req.query.user_code || "player_1001";
  const provider = req.query.provider || "JILI";
  const game = req.query.game || "super_ace";
  const secret = process.env.NEXUS_AGENT_SECRET || "demo_secret_987654";
  const agentCode = process.env.NEXUS_AGENT_CODE || "DEMO_AGENT_01";

  res.send(`<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mock Game: ${game}</title>
  <style>
    body { font-family: sans-serif; background: #0f172a; color: #f8fafc; padding: 18px; max-width: 480px; margin: auto; }
    .card { background: #1e293b; padding: 16px; border-radius: 12px; margin-bottom: 14px; }
    button { width: 100%; padding: 12px; margin-top: 8px; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 15px; }
    .btn-bal { background: #3b82f6; color: #fff; }
    .btn-bet { background: #ef4444; color: #fff; }
    .btn-win { background: #22c55e; color: #fff; }
    .btn-dup { background: #f59e0b; color: #000; }
    pre { background: #020617; padding: 12px; border-radius: 8px; overflow-x: auto; font-size: 13px; color: #38bdf8; }
  </style>
</head>
<body>
  <div class="card">
    <h3>Mock Game (${provider} - ${game})</h3>
    <p>Player: <b>${userCode}</b></p>
    <button class="btn-bal" onclick="checkBalance()">১. ব্যালেন্স চেক (user_balance)</button>
    <button class="btn-bet" onclick="sendBet()">২. বেট করুন (-100)</button>
    <button class="btn-win" onclick="sendWin()">৩. উইন করুন (+250)</button>
    <button class="btn-dup" onclick="sendDuplicate()">৪. ডুপ্লিকেট txn_id টেস্ট</button>
  </div>
  <div class="card">
    <b>/gold_api রেসপন্স:</b>
    <pre id="output">বাটনে ক্লিক করে টেস্ট করুন...</pre>
  </div>

  <script>
    let lastTxnId = "TXN_" + Date.now();

    async function callCallback(payload) {
      document.getElementById("output").textContent = "লোড হচ্ছে...";
      try {
        const res = await fetch("/gold_api", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        document.getElementById("output").textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        document.getElementById("output").textContent = "Error: " + err.message;
      }
    }

    function checkBalance() {
      callCallback({
        method: "user_balance",
        agent_code: "${agentCode}",
        agent_secret: "${secret}",
        user_code: "${userCode}"
      });
    }

    function sendBet() {
      lastTxnId = "TXN_BET_" + Date.now();
      callCallback({
        method: "transaction",
        agent_code: "${agentCode}",
        agent_secret: "${secret}",
        user_code: "${userCode}",
        game_type: "slot",
        slot: {
          provider_code: "${provider}",
          game_code: "${game}",
          round_id: "R_" + Date.now(),
          type: "BASE",
          bet_money: 100,
          win_money: 0,
          txn_id: lastTxnId,
          txn_type: "debit"
        }
      });
    }

    function sendWin() {
      lastTxnId = "TXN_WIN_" + Date.now();
      callCallback({
        method: "transaction",
        agent_code: "${agentCode}",
        agent_secret: "${secret}",
        user_code: "${userCode}",
        game_type: "slot",
        slot: {
          provider_code: "${provider}",
          game_code: "${game}",
          round_id: "R_" + Date.now(),
          type: "BASE",
          bet_money: 0,
          win_money: 250,
          txn_id: lastTxnId,
          txn_type: "credit"
        }
      });
    }

    function sendDuplicate() {
      callCallback({
        method: "transaction",
        agent_code: "${agentCode}",
        agent_secret: "${secret}",
        user_code: "${userCode}",
        game_type: "slot",
        slot: {
          provider_code: "${provider}",
          game_code: "${game}",
          round_id: "R_DUP",
          type: "BASE",
          bet_money: 100,
          win_money: 0,
          txn_id: lastTxnId,
          txn_type: "debit"
        }
      });
    }
  </script>
</body>
</html>`);
});

export default router;
