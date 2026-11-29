import { EventEmitter } from "events";
import type { ChatMessageDTO } from "@/types/store";

export interface ChatRealtimeEvent {
  type: "message";
  recipientUserId: number;
  senderUserId: number;
  message: ChatMessageDTO;
}

const globalForBus = globalThis as unknown as {
  chatBus: EventEmitter | undefined;
};

export const chatBus = globalForBus.chatBus ?? new EventEmitter();
chatBus.setMaxListeners(200);

if (process.env.NODE_ENV !== "production") {
  globalForBus.chatBus = chatBus;
}

export function emitChatMessage(event: ChatRealtimeEvent) {
  chatBus.emit(`user:${event.recipientUserId}`, event);
  chatBus.emit(`user:${event.senderUserId}`, event);
}
