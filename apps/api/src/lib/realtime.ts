import type { Server } from "socket.io"

import { supabaseAdmin } from "./supabase.js"

let publish: ((userId: string, event: string, payload: unknown) => void) | undefined

export function setPublisher(send: NonNullable<typeof publish>) {
  publish = send
}

export function setIo(server: Server) {
  setPublisher((userId, event, payload) => {
    server.to(`user:${userId}`).emit(event, payload)
  })
}

export function emitToUser(userId: string, event: string, payload: unknown) {
  publish?.(userId, event, payload)
}

export async function socketUserId(token: unknown): Promise<string | null> {
  if (typeof token !== "string" || token.length === 0) return null
  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data.user) return null
  return data.user.id
}
