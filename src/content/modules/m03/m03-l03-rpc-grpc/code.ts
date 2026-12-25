/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const unaryCode = `import * as grpc from '@grpc/grpc-js';
import * as loader from '@grpc/proto-loader';

// Both sides read the same contract; the client code is generated from it at run time
const proto = grpc.loadPackageDefinition(loader.loadSync('shop.proto', { keepCase: true })) as any;
const products: Record<number, { id: number; name: string; price: number }> = { 42: { id: 42, name: 'Running shoe', price: 2499 } };

const server = new grpc.Server();
server.addService(proto.shop.Catalog.service, {
  GetProduct(call: any, done: grpc.sendUnaryData<unknown>) {
    const p = products[call.request.id];
    if (!p) return done({ code: grpc.status.NOT_FOUND, details: \`product \${call.request.id} not found\` });
    done(null, p);
  },
  WatchStock(call: any) {
    let left = 5;
    const timer = setInterval(() => {
      call.write({ id: call.request.id, left: left-- });
      if (left < 3) {
        clearInterval(timer);
        call.end();
      }
    }, 100);
  },
});

await new Promise((ok) => server.bindAsync('127.0.0.1:50051', grpc.ServerCredentials.createInsecure(), ok));
const client = new proto.shop.Catalog('127.0.0.1:50051', grpc.credentials.createInsecure());

// A remote call looks like a function, but it is asynchronous and can fail in network ways
const getProduct = (id: number) =>
  new Promise((resolve, reject) => client.GetProduct({ id }, (err: grpc.ServiceError | null, res: unknown) => (err ? reject(err) : resolve(res))));

console.log('GetProduct(42) ->', JSON.stringify(await getProduct(42)));
try {
  await getProduct(7);
} catch (e) {
  const err = e as grpc.ServiceError;
  console.log(\`GetProduct(7)  -> error \${grpc.status[err.code]} (\${err.code}): \${err.details}\`);
}

const start = performance.now();
const stream = client.WatchStock({ id: 42 });
for await (const update of stream) console.log(\`WatchStock     -> \${JSON.stringify(update)} at ~\${Math.round((performance.now() - start) / 100) * 100} ms\`);
console.log('WatchStock     -> stream ended');
client.close();
server.forceShutdown();`;

export const unaryInput = `$ npx tsx unary.ts     # npm i @grpc/grpc-js @grpc/proto-loader; shop.proto পাশে রাখো`;

export const unaryOutput = `GetProduct(42) -> {"id":42,"name":"Running shoe","price":2499}
GetProduct(7)  -> error NOT_FOUND (5): product 7 not found
WatchStock     -> {"id":42,"left":5} at ~100 ms
WatchStock     -> {"id":42,"left":4} at ~200 ms
WatchStock     -> {"id":42,"left":3} at ~300 ms
WatchStock     -> stream ended`;

export const unaryPython = {
  code: `import sys
import time
from concurrent import futures

import grpc
from grpc_tools import protoc

# Generate Python classes from the same contract (usually a build step, not run time)
protoc.main(["protoc", "-I.", "--python_out=.", "--grpc_python_out=.", "shop.proto"])
sys.path.insert(0, ".")
import shop_pb2  # noqa: E402
import shop_pb2_grpc  # noqa: E402

products = {42: shop_pb2.Product(id=42, name="Running shoe", price=2499)}


class Catalog(shop_pb2_grpc.CatalogServicer):
    def GetProduct(self, request, context):
        p = products.get(request.id)
        if p is None:
            context.abort(grpc.StatusCode.NOT_FOUND, f"product {request.id} not found")
        return p

    def WatchStock(self, request, context):
        for left in (5, 4, 3):
            time.sleep(0.1)
            yield shop_pb2.StockUpdate(id=request.id, left=left)


server = grpc.server(futures.ThreadPoolExecutor(max_workers=4))
shop_pb2_grpc.add_CatalogServicer_to_server(Catalog(), server)
server.add_insecure_port("127.0.0.1:50052")
server.start()

channel = grpc.insecure_channel("127.0.0.1:50052")
client = shop_pb2_grpc.CatalogStub(channel)

# A remote call looks like a function, but it can fail in network ways
p = client.GetProduct(shop_pb2.GetProductRequest(id=42))
print(f"GetProduct(42) -> {{'id': {p.id}, 'name': '{p.name}', 'price': {p.price}}}")
try:
    client.GetProduct(shop_pb2.GetProductRequest(id=7))
except grpc.RpcError as err:
    print(f"GetProduct(7)  -> error {err.code().name} ({err.code().value[0]}): {err.details()}")

start = time.perf_counter()
for update in client.WatchStock(shop_pb2.GetProductRequest(id=42)):
    print(f"WatchStock     -> {{'id': {update.id}, 'left': {update.left}}} at ~{round((time.perf_counter() - start) * 10) * 100} ms")
print("WatchStock     -> stream ended")
channel.close()
server.stop(0)`,
  input: `$ python unary.py     # pip install grpcio grpcio-tools`,
  output: `GetProduct(42) -> {'id': 42, 'name': 'Running shoe', 'price': 2499}
GetProduct(7)  -> error NOT_FOUND (5): product 7 not found
WatchStock     -> {'id': 42, 'left': 5} at ~100 ms
WatchStock     -> {'id': 42, 'left': 4} at ~200 ms
WatchStock     -> {'id': 42, 'left': 3} at ~300 ms
WatchStock     -> stream ended`,
  note: `Python-এ .proto থেকে shop_pb2.py আর shop_pb2_grpc.py বানানো হয় (এখানে script-এর শুরুতেই, আসলে build-এর ধাপে)। Node-এর proto-loader-এ keepCase: true দিলে field-এর নাম .proto-র মতোই থাকে (order_id), নইলে camelCase হয়ে যায়।`,
};

export const deadlineCode = `import * as grpc from '@grpc/grpc-js';
import * as loader from '@grpc/proto-loader';

const proto = grpc.loadPackageDefinition(loader.loadSync('shop.proto', { keepCase: true })) as any;

// The payment server is slow today: 150 ms per charge. It does not know the client gave up.
let charges = 0;
let dedupe = false;
const done = new Map<string, { status: string; charges_so_far: number }>();
const server = new grpc.Server();
server.addService(proto.shop.Payments.service, {
  Charge(call: any, reply: grpc.sendUnaryData<unknown>) {
    const id: string = call.request.request_id;
    if (dedupe && done.has(id)) return reply(null, done.get(id)); // same request again: same answer, no new charge
    setTimeout(() => {
      charges++;
      const result = { status: 'charged', charges_so_far: charges };
      done.set(id, result);
      console.log(\`  server: charged order \${call.request.order_id} (total charges: \${charges})\`);
      reply(null, result);
    }, 150);
  },
});
await new Promise((ok) => server.bindAsync('127.0.0.1:50061', grpc.ServerCredentials.createInsecure(), ok));
const client = new proto.shop.Payments('127.0.0.1:50061', grpc.credentials.createInsecure());

// Every call gets a deadline: how long the caller is willing to wait
const charge = (requestId: string, waitMs: number) =>
  new Promise<any>((resolve, reject) =>
    client.Charge({ order_id: 1001, amount: 2499, request_id: requestId }, { deadline: Date.now() + waitMs }, (err: grpc.ServiceError | null, res: unknown) => (err ? reject(err) : resolve(res))),
  );

async function pay(label: string) {
  console.log(label);
  try {
    await charge('req-1001-a', 100);
  } catch (e) {
    console.log(\`  client: \${grpc.status[(e as grpc.ServiceError).code]} after 100 ms, did it charge? unknown. Retrying...\`);
    await new Promise((r) => setTimeout(r, 100)); // the first charge finishes meanwhile
    const res = await charge('req-1001-a', 1000);
    console.log(\`  client: retry answered \${JSON.stringify(res)}\`);
  }
}

await pay('without dedupe:');
charges = 0;
done.clear();
dedupe = true;
await pay('with request_id dedupe:');
client.close();
server.forceShutdown();`;

export const deadlineInput = `$ npx tsx deadline.ts`;

export const deadlineOutput = `without dedupe:
  client: DEADLINE_EXCEEDED after 100 ms, did it charge? unknown. Retrying...
  server: charged order 1001 (total charges: 1)
  server: charged order 1001 (total charges: 2)
  client: retry answered {"status":"charged","charges_so_far":2}
with request_id dedupe:
  client: DEADLINE_EXCEEDED after 100 ms, did it charge? unknown. Retrying...
  server: charged order 1001 (total charges: 1)
  client: retry answered {"status":"charged","charges_so_far":1}`;

export const deadlinePython = {
  code: `import sys
import threading
import time
from concurrent import futures

import grpc
from grpc_tools import protoc

protoc.main(["protoc", "-I.", "--python_out=.", "--grpc_python_out=.", "shop.proto"])
sys.path.insert(0, ".")
import shop_pb2  # noqa: E402
import shop_pb2_grpc  # noqa: E402

# The payment server is slow today: 150 ms per charge. It does not know the client gave up.
charges = 0
dedupe = False
done: dict[str, shop_pb2.ChargeReply] = {}
lock = threading.Lock()


class Payments(shop_pb2_grpc.PaymentsServicer):
    def Charge(self, request, context):
        global charges
        if dedupe and request.request_id in done:
            return done[request.request_id]  # same request again: same answer, no new charge
        time.sleep(0.15)
        with lock:
            charges += 1
            result = shop_pb2.ChargeReply(status="charged", charges_so_far=charges)
            done[request.request_id] = result
        print(f"  server: charged order {request.order_id} (total charges: {charges})")
        return result


server = grpc.server(futures.ThreadPoolExecutor(max_workers=4))
shop_pb2_grpc.add_PaymentsServicer_to_server(Payments(), server)
server.add_insecure_port("127.0.0.1:50062")
server.start()
client = shop_pb2_grpc.PaymentsStub(grpc.insecure_channel("127.0.0.1:50062"))


# Every call gets a deadline: how long the caller is willing to wait
def charge(request_id: str, wait_s: float) -> shop_pb2.ChargeReply:
    return client.Charge(shop_pb2.ChargeRequest(order_id=1001, amount=2499, request_id=request_id), timeout=wait_s)


def pay(label: str) -> None:
    print(label)
    try:
        charge("req-1001-a", 0.1)
    except grpc.RpcError as err:
        print(f"  client: {err.code().name} after 100 ms, did it charge? unknown. Retrying...")
        time.sleep(0.1)  # the first charge finishes meanwhile
        res = charge("req-1001-a", 1.0)
        print(f'  client: retry answered {{"status":"{res.status}","charges_so_far":{res.charges_so_far}}}')


pay("without dedupe:")
charges = 0
done.clear()
dedupe = True
pay("with request_id dedupe:")
server.stop(0)`,
  input: `$ python deadline.py`,
  output: `without dedupe:
  client: DEADLINE_EXCEEDED after 100 ms, did it charge? unknown. Retrying...
  server: charged order 1001 (total charges: 1)
  server: charged order 1001 (total charges: 2)
  client: retry answered {"status":"charged","charges_so_far":2}
with request_id dedupe:
  client: DEADLINE_EXCEEDED after 100 ms, did it charge? unknown. Retrying...
  server: charged order 1001 (total charges: 1)
  client: retry answered {"status":"charged","charges_so_far":1}`,
  note: `Python-এ timeout=0.1 মানে 100 ms deadline। grpcio প্রতিটা request আলাদা thread-এ চালায়, তাই charges গোনার সময় lock নেওয়া হয়েছে।`,
};

export const batchCode = `import * as grpc from '@grpc/grpc-js';
import * as loader from '@grpc/proto-loader';

const proto = grpc.loadPackageDefinition(loader.loadSync('shop.proto', { keepCase: true })) as any;
const NETWORK_MS = 5; // pretend the price service is in another data center: 5 ms is added on the server for each call
const price = (id: number) => 1000 + id * 10;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const server = new grpc.Server();
server.addService(proto.shop.Catalog.service, {
  async GetProduct(call: any, reply: grpc.sendUnaryData<unknown>) {
    await wait(NETWORK_MS);
    reply(null, { id: call.request.id, name: \`item \${call.request.id}\`, price: price(call.request.id) });
  },
  async GetPrices(call: any, reply: grpc.sendUnaryData<unknown>) {
    await wait(NETWORK_MS);
    reply(null, { prices: Object.fromEntries(call.request.ids.map((id: number) => [id, price(id)])) });
  },
});
await new Promise((ok) => server.bindAsync('127.0.0.1:50071', grpc.ServerCredentials.createInsecure(), ok));
const client = new proto.shop.Catalog('127.0.0.1:50071', grpc.credentials.createInsecure());
const call = <T,>(method: string, req: object) => new Promise<T>((ok, fail) => client[method](req, (e: Error | null, r: T) => (e ? fail(e) : ok(r))));

const cart = Array.from({ length: 50 }, (_, i) => i + 1);
await call('GetProduct', { id: 1 }); // open the connection first

// Looks like a local loop over a local function. It is 50 network calls, one after another.
let t = performance.now();
let total = 0;
for (const id of cart) total += (await call<{ price: number }>('GetProduct', { id })).price;
console.log(\`one call per item : 50 calls, total \${total}, \${Math.round(performance.now() - t)} ms\`);

// Same answer, designed for the network: one call with all ids
t = performance.now();
const { prices } = await call<{ prices: Record<number, number> }>('GetPrices', { ids: cart });
total = Object.values(prices).reduce((a, b) => a + b, 0);
console.log(\`one batch call    : 1 call,  total \${total}, \${Math.round(performance.now() - t)} ms\`);
client.close();
server.forceShutdown();`;

export const batchInput = `$ npx tsx batch.ts`;

export const batchOutput = `one call per item : 50 calls, total 62750, 784 ms
one batch call    : 1 call,  total 62750, 16 ms`;

export const batchPython = {
  code: `import sys
import time
from concurrent import futures

import grpc
from grpc_tools import protoc

protoc.main(["protoc", "-I.", "--python_out=.", "--grpc_python_out=.", "shop.proto"])
sys.path.insert(0, ".")
import shop_pb2  # noqa: E402
import shop_pb2_grpc  # noqa: E402

NETWORK_S = 0.005  # pretend the price service is in another data center: 5 ms is added on the server


def price(pid: int) -> int:
    return 1000 + pid * 10


class Catalog(shop_pb2_grpc.CatalogServicer):
    def GetProduct(self, request, context):
        time.sleep(NETWORK_S)
        return shop_pb2.Product(id=request.id, name=f"item {request.id}", price=price(request.id))

    def GetPrices(self, request, context):
        time.sleep(NETWORK_S)
        return shop_pb2.GetPricesResponse(prices={i: price(i) for i in request.ids})


server = grpc.server(futures.ThreadPoolExecutor(max_workers=4))
shop_pb2_grpc.add_CatalogServicer_to_server(Catalog(), server)
server.add_insecure_port("127.0.0.1:50072")
server.start()
client = shop_pb2_grpc.CatalogStub(grpc.insecure_channel("127.0.0.1:50072"))

cart = list(range(1, 51))
client.GetProduct(shop_pb2.GetProductRequest(id=1))  # open the connection first

# Looks like a local loop over a local function. It is 50 network calls, one after another.
t = time.perf_counter()
total = sum(client.GetProduct(shop_pb2.GetProductRequest(id=i)).price for i in cart)
print(f"one call per item : 50 calls, total {total}, {round((time.perf_counter() - t) * 1000)} ms")

# Same answer, designed for the network: one call with all ids
t = time.perf_counter()
prices = client.GetPrices(shop_pb2.GetPricesRequest(ids=cart)).prices
print(f"one batch call    : 1 call,  total {sum(prices.values())}, {round((time.perf_counter() - t) * 1000)} ms")
server.stop(0)`,
  input: `$ python batch.py`,
  output: `one call per item : 50 calls, total 62750, 322 ms
one batch call    : 1 call,  total 62750, 7 ms`,
  note: `প্রতিটা call-এ server 5 ms অপেক্ষা করে, অন্য data center-এর round trip বোঝাতে। Windows-এ Node-এর setTimeout(5) প্রায় 15 ms ঘুমায়, Python-এর sleep প্রায় 6 ms; তাই দুই ভাষায় মোট সময় আলাদা, কিন্তু অনুপাত একই।`,
};

export const shopProto = `syntax = "proto3";

package shop;

service Catalog {
  // Unary: one request, one response
  rpc GetProduct (GetProductRequest) returns (Product);
  // Server streaming: one request, many responses over time
  rpc WatchStock (GetProductRequest) returns (stream StockUpdate);
  // Batch: many ids in one call
  rpc GetPrices (GetPricesRequest) returns (GetPricesResponse);
}

service Payments {
  rpc Charge (ChargeRequest) returns (ChargeReply);
}

message GetProductRequest { int32 id = 1; }
message Product { int32 id = 1; string name = 2; int32 price = 3; }
message StockUpdate { int32 id = 1; int32 left = 2; }
message GetPricesRequest { repeated int32 ids = 1; }
message GetPricesResponse { map<int32, int32> prices = 1; }
message ChargeRequest { int32 order_id = 1; int32 amount = 2; string request_id = 3; }
message ChargeReply { string status = 1; int32 charges_so_far = 2; }`;
