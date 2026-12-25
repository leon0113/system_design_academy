/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const httpsCode = `import fs from 'node:fs';
import https from 'node:https';

// A local HTTPS server with a self-signed certificate made by openssl (see the command above).
const key = fs.readFileSync('key.pem');
const cert = fs.readFileSync('cert.pem');
const server = https.createServer({ key, cert }, (req, res) => {
  res.end(JSON.stringify({ ok: true, path: req.url }));
});

function call(label: string, options: https.RequestOptions) {
  return new Promise<void>((resolve) => {
    const req = https.request({ port: 3611, path: '/api/products', agent: false, ...options }, (res) => {
      const socket = res.socket as import('node:tls').TLSSocket;
      console.log(\`\${label}: \${res.statusCode}, \${socket.getProtocol()}, \${socket.getCipher().name}\`);
      res.resume();
      res.on('end', resolve);
    });
    req.on('error', (err: NodeJS.ErrnoException) => {
      console.log(\`\${label}: refused by the client -> \${err.code}\`);
      resolve();
    });
    req.end();
  });
}

server.listen(3611, async () => {
  // 1. Default trust store: nobody vouched for this certificate.
  await call('1. default trust     ', { host: '127.0.0.1', servername: 'shop.local' });
  // 2. Trust exactly this certificate (like a company's own CA), right name.
  await call('2. trusted, right name', { host: '127.0.0.1', servername: 'shop.local', ca: cert });
  // 3. Trusted certificate, but we asked for a different name.
  await call('3. trusted, wrong name', { host: '127.0.0.1', servername: 'pay.local', ca: cert });
  server.close();
});`;

export const httpsInput = `$ openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes \\
    -keyout key.pem -out cert.pem -days 30 -subj "/CN=shop.local" \\
    -addext "subjectAltName=DNS:shop.local,DNS:localhost,IP:127.0.0.1"
$ npx tsx https.ts`;

export const httpsOutput = `1. default trust     : refused by the client -> DEPTH_ZERO_SELF_SIGNED_CERT
2. trusted, right name: 200, TLSv1.3, TLS_AES_256_GCM_SHA384
3. trusted, wrong name: refused by the client -> ERR_TLS_CERT_ALTNAME_INVALID`;

export const httpsPython = {
  code: `import ssl
import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request

# A local HTTPS server with a self-signed certificate made by openssl (see the command above).
app = FastAPI()


@app.get("/api/products")
def products(request: Request):
    return {"ok": True, "path": request.url.path}


config = uvicorn.Config(app, port=3621, log_level="critical", ssl_keyfile="key.pem", ssl_certfile="cert.pem")
server = uvicorn.Server(config)
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)


def call(label: str, name: str, verify) -> None:
    try:
        with httpx.Client(verify=verify) as client:
            # connect to 127.0.0.1, but ask for (and check) the given name, like Node's servername
            res = client.get("https://127.0.0.1:3621/api/products", extensions={"sni_hostname": name})
            stream = res.extensions["network_stream"]
            ssl_obj = stream.get_extra_info("ssl_object")
            print(f"{label}: {res.status_code}, {ssl_obj.version()}, {ssl_obj.cipher()[0]}")
    except httpx.ConnectError as err:
        reason = str(err).split("] ")[-1].split(" (_ssl")[0]
        print(f"{label}: refused by the client -> {reason}")


trust_ours = ssl.create_default_context(cafile="cert.pem")

# 1. Default trust store: nobody vouched for this certificate.
call("1. default trust     ", "shop.local", True)
# 2. Trust exactly this certificate (like a company's own CA), right name.
call("2. trusted, right name", "shop.local", trust_ours)
# 3. Trusted certificate, but we asked for a different name.
call("3. trusted, wrong name", "pay.local", trust_ours)
server.should_exit = True`,
  input: `$ python https.py     # uses the same key.pem and cert.pem`,
  output: `1. default trust     : refused by the client -> certificate verify failed: self-signed certificate
2. trusted, right name: 200, TLSv1.3, TLS_AES_256_GCM_SHA384
3. trusted, wrong name: refused by the client -> certificate verify failed: Hostname mismatch, certificate is not valid for 'pay.local'.`,
  note: `httpx-এ extensions={"sni_hostname": ...} দিয়ে Node-এর servername-এর মতো কাজ হয়: connect হয় 127.0.0.1-এ, কিন্তু certificate যাচাই হয় দেওয়া নামের সাথে।`,
};

export const certcheckCode = `import tls from 'node:tls';

// Open a TLS connection, look at the certificate the server shows, and warn if it expires soon.
function inspect(host: string) {
  return new Promise<void>((resolve) => {
    const started = performance.now();
    const socket = tls.connect({ host, port: 443, servername: host, ALPNProtocols: ['h2', 'http/1.1'] }, () => {
      const ms = Math.round(performance.now() - started);
      const cert = socket.getPeerCertificate(true);
      const daysLeft = Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / 86_400_000);
      const chain: string[] = [];
      for (let c = cert; c && !chain.includes(c.subject.CN); c = c.issuerCertificate) chain.push(c.subject.CN ?? c.subject.O);
      console.log(host);
      const names = cert.subjectaltname.split(', ');
      const more = names.length > 3 ? \` (+\${names.length - 3} more)\` : '';
      console.log(\`  names:      \${names.slice(0, 3).join(', ')}\${more}\`);
      console.log(\`  chain:      \${chain.join(' <- ')}\`);
      console.log(\`  expires in: \${daysLeft} days\${daysLeft < 21 ? '  (renew now!)' : ''}\`);
      console.log(\`  \${socket.getProtocol()}, ALPN \${socket.alpnProtocol}, connect + handshake \${ms} ms\`);
      socket.removeAllListeners('error');
      socket.on('error', () => {}); // ignore resets after we are done
      socket.end();
      resolve();
    });
    socket.on('error', (err) => { console.log(host, 'failed:', err.message); resolve(); });
  });
}

await inspect('example.com');
await inspect('www.wikipedia.org');`;

export const certcheckInput = `$ npx tsx certcheck.ts     # real servers: days and times will differ`;

export const certcheckOutput = `example.com
  names:      DNS:example.com, DNS:*.example.com
  chain:      example.com <- Cloudflare TLS Issuing ECC CA 3 <- SSL.com TLS Transit ECC CA R2 <- SSL.com TLS ECC Root CA 2022
  expires in: 60 days
  TLSv1.3, ALPN h2, connect + handshake 37 ms
www.wikipedia.org
  names:      DNS:*.m.mediawiki.org, DNS:*.m.wikibooks.org, DNS:*.m.wikidata.org (+38 more)
  chain:      *.wikipedia.org <- YE1 <- Root YE <- ISRG Root X2 <- ISRG Root X1
  expires in: 68 days
  TLSv1.3, ALPN h2, connect + handshake 150 ms`;

export const certcheckPython = {
  code: `import socket
import ssl
import time
from datetime import datetime, timezone

# Open a TLS connection, look at the certificate the server shows, and warn if it expires soon.
context = ssl.create_default_context()
context.set_alpn_protocols(["h2", "http/1.1"])


def inspect(host: str) -> None:
    started = time.perf_counter()
    with socket.create_connection((host, 443), timeout=5) as raw:
        with context.wrap_socket(raw, server_hostname=host) as tls:
            ms = round((time.perf_counter() - started) * 1000)
            cert = tls.getpeercert()
            all_names = [f"{kind}:{value}" for kind, value in cert["subjectAltName"]]
            more = f" (+{len(all_names) - 3} more)" if len(all_names) > 3 else ""
            names = ", ".join(all_names[:3]) + more
            issuer = dict(item[0] for item in cert["issuer"])
            expires = datetime.fromtimestamp(ssl.cert_time_to_seconds(cert["notAfter"]), timezone.utc)
            days_left = (expires - datetime.now(timezone.utc)).days
            print(host)
            print(f"  names:      {names}")
            print(f"  issued by:  {issuer.get('commonName')} ({issuer.get('organizationName')})")
            print(f"  expires in: {days_left} days{'  (renew now!)' if days_left < 21 else ''}")
            print(f"  {tls.version()}, ALPN {tls.selected_alpn_protocol()}, connect + handshake {ms} ms")


inspect("example.com")
inspect("www.wikipedia.org")`,
  input: `$ python certcheck.py`,
  output: `example.com
  names:      DNS:example.com, DNS:*.example.com
  issued by:  Cloudflare TLS Issuing ECC CA 3 (SSL Corporation)
  expires in: 60 days
  TLSv1.3, ALPN h2, connect + handshake 43 ms
www.wikipedia.org
  names:      DNS:*.m.mediawiki.org, DNS:*.m.wikibooks.org, DNS:*.m.wikidata.org (+38 more)
  issued by:  YE1 (Let's Encrypt)
  expires in: 68 days
  TLSv1.3, ALPN h2, connect + handshake 130 ms`,
  note: `Python-এর ssl module-এর সাধারণ API পুরো chain দেয় না, তাই এখানে শুধু কে issue করেছে তা দেখানো হয়েছে।`,
};

export const proxyCode = `import http from 'node:http';
import express from 'express';

// Nginx or a load balancer ends TLS and talks plain HTTP to the app, adding X-Forwarded-* headers.
function makeApp(trustProxy: boolean) {
  const app = express();
  if (trustProxy) app.set('trust proxy', 'loopback'); // believe X-Forwarded-* only from our own proxy
  app.use((req, res, next) => {
    if (!req.secure) return res.redirect(301, \`https://\${req.hostname}\${req.originalUrl}\`);
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains'); // HSTS: 1 year
    next();
  });
  app.get('/api/me', (req, res) => res.json({ protocol: req.protocol, clientIp: req.ip }));
  return app;
}

async function demo(label: string, trustProxy: boolean, port: number) {
  const server = makeApp(trustProxy).listen(port);
  await new Promise((r) => server.once('listening', r));
  // What the proxy sends after it decrypted a customer's HTTPS request:
  const headers = { Host: 'shop.example.com', 'X-Forwarded-Proto': 'https', 'X-Forwarded-For': '198.51.100.23' };
  const res = await new Promise<http.IncomingMessage>((resolve) => http.get({ port, path: '/api/me', headers }, resolve));
  let body = '';
  for await (const chunk of res) body += chunk;
  const hsts = res.headers['strict-transport-security'];
  console.log(\`\${label}: \${res.statusCode} \${res.headers.location ?? body}\${hsts ? \`\\n  HSTS: \${hsts}\` : ''}\`);
  server.close();
  server.closeAllConnections();
}

await demo('trust proxy off', false, 3612);
await demo('trust proxy on ', true, 3613);`;

export const proxyInput = `$ npx tsx proxy.ts`;

export const proxyOutput = `trust proxy off: 301 https://shop.example.com/api/me
trust proxy on : 200 {"protocol":"https","clientIp":"198.51.100.23"}
  HSTS: max-age=31536000; includeSubDomains`;

export const proxyPython = {
  code: `import threading
import time

import httpx
import uvicorn
from fastapi import FastAPI, Request
from fastapi.responses import RedirectResponse
from uvicorn.middleware.proxy_headers import ProxyHeadersMiddleware


# Nginx or a load balancer ends TLS and talks plain HTTP to the app, adding X-Forwarded-* headers.
def make_app(trust_proxy: bool):
    app = FastAPI()

    @app.middleware("http")
    async def https_only(request: Request, call_next):
        if request.url.scheme != "https":
            return RedirectResponse(str(request.url.replace(scheme="https")), status_code=301)
        response = await call_next(request)
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"  # HSTS: 1 year
        return response

    @app.get("/api/me")
    def me(request: Request):
        return {"protocol": request.url.scheme, "clientIp": request.client.host}

    if trust_proxy:  # believe X-Forwarded-* only from our own proxy
        return ProxyHeadersMiddleware(app, trusted_hosts="127.0.0.1")
    return app


def demo(label: str, trust_proxy: bool, port: int) -> None:
    server = uvicorn.Server(uvicorn.Config(make_app(trust_proxy), port=port, log_level="critical", proxy_headers=False))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.05)
    # What the proxy sends after it decrypted a customer's HTTPS request:
    res = httpx.get(
        f"http://127.0.0.1:{port}/api/me",
        headers={"Host": "shop.example.com", "X-Forwarded-Proto": "https", "X-Forwarded-For": "198.51.100.23"},
    )
    hsts = res.headers.get("strict-transport-security")
    print(f"{label}: {res.status_code} {res.headers.get('location') or res.text}" + (f"\\n  HSTS: {hsts}" if hsts else ""))
    server.should_exit = True
    time.sleep(0.3)


demo("trust proxy off", False, 3622)
demo("trust proxy on ", True, 3623)`,
  input: `$ python proxy.py`,
  output: `trust proxy off: 301 https://shop.example.com/api/me
trust proxy on : 200 {"protocol":"https","clientIp":"198.51.100.23"}
  HSTS: max-age=31536000; includeSubDomains`,
  note: `Uvicorn চালানোর সময় --proxy-headers আর --forwarded-allow-ips দিলেও একই কাজ হয়; এখানে middleware সরাসরি লাগানো হয়েছে যাতে চালু আর বন্ধ দুটো অবস্থা পাশাপাশি দেখা যায়।`,
};
