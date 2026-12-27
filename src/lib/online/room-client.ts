type Presence = { name: string; role: "host" | "guest"; at: number };
type MessageHandler = (message: { payload?: unknown; [key: string]: unknown }) => void;
type PresenceHandler = (message: { event: "sync" }) => void;
type StatusHandler = (status: string) => void;

type RoomMessage =
  | { type: "status"; status: string }
  | { type: "presence"; event: "sync"; state: Record<string, Presence[]> }
  | { type: "broadcast"; event: string; payload: unknown };

class RoomChannel {
  private socket: WebSocket | null = null;
  private presence: Record<string, Presence[]> = {};
  private broadcastHandlers = new Map<string, MessageHandler[]>();
  private presenceHandlers: PresenceHandler[] = [];
  private closed = false;

  constructor(private readonly code: string, private readonly clientId: string) {}

  on(type: "presence", filter: { event: "sync" }, handler: PresenceHandler): this;
  on(type: "broadcast", filter: { event: string }, handler: MessageHandler): this;
  on(type: "presence" | "broadcast", filter: { event: string }, handler: PresenceHandler | MessageHandler): this {
    if (type === "presence" && filter.event === "sync") {
      this.presenceHandlers.push(handler as PresenceHandler);
    } else if (type === "broadcast") {
      const handlers = this.broadcastHandlers.get(filter.event) ?? [];
      handlers.push(handler as MessageHandler);
      this.broadcastHandlers.set(filter.event, handlers);
    }
    return this;
  }

  subscribe(callback?: StatusHandler): this {
    const base = import.meta.env.VITE_ROOM_SERVER_URL as string | undefined;
    if (!base) {
      callback?.("CHANNEL_ERROR");
      return this;
    }
    let url: URL;
    try {
      url = new URL(base);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      url.pathname = url.pathname.replace(/\/$/, "") + "/room/" + encodeURIComponent(this.code);
      url.search = "?clientId=" + encodeURIComponent(this.clientId);
    } catch {
      callback?.("CHANNEL_ERROR");
      return this;
    }

    this.socket = new WebSocket(url);
    this.socket.addEventListener("message", (event) => {
      let message: RoomMessage;
      try { message = JSON.parse(String(event.data)) as RoomMessage; } catch { return; }
      if (message.type === "status") {
        callback?.(message.status);
      } else if (message.type === "presence") {
        this.presence = message.state;
        for (const handler of this.presenceHandlers) handler({ event: "sync" });
      } else if (message.type === "broadcast") {
        for (const handler of this.broadcastHandlers.get(message.event) ?? []) {
          handler({ payload: message.payload });
        }
      }
    });
    this.socket.addEventListener("error", () => callback?.("CHANNEL_ERROR"));
    this.socket.addEventListener("close", () => {
      if (!this.closed) callback?.("CLOSED");
    });
    return this;
  }

  async track(presence: Presence): Promise<"ok" | "error"> {
    return this.sendRaw({ type: "track", presence }) ? "ok" : "error";
  }

  async send(message: { type: "broadcast"; event: string; payload: unknown }): Promise<"ok" | "error"> {
    return this.sendRaw(message) ? "ok" : "error";
  }

  presenceState<T extends Presence>(): Record<string, T[]> {
    return this.presence as Record<string, T[]>;
  }

  private sendRaw(message: unknown): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return false;
    try {
      this.socket.send(JSON.stringify(message));
      return true;
    } catch {
      return false;
    }
  }

  close(): void {
    this.closed = true;
    this.socket?.close(1000, "Client left room");
    this.socket = null;
  }
}

export const roomServer = {
  channel(name: string) {
    const code = name.replace(/^az-room-/, "");
    const clientId = sessionStorage.getItem("az:client") ?? crypto.randomUUID();
    sessionStorage.setItem("az:client", clientId);
    return new RoomChannel(code, clientId);
  },
  async removeChannel(channel: RoomChannel) {
    channel.close();
  },
};
