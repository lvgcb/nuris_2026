import { getChoreographyStatus, server } from "./server.mjs";

const host = process.env.HOST || "127.0.0.1";
const port = Number.parseInt(process.env.PORT || "4173", 10);

server.listen(port, host, () => {
  const address = server.address();
  const listeningPort =
    address && typeof address === "object" ? address.port : port;
  const choreography = getChoreographyStatus();
  console.log(`World View Model: http://${host}:${listeningPort}`);
  console.log(
    choreography.geminiEnabled
      ? `Gemini choreography: ${choreography.model}`
      : "Gemini choreography: deterministic fallback (set GEMINI_API_KEY to enable)",
  );
});
