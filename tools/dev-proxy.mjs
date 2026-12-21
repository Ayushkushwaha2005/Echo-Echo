/* ==========================================================================
   QUAD — LOCAL DEV REVERSE PROXY (for ngrok / single-port sharing)
   Routes /api/* -> http://127.0.0.1:8080/*
   Routes /*     -> http://127.0.0.1:3000/*
   ========================================================================== */
import http from 'node:http';

const PORT = Number(process.env.PROXY_PORT || 4000);
const WEB_PORT = Number(process.env.WEB_PORT || 3000);
const API_PORT = Number(process.env.API_PORT || 8080);

const server = http.createServer((req, res) => {
  const url = req.url || '/';
  const isApi = url === '/api' || url.startsWith('/api/');
  const targetPort = isApi ? API_PORT : WEB_PORT;
  const targetPath = isApi ? (url.slice(4) || '/') : url;

  const headers = { ...req.headers, host: `127.0.0.1:${targetPort}` };
  /* Preserve same-origin checks when accessed through a tunnel (ngrok, etc.) */
  if (isApi && headers.origin) {
    try {
      const originHost = new URL(headers.origin).host;
      if (originHost === req.headers.host) {
        headers.origin = `http://localhost:${WEB_PORT}`;
        if (headers.referer) {
          headers.referer = headers.referer.replace(new URL(headers.referer).origin, `http://localhost:${WEB_PORT}`);
        }
      }
    } catch {}
  }

  const proxyReq = http.request(
    { hostname: '127.0.0.1', port: targetPort, path: targetPath, method: req.method, headers },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on('error', (err) => {
    if (!res.headersSent) res.writeHead(502, { 'content-type': 'text/plain' });
    res.end(`Proxy error: ${err.message}`);
  });

  req.pipe(proxyReq, { end: true });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Quad dev proxy listening on http://0.0.0.0:${PORT} (/api -> :${API_PORT}, /* -> :${WEB_PORT})`);
});
