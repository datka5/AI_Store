import { getCurrentUser } from "@/lib/auth";
import { chatBus, type ChatRealtimeEvent } from "@/lib/chat-bus";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const channel = `user:${user.id}`;
      const send = (payload: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        } catch {
          // stream closed
        }
      };

      const onEvent = (evt: ChatRealtimeEvent) => send(evt);
      chatBus.on(channel, onEvent);

      send({ type: "connected", userId: user.id });

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          // ignore
        }
      }, 20000);

      cleanup = () => {
        clearInterval(heartbeat);
        chatBus.off(channel, onEvent);
      };
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
