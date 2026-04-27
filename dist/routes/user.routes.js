"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("../controllers/user.controller");
const auth_1 = require("../middlewares/auth");
const roleCheck_1 = require("../middlewares/roleCheck");
const router = express_1.default.Router();
// --- Auth ---
router.post("/register", user_controller_1.register);
router.post("/login", user_controller_1.login);
router.get("/me", auth_1.auth, user_controller_1.me);
// --- Users list ---
router.get("/", auth_1.auth, (0, roleCheck_1.roleCheck)(["admin", "manager"]), user_controller_1.listUsers);
// --- Admin management ---
router.post("/create", auth_1.auth, (0, roleCheck_1.roleCheck)(["admin"]), user_controller_1.createUserByAdmin);
router.patch("/:id/toggle", auth_1.auth, (0, roleCheck_1.roleCheck)(["admin"]), user_controller_1.toggleActive);
// ⭐ ŞİFRƏ DƏYİŞMƏ (ADMIN → İSTİFADƏÇİ)
router.post("/:id/password", auth_1.auth, (0, roleCheck_1.roleCheck)(["admin"]), user_controller_1.setPassword);
// ⭐ İSTİFADƏÇİ ÖZ ŞİFRƏSİNİ DƏYİŞİR
router.post("/change-password", auth_1.auth, user_controller_1.changeMyPassword);
exports.default = router;
