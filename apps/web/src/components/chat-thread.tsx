import Link from "next/link";
import { sendUserMessage } from "@/actions/chat";

export function ChatThread({
  messages,
}: {
  messages: Array<{ id: string; role: string; content: string; actions: Array<{ label: string; href: string }> }>;
}) {
  return (
    <section className="warm-card rounded-3xl p-5">
      <h2 className="text-2xl font-bold">Your agent</h2>
      <div className="mt-4 space-y-3">
        {messages.length === 0 ? (
          <div className="rounded-2xl bg-white/65 p-4">
            Welcome. Tell me what you are working on, or upload a manuscript and I will guide the next step.
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`rounded-2xl p-4 ${message.role === "user" ? "ml-8 bg-stone-900 text-white" : "mr-8 bg-white/70"}`}
            >
              <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
              {message.actions.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {message.actions.map((action) => (
                    <Link key={action.href} href={action.href} className="secondary-cta bg-[#F7F1E8] py-2 text-xs">
                      {action.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
      <form action={sendUserMessage} className="mt-5 flex gap-2">
        <input
          name="content"
          className="min-w-0 flex-1 rounded-full border border-stone-900/15 bg-white/80 px-4 py-3"
          placeholder="Ask what to do next..."
        />
        <button className="primary-cta" type="submit">
          Send
        </button>
      </form>
    </section>
  );
}
