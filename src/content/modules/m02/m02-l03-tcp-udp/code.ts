/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const streamCode = `import net from 'node:net';

// TCP delivers a stream of bytes, not separate messages. Three writes may arrive as one chunk.
const server = net.createServer((socket) => {
  let buffer = '';
  socket.on('data', (chunk) => {
    console.log(\`server: data event with \${chunk.length} bytes: \${JSON.stringify(chunk.toString())}\`);
    buffer += chunk.toString();
    // Framing: one message per line. Cut complete lines out, keep the unfinished rest.
    let newline;
    while ((newline = buffer.indexOf('\\n')) >= 0) {
      const message = buffer.slice(0, newline);
      buffer = buffer.slice(newline + 1);
      console.log(\`server: message -> \${message}\`);
    }
  });
  socket.on('end', () => server.close());
});

server.listen(3311, () => {
  const client = net.connect(3311, '127.0.0.1', () => {
    client.write('{"order":1}\\n');
    client.write('{"order":2}\\n');
    client.write('{"order":3}\\n');
    client.end();
  });
});`;

export const streamInput = `$ npx tsx stream.ts`;

export const streamOutput = `server: data event with 36 bytes: "{\\"order\\":1}\\n{\\"order\\":2}\\n{\\"order\\":3}\\n"
server: message -> {"order":1}
server: message -> {"order":2}
server: message -> {"order":3}`;

export const streamPython = {
  code: `import socket
import threading

# TCP delivers a stream of bytes, not separate messages. Three sends may arrive as one chunk.
server = socket.create_server(("127.0.0.1", 3321))


def handle() -> None:
    conn, _ = server.accept()
    buffer = b""
    with conn:
        while chunk := conn.recv(4096):
            print(f"server: recv got {len(chunk)} bytes: {chunk.decode()!r}")
            buffer += chunk
            # Framing: one message per line. Cut complete lines out, keep the unfinished rest.
            while b"\\n" in buffer:
                message, buffer = buffer.split(b"\\n", 1)
                print(f"server: message -> {message.decode()}")


worker = threading.Thread(target=handle)
worker.start()

with socket.create_connection(("127.0.0.1", 3321)) as client:
    client.sendall(b'{"order":1}\\n')
    client.sendall(b'{"order":2}\\n')
    client.sendall(b'{"order":3}\\n')
worker.join()
server.close()`,
  input: `$ python stream.py`,
  output: `server: recv got 24 bytes: '{"order":1}\\n{"order":2}\\n'
server: message -> {"order":1}
server: message -> {"order":2}
server: recv got 12 bytes: '{"order":3}\\n'
server: message -> {"order":3}`,
  note: `এখানে Python-এ তিনটা message দুই টুকরায় এসেছে (24 + 12 byte), Node-এ এক টুকরায়। কতগুলো টুকরা আসবে, সেটা OS আর সময়ের ওপর নির্ভর করে; তুমি চালালে অন্যরকম আসতে পারে। Framing code সব অবস্থায় একই ফল দেয়, সেটাই আসল কথা।`,
};

export const udpCode = `import dgram from 'node:dgram';

// UDP: no connection, every send is one separate datagram, and nobody confirms delivery.
const server = dgram.createSocket('udp4');
let received = 0;
server.on('message', (msg, from) => {
  received++;
  console.log(\`server: datagram from port \${from.port}: \${msg.toString()}\`);
});
server.bind(3312, '127.0.0.1');

const client = dgram.createSocket('udp4');
for (let i = 1; i <= 3; i++) {
  await new Promise<void>((done) => client.send(\`location \${i}\`, 3312, '127.0.0.1', () => done()));
}
// Port 3399 has no listener. The send still "succeeds": UDP has no handshake to fail.
await new Promise<void>((done) =>
  client.send('hello?', 3399, '127.0.0.1', (err) => {
    console.log('client: send to port 3399 (nobody there) ->', err ? err.message : 'no error');
    done();
  }),
);
setTimeout(() => {
  console.log(\`server: \${received} datagrams, each kept as its own message\`);
  client.close();
  server.close();
}, 200);`;

export const udpInput = `$ npx tsx udp.ts     # port numbers will differ`;

export const udpOutput = `client: send to port 3399 (nobody there) -> no error
server: datagram from port 58859: location 1
server: datagram from port 58859: location 2
server: datagram from port 58859: location 3
server: 3 datagrams, each kept as its own message`;

export const udpPython = {
  code: `import socket
import time

# UDP: no connection, every send is one separate datagram, and nobody confirms delivery.
server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
server.bind(("127.0.0.1", 3322))
server.settimeout(0.2)

client = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
for i in range(1, 4):
    client.sendto(f"location {i}".encode(), ("127.0.0.1", 3322))
# Port 3399 has no listener. The send still "succeeds": UDP has no handshake to fail.
sent = client.sendto(b"hello?", ("127.0.0.1", 3399))
print(f"client: send to port 3399 (nobody there) -> no error, {sent} bytes handed to the OS")

received = 0
try:
    while True:
        msg, sender = server.recvfrom(2048)
        received += 1
        print(f"server: datagram from port {sender[1]}: {msg.decode()}")
except socket.timeout:
    pass
time.sleep(0.05)
print(f"server: {received} datagrams, each kept as its own message")
client.close()
server.close()`,
  input: `$ python udp.py`,
  output: `client: send to port 3399 (nobody there) -> no error, 6 bytes handed to the OS
server: datagram from port 53454: location 1
server: datagram from port 53454: location 2
server: datagram from port 53454: location 3
server: 3 datagrams, each kept as its own message`,
};

export const resetCode = `import http from 'node:http';

// Three outcomes a client can see. Only one of them tells you whether the order was saved.
let saved = 0;
const server = http.createServer((req, res) => {
  if (req.url === '/crash-after-save') {
    saved++;
    console.log(\`server: order saved (total \${saved}), then the process dies before replying\`);
    req.socket.destroy(); // simulate a crash after the work was done
    return;
  }
  saved++;
  res.end(JSON.stringify({ ok: true, saved }));
});

async function call(label: string, url: string) {
  try {
    const res = await fetch(url, { method: 'POST' });
    console.log(\`\${label}: \${res.status} \${await res.text()}\`);
  } catch (err) {
    const cause = (err as { cause?: { code?: string; message?: string } }).cause;
    console.log(\`\${label}: failed with \${cause?.code ?? String(err)} (\${cause?.message ?? ''})\`);
  }
}

server.listen(3313, async () => {
  await call('1. nobody listening ', 'http://127.0.0.1:3314/orders');          // no process on 3314
  await call('2. crash after save ', 'http://127.0.0.1:3313/crash-after-save'); // saved, but no reply
  await call('3. normal           ', 'http://127.0.0.1:3313/orders');
  server.close();
  server.closeAllConnections();
});`;

export const resetInput = `$ npx tsx reset.ts`;

export const resetOutput = `1. nobody listening : failed with ECONNREFUSED (connect ECONNREFUSED 127.0.0.1:3314)
server: order saved (total 1), then the process dies before replying
2. crash after save : failed with UND_ERR_SOCKET (other side closed)
3. normal           : 200 {"ok":true,"saved":2}`;

export const resetPython = {
  code: `import multiprocessing
import os
import time
from pathlib import Path

import httpx  # pip install httpx
import uvicorn
from fastapi import FastAPI

ORDERS = Path("orders.log")  # saved orders survive a crash, like rows in a database
app = FastAPI()


@app.post("/crash-after-save")
def crash_after_save():
    with ORDERS.open("a") as f:
        f.write("order\\n")
    print(f"server: order saved (total {len(ORDERS.read_text().splitlines())}), then the process dies before replying", flush=True)
    os._exit(1)  # a real crash: the reply is never sent


@app.post("/orders")
def orders():
    with ORDERS.open("a") as f:
        f.write("order\\n")
    return {"ok": True, "saved": len(ORDERS.read_text().splitlines())}


def serve() -> None:
    uvicorn.run(app, port=3323, log_level="critical")


def run_server() -> multiprocessing.Process:
    proc = multiprocessing.Process(target=serve)
    proc.start()
    for _ in range(50):  # wait until it accepts connections
        try:
            httpx.get("http://127.0.0.1:3323/", timeout=0.2)
            break
        except httpx.HTTPError:
            time.sleep(0.1)
    return proc


def call(label: str, url: str) -> None:
    try:
        res = httpx.post(url, timeout=3)
        print(f"{label}: {res.status_code} {res.text}", flush=True)
    except httpx.HTTPError as err:
        print(f"{label}: failed with {type(err).__name__} ({err})", flush=True)


if __name__ == "__main__":
    ORDERS.unlink(missing_ok=True)
    call("1. nobody listening ", "http://127.0.0.1:3324/orders")  # no process on 3324
    server = run_server()
    call("2. crash after save ", "http://127.0.0.1:3323/crash-after-save")  # saved, but no reply
    server.join()
    server = run_server()  # a process manager restarts it
    call("3. normal           ", "http://127.0.0.1:3323/orders")
    server.terminate()`,
  input: `$ pip install fastapi uvicorn httpx
$ python reset.py`,
  output: `1. nobody listening : failed with ConnectError ([WinError 10061] No connection could be made because the target machine actively refused it)
server: order saved (total 1), then the process dies before replying
2. crash after save : failed with ReadError ([WinError 10054] An existing connection was forcibly closed by the remote host)
3. normal           : 200 {"ok":true,"saved":2}`,
  note: `Python version-এ server আলাদা process-এ চলে, আর crash route সত্যিই os._exit(1) দিয়ে process বন্ধ করে দেয়; তারপর process manager-এর মতো script সেটা আবার চালু করে। Order একটা file-এ লেখা হয়, যাতে restart-এর পরেও গোনা যায়, যেমন database-এ থাকত। Windows-এ error-এর লেখা আলাদা (10061 = refused, 10054 = reset), মানে একই।`,
};
