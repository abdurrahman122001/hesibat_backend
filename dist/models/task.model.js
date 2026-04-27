"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const taskSchema = new mongoose_1.Schema({
    title: { type: String, required: true },
    note: { type: String, default: "" },
    priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
    status: { type: String, enum: ["pending", "accepted", "cancelled"], default: "pending" },
    created_by: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    assigned_to: { type: mongoose_1.Schema.Types.ObjectId, ref: "User", required: true },
    acceptedAt: Date,
    cancelledAt: Date,
    cancelReason: String,
}, { timestamps: true });
exports.default = (0, mongoose_1.model)("Task", taskSchema);
