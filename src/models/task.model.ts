import { Schema, model } from "mongoose"

const taskSchema = new Schema({
  title: { type: String, required: true },
  note: { type: String, default: "" },
  priority: { type: String, enum: ["high", "medium", "low"], default: "medium" },
  status: { type: String, enum: ["pending", "accepted", "cancelled"], default: "pending" },
  created_by: { type: Schema.Types.ObjectId, ref: "User", required: true },
  assigned_to: { type: Schema.Types.ObjectId, ref: "User", required: true },
  acceptedAt: Date,
  cancelledAt: Date,
  cancelReason: String,
}, { timestamps: true })

export default model("Task", taskSchema)
