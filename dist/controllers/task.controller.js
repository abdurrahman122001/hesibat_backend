"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.updateTaskStatus = exports.getTasks = exports.createTask = void 0;
const task_model_1 = __importDefault(require("../models/task.model"));
const user_model_1 = __importDefault(require("../models/user.model"));
const index_1 = require("../index");
// ===================================
// CREATE TASK (MULTILANG)
// ===================================
const createTask = async (req, res) => {
    try {
        const { title, note, priority, assigned_to } = req.body;
        // 🔒 OPERATOR ACTIVE CHECK
        const operator = await user_model_1.default.findById(assigned_to);
        if (!operator || operator.role !== "operator" || operator.active === false) {
            return res.status(400).json({ error: "error_operator_not_active" });
        }
        if (!title || !note || !priority || !assigned_to) {
            return res.status(400).json({ error: "error_missing_fields" });
        }
        const task = await task_model_1.default.create({
            title,
            note,
            priority,
            assigned_to,
            created_by: req.user.id
        });
        const populated = await task.populate("created_by assigned_to", "name role email");
        // 🔵 REAL-TIME — new task
        index_1.io.emit("task:new", populated);
        res.json(populated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: "error_task_create_failed" });
    }
};
exports.createTask = createTask;
// ===================================
// GET TASKS (MULTILANG)
// ===================================
const getTasks = async (req, res) => {
    try {
        const { q, status, startDate, endDate } = req.query;
        const filter = {};
        const isSearching = Boolean(q) ||
            Boolean(status) ||
            Boolean(startDate) ||
            Boolean(endDate);
        if (!isSearching) {
            // DASHBOARD FILTER
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            filter.$or = [
                { status: "pending" },
                {
                    status: "accepted",
                    acceptedAt: { $gte: today, $lt: tomorrow }
                },
                {
                    status: "cancelled",
                    cancelledAt: { $gte: today, $lt: tomorrow }
                }
            ];
        }
        else {
            // SEARCH FILTERS
            if (status)
                filter.status = status;
            if (q)
                filter.title = { $regex: q, $options: "i" };
            if (startDate || endDate) {
                filter.createdAt = {};
                if (startDate) {
                    const start = new Date(startDate);
                    filter.createdAt.$gte = start;
                }
                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    filter.createdAt.$lte = end;
                }
            }
        }
        const tasks = await task_model_1.default.find(filter)
            .sort({ createdAt: -1 })
            .populate("created_by assigned_to", "name role email");
        res.json(tasks);
    }
    catch (err) {
        res.status(500).json({ error: "error_server" });
    }
};
exports.getTasks = getTasks;
// ===================================
// UPDATE STATUS (MULTILANG)
// ===================================
const updateTaskStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, reason } = req.body;
        // CANCEL but no reason?
        if (status === "cancelled" && !reason) {
            return res.status(400).json({ error: "error_cancel_reason_required" });
        }
        const task = await task_model_1.default.findById(id);
        if (!task)
            return res.status(404).json({ error: "error_not_found" });
        const updates = { status };
        if (status === "accepted")
            updates.acceptedAt = new Date();
        if (status === "cancelled") {
            updates.cancelledAt = new Date();
            updates.cancelReason = reason;
        }
        const updated = await task_model_1.default.findByIdAndUpdate(id, updates, {
            new: true
        }).populate("created_by assigned_to", "name role email");
        // REAL-TIME
        if (status === "accepted")
            index_1.io.emit("task:accepted", updated);
        if (status === "cancelled")
            index_1.io.emit("task:cancelled", updated);
        res.json(updated);
    }
    catch (err) {
        res.status(500).json({ error: "error_server" });
    }
};
exports.updateTaskStatus = updateTaskStatus;
// ===================================
// DELETE TASK (manager / admin only)
// ===================================
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await task_model_1.default.findByIdAndDelete(id);
        if (!task)
            return res.status(404).json({ error: "error_not_found" });
        res.status(204).send();
    }
    catch (err) {
        res.status(500).json({ error: "error_server" });
    }
};
exports.deleteTask = deleteTask;
