import type { IncomingMessage, ServerResponse } from "node:http";
import { handleCodingRequest } from "../server/coding";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const response = await handleCodingRequest(new Request(`http://localhost${req.url || "/api/coding"}`, { method: req.method }));
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(await response.text());
}
