const CODE_RE = /^[A-HJ-NP-Z2-9]{4,8}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/room\/([A-HJ-NP-Z2-9]{4,8})$/);
    if (!match) return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }
    const code = match[1];
    if (!CODE_RE.test(code)) return new Response("Invalid room code", { status: 400 });
    const id = env.ROOMS.idFromName(code);
    return env.ROOMS.get(id).fetch(request);
  },
};

export class Room {
  constructor(state) {
    this.state = state;
    this.sessions = new Map();
  }

  async fetch(request) {
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }
    const url = new URL(request.url);
    const clientId = url.searchParams.get("clientId");
    if (!clientId || clientId.length > 80) {
      return new Response("Invalid client id", { status: 400 });
    }

    // The first client to create the room becomes its host. The assignment is
    // stored in the Durable Object so a reconnecting host keeps its role and
    // guests cannot promote themselves by changing client-side presence data.
    let hostClientId = await this.state.storage.get("hostClientId");
    if (!hostClientId) {
      hostClientId = clientId;
      await this.state.storage.put("hostClientId", hostClientId);
    }
    const role = clientId === hostClientId ? "host" : "guest";

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server);
    const session = { clientId, role, presence: null };
    server.serializeAttachment(session);
    this.sessions.set(server, session);

    server.send(JSON.stringify({ type: "status", status: "SUBSCRIBED" }));
    server.send(JSON.stringify({ type: "presence", event: "sync", state: this.presenceState() }));
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(socket, raw) {
    let message;
    try {
      message = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
    } catch {
      return;
    }
    const session = this.getSession(socket);
    if (!session || !message || typeof message.type !== "string") return;

    if (message.type === "track") {
      const presence = message.presence;
      if (!presence || typeof presence !== "object" ||
          typeof presence.name !== "string" || presence.name.length > 24) return;
      session.presence = {
        name: presence.name,
        role: session.role,
        at: Number.isFinite(presence.at) ? presence.at : Date.now(),
      };
      socket.serializeAttachment(session);
      this.broadcastPresence();
      return;
    }

    if (message.type === "broadcast") {
      const event = message.event;
      if (typeof event !== "string" || !/^[a-z][a-z0-9_-]{0,31}$/.test(event)) return;
      // The room is intentionally ephemeral and has no user accounts or message history.
      // Keep individual payloads bounded to prevent accidental oversized broadcasts.
      if (!session.presence) return;
      if ((event === "state" || event === "roster") && session.presence.role !== "host") return;
      if ((event === "action" || event === "hello") && session.presence.role !== "guest") return;
      if (!["state", "roster", "action", "hello"].includes(event)) return;
      const payload = message.payload ?? null;
      let encoded;
      try { encoded = JSON.stringify(payload); } catch { return; }
      if (encoded.length > 64_000) return;
      this.broadcast({ type: "broadcast", event, payload }, socket);
    }
  }

  webSocketClose(socket) {
    this.removeSession(socket);
  }

  webSocketError(socket) {
    this.removeSession(socket);
  }

  getSession(socket) {
    const inMemory = this.sessions.get(socket);
    if (inMemory) return inMemory;
    const attachment = socket.deserializeAttachment();
    if (!attachment || typeof attachment.clientId !== "string") return null;
    this.sessions.set(socket, attachment);
    return attachment;
  }

  removeSession(socket) {
    this.sessions.delete(socket);
    try { socket.close(1000, "Disconnected"); } catch {}
    this.broadcastPresence();
  }

  presenceState() {
    const result = {};
    for (const socket of this.state.getWebSockets()) {
      const session = this.getSession(socket);
      if (session?.presence) {
        (result[session.clientId] ??= []).push(session.presence);
      }
    }
    return result;
  }

  broadcastPresence() {
    this.broadcast({ type: "presence", event: "sync", state: this.presenceState() });
  }

  broadcast(message, except = null) {
    const data = JSON.stringify(message);
    for (const socket of this.state.getWebSockets()) {
      if (socket === except) continue;
      try { socket.send(data); } catch { this.removeSession(socket); }
    }
  }
}
