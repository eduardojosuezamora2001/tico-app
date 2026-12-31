import { DurableObject, env, waitUntil } from "cloudflare:workers"
import { app } from "../../api/src/app.js"
import { socketUserId, setPublisher } from "../../api/src/lib/realtime.js"
import { supabaseAdmin } from "../../api/src/lib/supabase.js"

type Bindings = {
  REALTIME: DurableObjectNamespace<Realtime>
  CORS_ORIGIN: string
}
type Peer = { userId: string; businesses: string[]; staff: string[] }

function hub() {
  return (env as Bindings).REALTIME.getByName("marketplace")
}

// El publicador solo existe en el servidor. Nunca se acepta un destinatario del navegador.
setPublisher((userId, event, payload) => {
  waitUntil(hub().publish(userId, JSON.stringify([event, payload])))
})

export default {
  fetch(request, bindings, ctx) {
    if (new URL(request.url).pathname === "/api/realtime") {
      if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
        return new Response("WebSocket required", { status: 426 })
      if (request.headers.get("Origin") !== bindings.CORS_ORIGIN)
        return new Response("Forbidden", { status: 403 })
      return hub().fetch(request)
    }
    return app.fetch(request, bindings, ctx)
  },
  async scheduled() {
    const { error } = await supabaseAdmin.rpc("purge_expired_messages")
    if (error) throw new Error("Error al aplicar la retención de mensajes")
  },
} satisfies ExportedHandler<Bindings>

export class Realtime extends DurableObject<Bindings> {
  fetch() {
    const { 0: client, 1: server } = new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    return new Response(null, { status: 101, webSocket: client })
  }

  publish(userId: string, message: string) {
    for (const socket of this.ctx.getWebSockets()) {
      if (this.peer(socket)?.userId === userId) socket.send(message)
    }
  }

  private peer(socket: WebSocket): Peer | null {
    return socket.deserializeAttachment() as Peer | null
  }

  private presence(peer: Peer, online: boolean, except: WebSocket) {
    const state = JSON.stringify(["presence", { userId: peer.userId, online }])
    for (const socket of this.ctx.getWebSockets()) {
      if (socket === except) continue
      const viewer = this.peer(socket)
      if (viewer?.businesses.some((id) => peer.staff.includes(id)))
        socket.send(state)
    }
  }

  private snapshot(socket: WebSocket, peer: Peer) {
    const online = new Set<string>()
    for (const client of this.ctx.getWebSockets()) {
      const other = this.peer(client)
      if (other?.businesses.some((id) => peer.businesses.includes(id)))
        online.add(other.userId)
    }
    socket.send(JSON.stringify(["presence:state", { userIds: [...online] }]))
  }

  async webSocketMessage(socket: WebSocket, raw: string | ArrayBuffer) {
    if (typeof raw !== "string" || raw.length > 8192) return socket.close(1008)
    let frame: unknown
    try {
      frame = JSON.parse(raw)
    } catch {
      return socket.close(1008)
    }
    if (!Array.isArray(frame)) return socket.close(1008)
    const current = this.peer(socket)
    if (current) {
      if (frame[0] === "presence:hello") this.snapshot(socket, current)
      return
    }
    if (frame[0] !== "auth") return socket.close(1008)
    const userId = await socketUserId(frame[1])
    if (!userId) return socket.close(1008, "Unauthorized")
    const [members, conversations] = await Promise.all([
      supabaseAdmin
        .from("business_users")
        .select("business_id")
        .eq("user_id", userId)
        .eq("is_active", true),
      supabaseAdmin
        .from("conversations")
        .select("business_id")
        .eq("customer_id", userId),
    ])
    if (members.error || conversations.error) return socket.close(1011)
    if (socket.readyState !== WebSocket.OPEN || this.peer(socket)) return
    const staff = members.data.map((row) => row.business_id)
    const businesses = [
      ...new Set([
        ...staff,
        ...conversations.data.map((row) => row.business_id),
      ]),
    ]
    const peer = { userId, staff, businesses }
    socket.serializeAttachment(peer)
    socket.send(JSON.stringify(["connect"]))
    this.presence(peer, true, socket)
  }

  webSocketClose(socket: WebSocket) {
    const peer = this.peer(socket)
    if (!peer) return
    const connected = this.ctx
      .getWebSockets()
      .some(
        (other) => other !== socket && this.peer(other)?.userId === peer.userId
      )
    if (!connected) this.presence(peer, false, socket)
  }
}
