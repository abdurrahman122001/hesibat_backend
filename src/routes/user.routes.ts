import express from "express"
import {
  register,
  login,
  me,
  listUsers,
  toggleActive,
  setPassword,
  createUserByAdmin,
  changeMyPassword
} from "../controllers/user.controller"
import { auth } from "../middlewares/auth"
import { roleCheck } from "../middlewares/roleCheck"

const router = express.Router()

// --- Auth ---
router.post("/register", register)
router.post("/login", login)
router.get("/me", auth, me)

// --- Users list ---
router.get("/", auth, roleCheck(["admin", "manager"]), listUsers)

// --- Admin management ---
router.post("/create", auth, roleCheck(["admin"]), createUserByAdmin)
router.patch("/:id/toggle", auth, roleCheck(["admin"]), toggleActive)

// ⭐ ŞİFRƏ DƏYİŞMƏ (ADMIN → İSTİFADƏÇİ)
router.post("/:id/password", auth, roleCheck(["admin"]), setPassword)

// ⭐ İSTİFADƏÇİ ÖZ ŞİFRƏSİNİ DƏYİŞİR
router.post("/change-password", auth, changeMyPassword)

export default router
