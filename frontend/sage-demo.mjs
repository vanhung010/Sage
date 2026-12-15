// Đặt file này trong frontend/, cùng cấp với package.json. Chạy: node sage-demo.mjs
// Chỉ dùng cho bản thử nghiệm với dữ liệu demo. Không thêm script này vào bundle React.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build, preview } from "vite";

const root = dirname(fileURLToPath(import.meta.url));
const backend = "http://127.0.0.1:8080";
const outDir = await mkdtemp(join(tmpdir(), "sage-demo-"));
let host = "", ready = false, server, tunnel, stopping = false;

async function stop(code) {
  if (stopping) return;
  stopping = true;
  ready = false;
  if (tunnel && tunnel.exitCode === null) tunnel.kill();
  const timer = setTimeout(() => process.exit(code), 4000);
  timer.unref();
  try {
    await server?.close();
    await rm(outDir, { recursive: true, force: true });
  } finally { process.exit(code); }
}

process.once("SIGINT", () => void stop(0));
process.once("SIGTERM", () => void stop(0));

// Vite xử lý upgrade WebSocket riêng. Kiểm tra ở cả HTTP và WebSocket.
function accepted(req) {
  if (!ready || !host || req.headers.host !== host) return false;
  const origin = req.headers.origin;
  if (origin !== undefined && origin !== "https://" + host) return false;
  if (req.headers.upgrade && !origin) return false;
  return true;
}

function toSpring(req) {
  if (!accepted(req)) return false;
  // Chỉ chuyển Origin sau khi đã đối chiếu chính xác với URL của phiên demo.
  // Dùng đúng origin local có trong SecurityConfig và app.websocket.allowed-origins.
  if (req.headers.origin) req.headers.origin = "http://127.0.0.1:8000";
  for (const h of ["forwarded", "x-forwarded-host", "x-forwarded-proto", "x-forwarded-port"]) {
    delete req.headers[h];
  }
}

function getTunnelURL(port) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Không nhận được URL sau 60 giây. Kiểm tra kết nối và cấu hình cloudflared.")), 60000);
    const finish = (err, url) => {
      clearTimeout(timer);
      if (err) reject(err); else resolve(url);
    };
    tunnel = spawn("cloudflared", ["tunnel", "--url", "http://127.0.0.1:" + port], {
      stdio: ["ignore", "pipe", "pipe"], windowsHide: true,
    });
    tunnel.once("error", e => finish(e.code === "ENOENT"
      ? new Error("Không tìm thấy cloudflared. Cài cloudflared, mở lại terminal và thử cloudflared --version.")
      : e));
    tunnel.once("exit", () => {
      if (stopping) return;
      console.error("Cloudflare Tunnel đã dừng.");
      void stop(1);
    });
    for (const stream of [tunnel.stdout, tunnel.stderr]) {
      createInterface({ input: stream }).on("line", line => {
        const match = line.match(/https:\/\/([a-z0-9-]+\.trycloudflare\.com)\b/i);
        if (match && !["api.trycloudflare.com", "www.trycloudflare.com"].includes(match[1].toLowerCase())) finish(null, match[1].toLowerCase());
        else if (/\b(ERR|error|failed)\b/i.test(line)) console.error(line);
      });
    }
  });
}

try {
  const probe = await fetch(backend + "/api/opening-hours", {
    signal: AbortSignal.timeout(8000), redirect: "manual",
  }).catch(() => { throw new Error("Không kết nối được Spring Boot tại " + backend + ". Hãy chạy backend trước."); });
  if (!probe.ok || !probe.headers.get("content-type")?.includes("json")) {
    throw new Error("Kiểm tra " + backend + "/api/opening-hours. Cần JSON thành công, hiện nhận HTTP " + probe.status);
  }
  await probe.body?.cancel();

  server = await preview({
    root, configFile: false, mode: "tunnel", build: { outDir },
    preview: {
      host: "127.0.0.1", port: 0, strictPort: true, open: false, cors: false,
      // Danh sách sơ bộ của Vite. Middleware bên dưới chỉ chấp nhận đúng một hostname.
      allowedHosts: [".trycloudflare.com"],
      proxy: {
        "^/api/": { target: backend, changeOrigin: true, bypass: toSpring },
        "^/ws(?:[?]|$)": { target: backend, changeOrigin: true, ws: true, bypass: toSpring },
      },
    },
    plugins: [{
      name: "sage-demo-host",
      configurePreviewServer(previewServer) {
        previewServer.middlewares.use((req, res, next) => {
          if (!accepted(req)) {
            res.statusCode = ready ? 403 : 503;
            res.end(ready ? "Forbidden" : "Sage is starting");
            return;
          }
          next();
        });
      },
    }],
  });
  const { port } = server.httpServer.address();
  console.log("Đang tạo Quick Tunnel và build Sage…");
  host = await getTunnelURL(port);
  const origin = "https://" + host;
  await build({
    root, mode: "tunnel", logLevel: "warn",
    build: { outDir, emptyOutDir: false, sourcemap: false },
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(origin),
      "import.meta.env.VITE_WS_URL": JSON.stringify("wss://" + host + "/ws"),
    },
  });
  ready = true;
  console.log("\nSAGE DEMO: " + origin);
  console.log("Link công khai. Chỉ dùng tài khoản và dữ liệu thử. Nhấn Ctrl+C để đóng.\n");
} catch (e) {
  console.error(e.message);
  await stop(1);
}
