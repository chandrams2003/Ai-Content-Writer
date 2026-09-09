import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function RajasthanLogo() {
  return (
    <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 shadow-lg shadow-orange-200">
      <div className="absolute top-1.5 h-4 w-4 rounded-full bg-white/90" />

      <div className="absolute bottom-0 h-5 w-8 rounded-t-xl border-2 border-white/90 border-b-0">
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/90" />
      </div>

      <div className="absolute bottom-0 left-1 h-2 w-2 rounded-t-full bg-white/80" />
      <div className="absolute bottom-0 right-1 h-2 w-2 rounded-t-full bg-white/80" />
    </div>
  );
}

const suggestions = [
  {
    title: "Explore Jaipur",
    prompt: "Top 15 places to visit in Jaipur",
  },
  {
    title: "Discover Udaipur",
    prompt: "Best places to visit in Udaipur",
  },
  {
    title: "Plan a journey",
    prompt: "Create a 2-day Jaipur itinerary",
  },
  {
    title: "Taste Rajasthan",
    prompt: "What Rajasthani food should I try?",
  },
];

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  const hasStartedChat = messages.length > 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (text = input) => {
    const message = text.trim();

    if (!message || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: message,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I couldn't connect right now. Please make sure the backend is running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSuggestion = (prompt) => {
    setInput(prompt);

    setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  };

  const newTrip = () => {
    setMessages([]);
    setInput("");

    setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  };

  return (
    <div className="h-screen overflow-hidden bg-[#f8f7f2] text-slate-900">

      {/* NAVBAR */}
      <header className="fixed left-0 right-0 top-0 z-50 h-[76px] border-b border-slate-200/70 bg-[#f8f7f2]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 sm:px-8">

          <div className="flex items-center gap-3">
            <RajasthanLogo />

            <div>
              <h1 className="font-serif text-xl font-bold tracking-tight text-slate-900">
                Rajasthan AI
              </h1>

              <p className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500 sm:block">
                Your Rajasthan companion
              </p>
            </div>
          </div>

          <button
            onClick={newTrip}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            + New Trip
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="h-screen pt-[76px]">

        {!hasStartedChat ? (

          /* =========================
             WELCOME SCREEN
          ========================== */
          <div className="flex h-full flex-col overflow-y-auto">

            <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-10 text-center">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Rajasthan Travel AI
              </div>

              <h2 className="max-w-3xl font-serif text-5xl font-semibold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl">
                Rajasthan,
                <span className="block text-orange-500">
                  reimagined.
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-500 sm:text-lg">
                Discover royal cities, hidden places, local food and unforgettable
                experiences across Rajasthan.
              </p>

              {/* SUGGESTIONS */}
              <div className="mt-9 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions.map((item) => (
                  <button
                    key={item.title}
                    onClick={() => handleSuggestion(item.prompt)}
                    className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg"
                  >
                    <p className="text-sm font-bold text-slate-800">
                      {item.title}
                    </p>

                    <p className="mt-1 text-sm text-slate-500 group-hover:text-slate-600">
                      {item.prompt}
                    </p>
                  </button>
                ))}
              </div>

              {/* STARTING CHAT BOX */}
              <div className="mt-7 w-full max-w-3xl">

                <div className="rounded-3xl border border-slate-200 bg-white p-2 shadow-[0_12px_40px_rgba(15,23,42,0.08)]">

                  <div className="flex items-end gap-2">

                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={1}
                      placeholder="Ask anything about Rajasthan..."
                      className="max-h-32 min-h-[52px] flex-1 resize-none bg-transparent px-4 py-4 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    />

                    <button
                      onClick={() => sendMessage()}
                      disabled={!input.trim() || loading}
                      className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↑
                    </button>

                  </div>

                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Press Enter to send · Shift + Enter for a new line
                </p>

              </div>
            </section>

            <footer className="pb-5 text-center text-xs text-slate-400">
              Crafted by Abhishek
            </footer>
          </div>

        ) : (

          /* =========================
             CHAT SCREEN
          ========================== */
          <div className="flex h-full flex-col">

            {/* CHAT HEADER */}
            <div className="shrink-0 border-b border-slate-200/70 bg-[#f8f7f2]/90 px-5 py-4 backdrop-blur-xl sm:px-8">
              <div className="mx-auto flex max-w-4xl items-center justify-between">

                <div>
                  <p className="font-serif text-lg font-bold text-slate-900">
                    Rajasthan AI
                  </p>

                  <p className="text-xs text-slate-500">
                    Rajasthan tourism assistant
                  </p>
                </div>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-bold tracking-widest text-orange-600">
                  RAJASTHAN
                </span>

              </div>
            </div>

            {/* MESSAGES — ONLY THIS AREA SCROLLS */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">

              <div className="mx-auto max-w-4xl space-y-6">

                {messages.map((message, index) => (

                  <div
                    key={index}
                    className={`flex ${
                      message.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >

                    {message.role === "user" ? (

                      <div className="max-w-[85%] rounded-3xl rounded-br-md bg-slate-900 px-5 py-3.5 text-sm leading-6 text-white shadow-sm">
                        {message.content}
                      </div>

                    ) : (

                      <div className="max-w-[90%] rounded-3xl rounded-bl-md border border-slate-200 bg-white px-5 py-4 text-sm leading-7 text-slate-700 shadow-sm">

                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            h1: ({ children }) => (
                              <h1 className="mb-3 mt-1 text-xl font-bold text-slate-900">
                                {children}
                              </h1>
                            ),

                            h2: ({ children }) => (
                              <h2 className="mb-2 mt-4 text-lg font-bold text-slate-900">
                                {children}
                              </h2>
                            ),

                            h3: ({ children }) => (
                              <h3 className="mb-2 mt-4 font-bold text-slate-900">
                                {children}
                              </h3>
                            ),

                            p: ({ children }) => (
                              <p className="mb-3 last:mb-0">
                                {children}
                              </p>
                            ),

                            ul: ({ children }) => (
                              <ul className="mb-3 list-disc space-y-1 pl-5">
                                {children}
                              </ul>
                            ),

                            ol: ({ children }) => (
                              <ol className="mb-3 list-decimal space-y-1 pl-5">
                                {children}
                              </ol>
                            ),

                            strong: ({ children }) => (
                              <strong className="font-bold text-slate-900">
                                {children}
                              </strong>
                            ),

                            table: ({ children }) => (
                              <div className="my-4 overflow-x-auto">
                                <table className="min-w-full border-collapse text-sm">
                                  {children}
                                </table>
                              </div>
                            ),

                            th: ({ children }) => (
                              <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-bold text-slate-800">
                                {children}
                              </th>
                            ),

                            td: ({ children }) => (
                              <td className="border border-slate-200 px-3 py-2">
                                {children}
                              </td>
                            ),
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>

                      </div>
                    )}

                  </div>

                ))}

                {loading && (

                  <div className="flex justify-start">
                    <div className="rounded-3xl rounded-bl-md border border-slate-200 bg-white px-5 py-4 text-sm text-slate-500 shadow-sm">
                      <span className="animate-pulse">
                        Thinking...
                      </span>
                    </div>
                  </div>

                )}

                <div ref={messagesEndRef} />

              </div>
            </div>

            {/* CHAT INPUT */}
            <div className="shrink-0 border-t border-slate-200/70 bg-[#f8f7f2]/95 px-5 py-4 backdrop-blur-xl sm:px-8">

              <div className="mx-auto max-w-4xl">

                <div className="rounded-3xl border border-slate-200 bg-white p-2 shadow-lg">

                  <div className="flex items-end gap-2">

                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      rows={1}
                      placeholder="Ask anything about Rajasthan..."
                      className="max-h-32 min-h-[52px] flex-1 resize-none bg-transparent px-4 py-4 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    />

                    <button
                      onClick={() => sendMessage()}
                      disabled={!input.trim() || loading}
                      className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      ↑
                    </button>

                  </div>

                </div>

                <p className="mt-2 text-center text-[11px] text-slate-400">
                  Rajasthan AI can make mistakes. Check important travel information.
                </p>

              </div>

            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;