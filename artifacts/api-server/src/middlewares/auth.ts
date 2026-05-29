import type { RequestHandler } from "express";

export const authMiddleware: RequestHandler = (req, _res, next) => {
  (req as any).userId =
    (req.headers["x-user-id"] as string) ?? "demo-user-1";
  next();
};
