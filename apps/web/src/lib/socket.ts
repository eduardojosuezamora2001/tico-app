import { io, type Socket } from "socket.io-client"

import { WorkerSocket } from "./worker-socket"
import { env } from "@/lib/env"
import { supabase } from "@/lib/supabase"

type ChatSocket = Socket | WorkerSocket

let socket: ChatSocket | null = null
let opening: Promise<ChatSocket | null> | null = null

function socketToken(current: ChatSocket) {
  const auth = current.auth
  if (auth && typeof auth === "object" && "token" in auth)
    return String(auth.token)
  return undefined
}

async function accessToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

async function openSocket(): Promise<ChatSocket | null> {
  const token = await accessToken()
  if (!token) {
    socket?.disconnect()
    socket = null
    return null
  }

  if (!socket) {
    socket =
      env.VITE_REALTIME_TRANSPORT === "websocket"
        ? new WorkerSocket(token)
        : io(env.VITE_API_URL, { auth: { token } })
    return socket
  }

  if (socketToken(socket) !== token) {
    socket.auth = { token }
    if ("hello" in socket) socket.connection.reconnect()
    else {
      socket.disconnect()
      socket.connect()
    }
  } else if (!socket.connected) {
    socket.connect()
  }

  return socket
}

/** Una sola conexión compartida. No reemplaza el socket: los listeners sobreviven reconexiones y renovación de token. */
export function chatSocket(): Promise<ChatSocket | null> {
  if (!opening) {
    opening = openSocket().finally(() => {
      opening = null
    })
  }
  return opening
}
