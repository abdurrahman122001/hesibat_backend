"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const task_controller_1 = require("../controllers/task.controller");
const auth_1 = require("../middlewares/auth");
const roleCheck_1 = require("../middlewares/roleCheck");
const router = express_1.default.Router();
router.post("/", auth_1.auth, task_controller_1.createTask);
router.get("/", auth_1.auth, task_controller_1.getTasks);
router.patch("/:id", auth_1.auth, task_controller_1.updateTaskStatus);
router.delete("/:id", auth_1.auth, (0, roleCheck_1.roleCheck)(["admin", "manager"]), task_controller_1.deleteTask);
exports.default = router;
