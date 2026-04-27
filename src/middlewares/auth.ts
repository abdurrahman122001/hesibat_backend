import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { prisma } from "../lib/prisma"

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ error: "No token" })

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!)
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
        updatedAt: true
      }
    })
    if (!user) return res.status(404).json({ error: "User not found" })

    ;(req as any).user = user // <-- user məlumatı req-ə əlavə olunur
    next()
  } catch (err) {
    console.error(err)
    return res.status(403).json({ error: "Invalid token" })
  }
}
