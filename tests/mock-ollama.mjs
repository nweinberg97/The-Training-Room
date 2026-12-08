// TEST HARNESS ONLY. A stand-in for Ollama on 127.0.0.1:11434 so UI flows can be
// exercised in CI or on machines without a model. Never used by the app itself.
// Also serves an MLX-style (mlx_lm.server, OpenAI format) API on 127.0.0.1:8080.
// Run: node tests/mock-ollama.mjs
import http from "node:http";

const replies = [
  [/Turn the member's raw/, { scope: "ok", title: "Telling the VP Sales", points: ["The team missed target this quarter", "I think pipeline quality is the real reason", "I need to tell the VP of Sales and expect pushback", "I keep softening the message in my head"], summary: "You need to tell your VP of Sales that the team missed target because of pipeline quality, and you expect pushback.", stakes: "This quarter's number and a leader you rely on.", stuck: "You've rehearsed it in your head but keep softening the message.", possibleBlindSpot: "Could softening it be protecting you more than him?", lenses: [{ id: "clarity", relevance: "The message is getting blurred.", question: "What is the one sentence he has to hear?" }], suggestedMoves: [{ description: "Book 30 minutes with him tomorrow morning.", rationale: "Timing matters before the forecast call." }] }],
  [/Corner Review/, { reflection: "", question: "What is the one sentence he has to hear?", purpose: "Name the real issue", lensId: "clarity", isComplete: false, conclusion: null, suggestedMove: null }],
  [/60 seconds on the stool/, { whatLanded: "\"The number matters\" was direct.", whatLeaked: "\"Maybe we could\" hedged it.", tryNext: "Say: \"I need the pipeline cleaned by Friday.\"" }],
  [/Turn a suggested move into a commitment/, { description: "Book 30 minutes with the VP Sales tomorrow", doneDefinition: "The meeting has happened", daysFromNow: 1 }],
  [/log summary/, { summary: "You checked in and named the move. The VP Sales conversation is booked.", wins: ["Booked the conversation"], themes: ["Softening hard messages"], nextFocus: "Have the conversation tomorrow morning." }],
  [/just worked through/, { summary: "You defined the win as a $10M company without losing your evenings.", insight: "Is the plan built around your time, or your team's?", move: "List three decisions only you can make, by Friday.", items: ["Board approves the plan", "Hire a VP of Engineering", "Launch self-serve"] }],
  [/Corner Card/, { proposals: [] }],
];

http.createServer((req, res) => {
  if (req.url === "/api/tags") {
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ models: [{ name: "mock:test", size: 1e9, details: { parameter_size: "mock", family: "mock" } }] }));
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const j = JSON.parse(body || "{}");
    const sys = j.messages?.[0]?.content ?? "";
    if (j.stream) {
      res.setHeader("Content-Type", "application/x-ndjson");
      const words = "Look, I hear you. But the forecast was built on deals your team brought in.".split(" ");
      let i = 0;
      const t = setInterval(() => {
        if (i >= words.length) { res.end(JSON.stringify({ done: true }) + "\n"); return clearInterval(t); }
        res.write(JSON.stringify({ message: { content: (i ? " " : "") + words[i++] } }) + "\n");
      }, 40);
      return;
    }
    const hit = replies.find(([re]) => re.test(sys));
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ message: { content: JSON.stringify(hit ? hit[1] : {}) } }));
  });
}).listen(11434, "127.0.0.1", () => console.log("mock ollama on 11434"));

http.createServer((req, res) => {
  if (req.url.startsWith("/v1/models")) {
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ object: "list", data: [{ id: "mlx-community/gemma-4-E4B-it-qat-4bit", object: "model" }] }));
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const j = JSON.parse(body || "{}");
    const sys = j.messages?.[0]?.content ?? "";
    if (j.stream) {
      res.setHeader("Content-Type", "text/event-stream");
      const words = "Look, I hear you. But the forecast was built on deals your team brought in.".split(" ");
      let i = 0;
      const t = setInterval(() => {
        if (i >= words.length) { res.end("data: [DONE]\n\n"); return clearInterval(t); }
        res.write("data: " + JSON.stringify({ choices: [{ delta: { content: (i ? " " : "") + words[i++] } }] }) + "\n\n");
      }, 40);
      return;
    }
    const hit = replies.find(([re]) => re.test(sys));
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ choices: [{ message: { role: "assistant", content: "<think>\n</think>\n" + JSON.stringify(hit ? hit[1] : {}) } }] }));
  });
}).listen(8080, "127.0.0.1", () => console.log("mock mlx on 8080"));
