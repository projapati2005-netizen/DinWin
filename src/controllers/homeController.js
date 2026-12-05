import connection from "../config/connectDB.js";

const homePage = async (req, res) => {
  try {
    const [settings] = await connection.query("SELECT `app` FROM admin_ac");
    let app = settings && settings[0] ? settings[0].app : "";
    return res.render("home/index.ejs", { app });
  } catch (err) {
    console.error("Error in homePage:", err);
    return res.status(500).render("home/index.ejs", { app: "" });
  }
};

const activityPage = async (req, res) => {
  return res.render("checkIn/activity.ejs");
};

const supportPage = async (req, res) => {
  try {
    let auth = req.cookies.auth;

    const [users] = await connection.query(
      "SELECT `level`, `ctv` FROM users WHERE token = ?",
      [auth],
    );

    let telegram = "";
    if (!users || users.length == 0) {
      let [settings] = await connection.query(
        "SELECT `telegram`, `cskh` FROM admin_ac",
      );
      telegram = settings && settings[0] ? settings[0].telegram : "";
    } else {
      let settings;
      if (users[0].level != 0) {
        [settings] = await connection.query("SELECT * FROM admin_ac");
      } else {
        const [check] = await connection.query(
          "SELECT `telegram` FROM point_list WHERE phone = ?",
          [users[0].ctv],
        );
        if (!check || check.length == 0) {
          [settings] = await connection.query("SELECT * FROM admin_ac");
        } else {
          settings = check;
        }
      }
      telegram = settings && settings[0] ? settings[0].telegram : "";
    }

    return res.render("member/support.ejs", { telegram });
  } catch (err) {
    console.error("Error in supportPage:", err);
    return res.status(500).render("member/support.ejs", { telegram: "" });
  }
};

const attendancePage = async (req, res) => {
  return res.render("checkIn/attendance.ejs");
};
const firstDepositBonusPage = async (req, res) => {
  return res.render("checkIn/firstDepositBonus.ejs");
};
const promotionRebateRatioPage = async (req, res) => {
  return res.render("promotion/rebateRadio.ejs");
};

const rebatePage = async (req, res) => {
  return res.render("checkIn/rebate.ejs");
};

const vipPage = async (req, res) => {
  return res.render("checkIn/vip.ejs");
};

const jackpotPage = async (req, res) => {
  return res.render("checkIn/jackpot.ejs");
};

const dailytaskPage = async (req, res) => {
  return res.render("checkIn/dailytask.ejs");
};

const invibonusPage = async (req, res) => {
  return res.render("checkIn/invibonus.ejs");
};
const invitationRulesPage = async (req, res) => {
  return res.render("checkIn/invitationRules.ejs");
};

const jackpotRulesPage = async (req, res) => {
  return res.render("checkIn/rules.ejs");
};

const aviatorBettingRewardPage = async (req, res) => {
  return res.render("checkIn/aviator_betting_reward.ejs");
};
const socialVideoAwardPagePage = async (req, res) => {
  return res.render("checkIn/social_video_award.ejs");
};

const jackpotWiningStarPage = async (req, res) => {
  return res.render("checkIn/wining_star.ejs");
};

const checkInPage = async (req, res) => {
  return res.render("checkIn/checkIn.ejs");
};

const checkDes = async (req, res) => {
  return res.render("checkIn/checkDes.ejs");
};

const checkRecord = async (req, res) => {
  return res.render("checkIn/checkRecord.ejs");
};

const addBank = async (req, res) => {
  return res.render("wallet/addbank.ejs");
};

const selectBank = async (req, res) => {
  return res.render("wallet/selectBank.ejs");
};
const invitationRecord = async (req, res) => {
  return res.render("checkIn/invitationRecord.ejs");
};
const rechargeAwardCollectionRecord = async (req, res) => {
  return res.render("checkIn/rechargeAwardCollectionRecord.ejs");
};
const attendanceRecordPage = async (req, res) => {
  return res.render("checkIn/attendanceRecord.ejs");
};
const attendanceRulesPage = async (req, res) => {
  return res.render("checkIn/attendanceRules.ejs");
};

const changeAvatarPage = async (req, res) => {
  return res.render("member/change_avatar.ejs");
};

// promotion
const promotionPage = async (req, res) => {
  return res.render("promotion/promotion.ejs");
};

const subordinatesPage = async (req, res) => {
  return res.render("promotion/subordinates.ejs");
};

const promotion1Page = async (req, res) => {
  return res.render("promotion/promotion1.ejs");
};

const promotionmyTeamPage = async (req, res) => {
  return res.render("promotion/myTeam.ejs");
};

const promotionDesPage = async (req, res) => {
  return res.render("promotion/promotionDes.ejs");
};

const comhistoryPage = async (req, res) => {
  return res.render("promotion/comhistory.ejs");
};

const tutorialPage = async (req, res) => {
  return res.render("promotion/tutorial.ejs");
};

const bonusRecordPage = async (req, res) => {
  return res.render("promotion/bonusrecord.ejs");
};

const fishingPage = async (req, res) => {
  return res.render("api/fishing.ejs");
};

const casinoPage = async (req, res) => {
  return res.render("api/casino.ejs");
};

const slotsPage = async (req, res) => {
  return res.render("api/slots.ejs");
};

const pokerPage = async (req, res) => {
  return res.render("api/poker.ejs");
};

const tablePage = async (req, res) => {
  return res.render("api/table.ejs");
};

const jslotsPage = async (req, res) => {
  return res.render("api/jslots.ejs");
};

const alllotPage = async (req, res) => {
  return res.render("api/alllot.ejs");
};

const allcasinoPage = async (req, res) => {
  return res.render("api/allcasino.ejs");
};

const alljdbPage = async (req, res) => {
  return res.render("api/alljdb.ejs");
};

const allspribePage = async (req, res) => {
  return res.render("api/allspribe.ejs");
};

const allmancalaPage = async (req, res) => {
  return res.render("api/allmancala.ejs");
};

const allgtfPage = async (req, res) => {
  return res.render("api/allgtf.ejs");
};

const allfcPage = async (req, res) => {
  return res.render("api/allfc.ejs");
};

const allambPage = async (req, res) => {
  return res.render("api/allamb.ejs");
};

const alljiliPage = async (req, res) => {
  return res.render("api/alljili.ejs");
};

const allybPage = async (req, res) => {
  return res.render("api/allyb.ejs");
};

const allhrgPage = async (req, res) => {
  return res.render("api/allhrg.ejs");
};

const allonplayPage = async (req, res) => {
  return res.render("api/allonplay.ejs");
};

const allinjoyPage = async (req, res) => {
  return res.render("api/allinjoy.ejs");
};

const allswgPage = async (req, res) => {
  return res.render("api/allswg.ejs");
};

// wallet

const transactionhistoryPage = async (req, res) => {
  return res.render("wallet/transactionhistory.ejs");
};
const gameHistoryPage = async (req, res) => {
  return res.render("member/game_history.ejs");
};

const walletPage = async (req, res) => {
  return res.render("wallet/index.ejs");
};

const rechargePage = async (req, res) => {
  return res.render("wallet/recharge.ejs", {
    MINIMUM_MONEY_USDT: process.env.MINIMUM_MONEY_USDT,
    MINIMUM_MONEY_INR: 1000,
    USDT_INR_EXCHANGE_RATE: process.env.USDT_INR_EXCHANGE_RATE,
  });
};

const rechargerecordPage = async (req, res) => {
  return res.render("wallet/rechargerecord.ejs");
};

const withdrawalPage = async (req, res) => {
  return res.render("wallet/withdrawal.ejs", {
    MINIMUM_MONEY_USDT: process.env.MINIMUM_WITHDRAWAL_MONEY_USDT,
    MINIMUM_MONEY_INR: process.env.MINIMUM_WITHDRAWAL_MONEY_INR,
    USDT_INR_EXCHANGE_RATE: process.env.USDT_INR_EXCHANGE_RATE,
  });
};

const withdrawalrecordPage = async (req, res) => {
  return res.render("wallet/withdrawalrecord.ejs");
};
const transfer = async (req, res) => {
  return res.render("wallet/transfer.ejs");
};

// member page
const mianPage = async (req, res) => {
  try {
    let auth = req.cookies.auth;
    const [user] = await connection.query(
      "SELECT `level` FROM users WHERE `token` = ? ",
      [auth],
    );
    const [settings] = await connection.query("SELECT `cskh` FROM admin_ac");
    let cskh = settings && settings[0] ? settings[0].cskh : "";
    let level = user && user[0] ? user[0].level : 0;
    return res.render("member/index.ejs", { level, cskh });
  } catch (err) {
    console.error("Error in mianPage:", err);
    return res.status(500).render("member/index.ejs", { level: 0, cskh: "" });
  }
};

const settingsPage = async (req, res) => {
  try {
    let auth = req.cookies.auth;
    const [user] = await connection.query(
      "SELECT * FROM users WHERE `token` = ? ",
      [auth],
    );

    return res.render("member/settings.ejs", {
      NICKNAME: user && user[0] ? user[0].name_user : "",
      USER_ID: user && user[0] ? user[0].id_user : "",
    });
  } catch (err) {
    console.error("Error in settingsPage:", err);
    return res.status(500).render("member/settings.ejs", {
      NICKNAME: "",
      USER_ID: "",
    });
  }
};

const aboutPage = async (req, res) => {
  return res.render("member/about/index.ejs");
};

const guidePage = async (req, res) => {
  return res.render("member/guide.ejs");
};

const feedbackPage = async (req, res) => {
  return res.render("member/feedback.ejs");
};

const notificationPage = async (req, res) => {
  return res.render("member/notification.ejs");
};

const loginNotificationPage = async (req, res) => {
  return res.render("member/login_notification.ejs");
};

const recordsalary = async (req, res) => {
  return res.render("member/about/recordsalary.ejs");
};

const privacyPolicy = async (req, res) => {
  return res.render("member/about/privacyPolicy.ejs");
};

const newtutorial = async (req, res) => {
  return res.render("member/newtutorial.ejs");
};

const forgot = async (req, res) => {
  try {
    let auth = req.cookies.auth;
    const [user] = await connection.query(
      "SELECT `time_otp` FROM users WHERE token = ? ",
      [auth],
    );
    let time = user && user[0] ? user[0].time_otp : 0;
    return res.render("member/forgot.ejs", { time });
  } catch (err) {
    console.error("Error in forgot:", err);
    return res.status(500).render("member/forgot.ejs", { time: 0 });
  }
};

const redenvelopes = async (req, res) => {
  return res.render("member/redenvelopes.ejs");
};

const riskAgreement = async (req, res) => {
  return res.render("member/about/riskAgreement.ejs");
};

const myProfilePage = async (req, res) => {
  return res.render("member/myProfile.ejs");
};

const getSalaryRecord = async (req, res) => {
  try {
    const auth = req.cookies.auth;

    const [rows] = await connection.query(`SELECT * FROM users WHERE token = ?`, [
      auth,
    ]);
    if (!rows || rows.length === 0) {
      return res.status(200).json({
        message: "Failed",
        status: false,
      });
    }
    let rowstr = rows[0];
    const [getPhone] = await connection.query(
      `SELECT * FROM salary WHERE phone = ? ORDER BY time DESC`,
      [rowstr.phone],
    );

    console.log("asdasdasd : " + rowstr.phone);
    return res.status(200).json({
      message: "Success",
      status: true,
      data: {},
      rows: getPhone,
    });
  } catch (err) {
    console.error("Error in getSalaryRecord:", err);
    return res.status(500).json({
      message: "Failed",
      status: false,
    });
  }
};

const homeController = {
  gameHistoryPage,
  homePage,
  checkInPage,
  invibonusPage,
  rebatePage,
  jackpotPage,
  vipPage,
  activityPage,
  dailytaskPage,
  promotionPage,
  subordinatesPage,
  promotion1Page,
  walletPage,
  mianPage,
  myProfilePage,
  promotionmyTeamPage,
  promotionDesPage,
  comhistoryPage,
  tutorialPage,
  bonusRecordPage,
  rechargePage,
  rechargerecordPage,
  withdrawalPage,
  withdrawalrecordPage,
  aboutPage,
  privacyPolicy,
  riskAgreement,
  newtutorial,
  redenvelopes,
  forgot,
  fishingPage,
  casinoPage,
  slotsPage,
  pokerPage,
  tablePage,
  jslotsPage,
  allspribePage,
  allcasinoPage,
  alljdbPage,
  alllotPage,
  allmancalaPage,
  allgtfPage,
  allfcPage,
  allambPage,
  alljiliPage,
  allybPage,
  allhrgPage,
  allswgPage,
  allonplayPage,
  allinjoyPage,
  checkDes,
  checkRecord,
  addBank,
  transfer,
  recordsalary,
  getSalaryRecord,
  transactionhistoryPage,
  jackpotRulesPage,
  jackpotWiningStarPage,
  attendancePage,
  firstDepositBonusPage,
  aviatorBettingRewardPage,
  socialVideoAwardPagePage,
  promotionRebateRatioPage,
  settingsPage,
  guidePage,
  feedbackPage,
  notificationPage,
  loginNotificationPage,
  selectBank,
  invitationRecord,
  rechargeAwardCollectionRecord,
  attendanceRecordPage,
  attendanceRulesPage,
  changeAvatarPage,
  invitationRulesPage,
  supportPage,
};

export default homeController;
