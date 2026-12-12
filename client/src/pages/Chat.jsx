import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Button from "../components/Button";
import ChatHeader from "../components/chat/ChatHeader";
import ChatWelcome from "../components/chat/ChatWelcome";
import ChatMessage from "../components/chat/ChatMessage";
import ChatComposer from "../components/chat/ChatComposer";
import ChatTypingIndicator from "../components/chat/ChatTypingIndicator";
import { sendChatMessage } from "../services/api";
import {
  addActivity,
  clearChatMessages,
  getChatMessages,
  getCurrentMaterial,
  saveChatMessages,
} from "../services/storage";

/** Shape: { id, role, text, followUps?, createdAt } */
function makeMessage({ role, text, followUps = [] }) {
  return {
    id: crypto.randomUUID(),
    role,
    text,
    ...(followUps.length > 0 ? { followUps } : {}),
    createdAt: new Date().toISOString(),
  };
}

export default function Chat() {
  const [material] = useState(getCurrentMaterial);
  const [messages, setMessages] = useState(getChatMessages);
  const [mode, setMode] = useState("simple");
  const [language, setLanguage] = useState("english");

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  // जिस सवाल का जवाब नहीं आया, उसे retry के लिए रखते हैं
  const [failedQuestion, setFailedQuestion] = useState(null);

  // async call के बाद latest messages पढ़ने के लिए (state stale हो जाती है)
  const messagesRef = useRef(messages);
  const bottomRef = useRef(null);
  // एक chat session = एक activity entry
  const sessionLoggedRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, sending]);

  function commit(nextMessages) {
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    saveChatMessages(nextMessages);
  }

  function logSessionStart(question) {
    if (sessionLoggedRef.current) return;
    sessionLoggedRef.current = true;
    addActivity({
      type: "chat",
      title: `Asked the study tutor: ${question.slice(0, 40)}`,
    });
  }

  /** सवाल भेजता है; जवाब आने पर tutor message जोड़ता है */
  async function requestAnswer({ id, text }) {
    setSending(true);
    setFailedQuestion(null);

    // history = इस सवाल से पहले के messages
    const history = messagesRef.current
      .filter((message) => message.id !== id)
      .map((message) => ({ role: message.role, text: message.text }));

    try {
      const data = await sendChatMessage({
        message: text,
        history,
        material: material?.text ?? null,
        mode,
        language,
      });

      const answer = typeof data?.answer === "string" ? data.answer.trim() : "";
      if (!answer) {
        throw new Error("The AI did not return an answer. Please try again.");
      }

      // बीच में chat clear हो गया हो तो पुराना जवाब न जोड़ें
      if (!messagesRef.current.some((message) => message.id === id)) return;

      commit([
        ...messagesRef.current,
        makeMessage({
          role: "assistant",
          text: answer,
          followUps: Array.isArray(data.followUps) ? data.followUps : [],
        }),
      ]);
    } catch (err) {
      toast.error(err.message);
      setFailedQuestion({ id, text });
    } finally {
      setSending(false);
    }
  }

  function ask(question) {
    const text = question.trim();
    if (!text || sending) return;

    const userMessage = makeMessage({ role: "user", text });
    commit([...messagesRef.current, userMessage]);
    setInput("");
    logSessionStart(text);
    requestAnswer({ id: userMessage.id, text });
  }

  function handleRetry() {
    if (!failedQuestion || sending) return;
    requestAnswer(failedQuestion);
  }

  function handleClear() {
    if (
      !window.confirm("Clear this chat? All messages will be deleted.")
    ) {
      return;
    }
    if (!clearChatMessages()) {
      toast.error("Could not clear the chat. Please try again.");
      return;
    }
    commit([]);
    setFailedQuestion(null);
    sessionLoggedRef.current = false; // अगला सवाल नई session शुरू करेगा
    toast.success("Chat cleared");
  }

  return (
    <div className="flex flex-col gap-4">
      <ChatHeader
        material={material}
        mode={mode}
        language={language}
        onModeChange={setMode}
        onLanguageChange={setLanguage}
        onClear={handleClear}
        canClear={messages.length > 0}
        disabled={sending}
      />

      <div className="space-y-4">
        {messages.length === 0 ? (
          <ChatWelcome onSelect={ask} disabled={sending} />
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              onFollowUp={ask}
              followUpsDisabled={sending}
            />
          ))
        )}

        {sending && <ChatTypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {failedQuestion && (
        <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:flex-row sm:items-center dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
          <span className="min-w-0 flex-1">
            That question was not answered. Your message is still here — try
            again.
          </span>
          <Button
            variant="secondary"
            onClick={handleRetry}
            disabled={sending}
            className="shrink-0 self-start sm:self-auto"
          >
            Try again
          </Button>
        </div>
      )}

      <div className="sticky bottom-0 bg-slate-50/95 py-2 backdrop-blur dark:bg-slate-950/95">
        <ChatComposer
          value={input}
          onChange={setInput}
          onSend={() => ask(input)}
          sending={sending}
        />
      </div>
    </div>
  );
}
