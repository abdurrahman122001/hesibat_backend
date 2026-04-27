import express from "express"
import { createTask, getTasks, updateTaskStatus, deleteTask } from "../controllers/task.controller"
import { auth } from "../middlewares/auth"
import { roleCheck } from "../middlewares/roleCheck"

const router = express.Router()

router.post("/", auth, createTask)
router.get("/", auth, getTasks)
router.patch("/:id", auth, updateTaskStatus)
router.delete("/:id", auth, roleCheck(["admin", "manager"]), deleteTask)

export default router
