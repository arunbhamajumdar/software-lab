import http from "http";
import fs from "fs";
import path from "path";

const file = path.resolve("C:/Users/arunb/.gemini/antigravity/scratch/royal-software-architecture-lab/index.html");
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
  res.end(fs.readFileSync(file));
});
server.listen(4173, "127.0.0.1", () => console.log("Preview listening on http://127.0.0.1:4173"));
