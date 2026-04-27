import { Request, Response } from "express"
import { io } from "../index"
import { prisma } from "../lib/prisma"

const userSelect = {
  id: true,
  name: true,
  role: true,
  email: true
} as const

const taskInclude = {
  createdBy: { select: userSelect },
  assignedTo: { select: userSelect },
  acceptedBy: { select: userSelect },
  cancelledBy: { select: userSelect }
} as const

const serializeTask = (task: any) => ({
  ...task,
  _id: task.id,
  created_by: task.createdBy ? { ...task.createdBy, _id: task.createdBy.id } : null,
  assigned_to: task.assignedTo ? { ...task.assignedTo, _id: task.assignedTo.id } : null,
  accepted_by: task.acceptedBy ? { ...task.acceptedBy, _id: task.acceptedBy.id } : null,
  cancelled_by: task.cancelledBy ? { ...task.cancelledBy, _id: task.cancelledBy.id } : null,
  createdBy: undefined,
  assignedTo: undefined,
  acceptedBy: undefined,
  cancelledBy: undefined,
  createdById: undefined,
  assignedToId: undefined,
  acceptedById: undefined,
  cancelledById: undefined
})

// ===================================
// CREATE TASK (MULTILANG)
// ===================================
export const createTask = async (req: Request, res: Response) => {
  try {
    const { title, note, priority, assigned_to } = req.body

    const operator = await prisma.user.findUnique({
      where: { id: assigned_to },
      select: {
        id: true,
        role: true,
        active: true
      }
    })

    if (!operator || operator.role !== "operator" || operator.active === false) {
      return res.status(400).json({ error: "error_operator_not_active" })
    }

    if (!title || !priority || !assigned_to) {
      return res.status(400).json({ error: "error_missing_fields" })
    }

    const task = await prisma.task.create({
      data: {
        title,
        note: note ?? "",
        priority,
        assignedToId: assigned_to,
        createdById: (req as any).user.id
      },
      include: taskInclude
    })

    const populated = serializeTask(task)

    io.emit("task:new", populated)

    res.json(populated)

  } catch (err) {
    console.error(err)
    res.status(500).json({ error: "error_task_create_failed" })
  }
}



// ===================================
// GET TASKS (MULTILANG)
// ===================================
export const getTasks = async (req: Request, res: Response) => {
  try {
    const { q, status, startDate, endDate } = req.query

    const filter: any = {}

    if (status) filter.status = status
    if (q) filter.title = { contains: q as string, mode: "insensitive" }

    if (startDate || endDate) {
      filter.createdAt = {}

      if (startDate) {
        const start = new Date(startDate as string)
        filter.createdAt.gte = start
      }

      if (endDate) {
        const end = new Date(endDate as string)
        end.setHours(23, 59, 59, 999)
        filter.createdAt.lte = end
      }
    }

    const tasks = await prisma.task.findMany({
      where: filter,
      orderBy: { createdAt: "desc" },
      include: taskInclude
    })

    res.json(tasks.map(serializeTask))

  } catch (err) {
    res.status(500).json({ error: "error_server" })
  }
}



// ===================================
// UPDATE STATUS (MULTILANG)
// ===================================
export const updateTaskStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const { status, reason } = req.body

    if (status === "cancelled" && !reason) {
      return res.status(400).json({ error: "error_cancel_reason_required" })
    }

    const task = await prisma.task.findUnique({ where: { id } })
    if (!task)
      return res.status(404).json({ error: "error_not_found" })

    const updates: any = { status }
    const actorId = (req as any).user?.id as string | undefined

    if (status === "accepted") {
      updates.acceptedAt = new Date()
      updates.acceptedById = actorId ?? null
    }
    if (status === "cancelled") {
      updates.cancelledAt = new Date()
      updates.cancelReason = reason
      updates.cancelledById = actorId ?? null
    }

    const updated = await prisma.task.update({
      where: { id },
      data: updates,
      include: taskInclude
    })

    const serialized = serializeTask(updated)

    if (status === "accepted") io.emit("task:accepted", serialized)
    if (status === "cancelled") io.emit("task:cancelled", serialized)

    res.json(serialized)

  } catch (err) {
    res.status(500).json({ error: "error_server" })
  }
}

// ===================================
// DELETE TASK (manager / admin only)
// ===================================
export const deleteTask = async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const task = await prisma.task.findUnique({ where: { id } })
    if (!task)
      return res.status(404).json({ error: "error_not_found" })
    await prisma.task.delete({ where: { id } })
    res.status(204).send()
  } catch (err) {
    res.status(500).json({ error: "error_server" })
  }
}
