import { Emitter, type DefaultEventsMap } from "@socket.io/component-emitter"
import ReconnectingWebSocket from "partysocket/ws"

import { env } from "@/lib/env"

/** Mismos eventos que el servidor local. El token viaja solo después de abrir el canal TLS. */
export class WorkerSocket extends Emitter<DefaultEventsMap, DefaultEventsMap> {
  readonly connection: ReconnectingWebSocket
  connected = false
  auth: { token: string }

  constructor(token: string) {
    super()
    this.auth = { token }
    const url = new URL("/api/realtime", env.VITE_API_URL)
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:"
    this.connection = new ReconnectingWebSocket(url.href)
    this.connection.onopen = () => {
      this.connection.send(JSON.stringify(["auth", this.auth.token]))
    }
    this.connection.onmessage = ({ data }) => {
      const [event, payload] = JSON.parse(data)
      if (event === "connect") this.connected = true
      super.emit(event, payload)
    }
    this.connection.onclose = ({ code }) => {
      if (code === 1008) this.connection.close()
      this.connected = false
    }
  }

  hello() {
    if (this.connected) this.connection.send(JSON.stringify(["presence:hello"]))
  }

  disconnect() {
    this.connected = false
    this.connection.close()
  }

  connect() {
    if (this.connection.readyState === WebSocket.CLOSED) {
      this.connection.reconnect()
    }
  }
}
