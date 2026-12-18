import type { Response } from "express";

export function sendError(response: Response, status: number, detail: string): void {
  response.status(status).json({ detail });
}
