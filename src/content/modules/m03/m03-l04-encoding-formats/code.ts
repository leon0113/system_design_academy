/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const formatsCode = `import protobuf from 'protobufjs';
import avro from 'avsc';
import { encode, decode } from '@msgpack/msgpack';

const product = { id: 42, name: 'Running shoe', price: 2499, tags: ['sports', 'sale'] };
const hex = (b: Uint8Array) => Buffer.from(b).toString('hex').replace(/(..)(?!$)/g, '$1 ');

// 1. JSON: text, field names inside every record
const json = Buffer.from(JSON.stringify(product));

// 2. MessagePack: binary JSON, still carries the field names
const packed = encode(product);

// 3. Protocol Buffers: schema with field numbers; only numbers go on the wire
const root = new protobuf.Root();
root.loadSync('catalog.proto', { keepCase: true });
const Product = root.lookupType('shop.Product');
const proto = Product.encode(Product.create(product)).finish();

// 4. Avro: schema without numbers; only values, in schema order
const avroType = avro.Type.forSchema({
  type: 'record',
  name: 'Product',
  fields: [
    { name: 'id', type: 'long' },
    { name: 'name', type: 'string' },
    { name: 'price', type: 'int' },
    { name: 'tags', type: { type: 'array', items: 'string' } },
  ],
});
const avroBytes = avroType.toBuffer(product);

for (const [label, bytes] of [['JSON', json], ['MessagePack', packed], ['Protobuf', proto], ['Avro', avroBytes]] as const) {
  console.log(\`\${label.padEnd(12)} \${String(bytes.length).padStart(2)} bytes  \${label === 'JSON' ? bytes.toString() : hex(bytes)}\`);
}

// Every format gives back the same object
const back = [JSON.parse(json.toString()), decode(packed), Product.toObject(Product.decode(proto)), avroType.fromBuffer(avroBytes)];
console.log('all decode to the same product:', back.every((o) => JSON.stringify(o) === JSON.stringify(product)));`;

export const formatsInput = `$ npx tsx formats.ts     # npm i protobufjs avsc @msgpack/msgpack; catalog.proto পাশে রাখো`;

export const formatsOutput = `JSON         69 bytes  {"id":42,"name":"Running shoe","price":2499,"tags":["sports","sale"]}
MessagePack  50 bytes  84 a2 69 64 2a a4 6e 61 6d 65 ac 52 75 6e 6e 69 6e 67 20 73 68 6f 65 a5 70 72 69 63 65 cd 09 c3 a4 74 61 67 73 92 a6 73 70 6f 72 74 73 a4 73 61 6c 65
Protobuf     33 bytes  08 2a 12 0c 52 75 6e 6e 69 6e 67 20 73 68 6f 65 18 c3 13 22 06 73 70 6f 72 74 73 22 04 73 61 6c 65
Avro         30 bytes  54 18 52 75 6e 6e 69 6e 67 20 73 68 6f 65 86 27 04 0c 73 70 6f 72 74 73 08 73 61 6c 65 00
all decode to the same product: true`;

export const formatsPython = {
  code: `import io
import json
import sys

import fastavro
import msgpack
from grpc_tools import protoc

# Generate the Python class from catalog.proto (normally a build step)
protoc.main(["protoc", "-I.", "--python_out=.", "catalog.proto"])
sys.path.insert(0, ".")
import catalog_pb2  # noqa: E402

product = {"id": 42, "name": "Running shoe", "price": 2499, "tags": ["sports", "sale"]}

# 1. JSON (no spaces, like JSON.stringify)
as_json = json.dumps(product, separators=(",", ":")).encode()

# 2. MessagePack
packed = msgpack.packb(product)

# 3. Protocol Buffers
proto = catalog_pb2.Product(**product).SerializeToString()

# 4. Avro, without a file header: just the record
schema = fastavro.parse_schema({
    "type": "record",
    "name": "Product",
    "fields": [
        {"name": "id", "type": "long"},
        {"name": "name", "type": "string"},
        {"name": "price", "type": "int"},
        {"name": "tags", "type": {"type": "array", "items": "string"}},
    ],
})
buf = io.BytesIO()
fastavro.schemaless_writer(buf, schema, product)
avro_bytes = buf.getvalue()

for label, data in [("JSON", as_json), ("MessagePack", packed), ("Protobuf", proto), ("Avro", avro_bytes)]:
    shown = data.decode() if label == "JSON" else data.hex(" ")
    print(f"{label:<12} {len(data):>2} bytes  {shown}")

back = [
    json.loads(as_json),
    msgpack.unpackb(packed),
    {"id": (m := catalog_pb2.Product.FromString(proto)).id, "name": m.name, "price": m.price, "tags": list(m.tags)},
    fastavro.schemaless_reader(io.BytesIO(avro_bytes), schema),
]
print("all decode to the same product:", all(o == product for o in back))`,
  input: `$ python formats.py     # pip install msgpack fastavro grpcio-tools`,
  output: `JSON         69 bytes  {"id":42,"name":"Running shoe","price":2499,"tags":["sports","sale"]}
MessagePack  50 bytes  84 a2 69 64 2a a4 6e 61 6d 65 ac 52 75 6e 6e 69 6e 67 20 73 68 6f 65 a5 70 72 69 63 65 cd 09 c3 a4 74 61 67 73 92 a6 73 70 6f 72 74 73 a4 73 61 6c 65
Protobuf     33 bytes  08 2a 12 0c 52 75 6e 6e 69 6e 67 20 73 68 6f 65 18 c3 13 22 06 73 70 6f 72 74 73 22 04 73 61 6c 65
Avro         30 bytes  54 18 52 75 6e 6e 69 6e 67 20 73 68 6f 65 86 27 04 0c 73 70 6f 72 74 73 08 73 61 6c 65 00
all decode to the same product: True`,
  note: `Python-এ catalog.proto থেকে catalog_pb2.py বানানো হয় script-এর শুরুতে (আসলে build-এর ধাপে)। json.dumps-এ separators দেওয়া হয়েছে যাতে JavaScript-এর মতো ফাঁকা জায়গা ছাড়া লেখা হয়; নইলে JSON আরও বড়। দুই ভাষায় byte হুবহু এক: format ভাষার না, চুক্তির।`,
};

export const trapsCode = `import v8 from 'node:v8';

// 1. A language-specific format: Node's own v8.serialize
const cart = { items: new Map([[42, 2], [77, 1]]), savedAt: new Date('2026-12-24T10:00:00Z') };
const v8bytes = v8.serialize(cart);
const back = v8.deserialize(v8bytes);
console.log(\`v8.serialize : \${v8bytes.length} bytes, Map back: \${back.items instanceof Map}, Date back: \${back.savedAt instanceof Date}\`);
console.log('               only V8 can read these bytes; Python, Go or even an older Node may not');
console.log('JSON of same :', JSON.stringify(cart), '<- Map became {}, Date became a string');

// 2. Big numbers: JSON has one number type, JavaScript reads it as a 64-bit float
const body = '{"orderId":9007199254740993,"orderIdText":"9007199254740993"}';
const order = JSON.parse(body);
console.log('largest safe :', Number.MAX_SAFE_INTEGER);
console.log('orderId      :', order.orderId, '<- last digit changed, no error');
console.log('orderIdText  :', order.orderIdText, '<- sent as a string, stays exact');

// 3. Binary data: JSON cannot hold raw bytes, so it goes as Base64 text
const image = Buffer.alloc(300_000, 7); // a 300 KB product photo
const asJson = JSON.stringify({ photo: image.toString('base64') });
console.log(\`photo        : \${image.length} bytes raw, \${asJson.length - '{"photo":""}'.length} characters as Base64 (+\${Math.round((asJson.length / image.length - 1) * 100)}%)\`);`;

export const trapsInput = `$ npx tsx traps.ts`;

export const trapsOutput = `v8.serialize : 42 bytes, Map back: true, Date back: true
               only V8 can read these bytes; Python, Go or even an older Node may not
JSON of same : {"items":{},"savedAt":"2026-12-24T10:00:00.000Z"} <- Map became {}, Date became a string
largest safe : 9007199254740991
orderId      : 9007199254740992 <- last digit changed, no error
orderIdText  : 9007199254740993 <- sent as a string, stays exact
photo        : 300000 bytes raw, 400000 characters as Base64 (+33%)`;

export const trapsPython = {
  code: `import base64
import json
import pickle


# 1. A language-specific format: Python's pickle
class Coupon:
    def __init__(self, code):
        self.code = code

    # pickle lets a class say "to rebuild me, call this function". An attacker can choose any function.
    def __reduce__(self):
        return (print, ("!! this line ran inside pickle.loads; it could have been os.system(...)",))


evil = pickle.dumps(Coupon("EID50"))
print(f"pickle       : {len(evil)} bytes, only Python can read them")
pickle.loads(evil)  # never do this with bytes from a user, a queue or another service

# 2. Big numbers: Python's json keeps big integers, JavaScript does not
body = '{"orderId":9007199254740993,"orderIdText":"9007199254740993"}'
print("Python reads :", json.loads(body)["orderId"])
print("as JS reads  :", int(json.loads(body, parse_int=float)["orderId"]), "<- what a browser would see")
print("orderIdText  :", json.loads(body)["orderIdText"], "<- sent as a string, stays exact everywhere")

# 3. Binary data inside JSON goes as Base64 text
image = bytes([7]) * 300_000
encoded = base64.b64encode(image).decode()
print(f"photo        : {len(image)} bytes raw, {len(encoded)} characters as Base64 (+{round((len(encoded) / len(image) - 1) * 100)}%)")`,
  input: `$ python traps.py`,
  output: `pickle       : 111 bytes, only Python can read them
!! this line ran inside pickle.loads; it could have been os.system(...)
Python reads : 9007199254740993
as JS reads  : 9007199254740992 <- what a browser would see
orderIdText  : 9007199254740993 <- sent as a string, stays exact everywhere
photo        : 300000 bytes raw, 400000 characters as Base64 (+33%)`,
  note: `Node-এ নিজস্ব format-এর উদাহরণ v8.serialize, Python-এ pickle। pickle-এর বিপদটা Python-এ সরাসরি দেখানো যায়: bytes পড়ার সময়ই একটা function চলে যায়। এখানে শুধু print, কিন্তু আক্রমণকারী যেকোনো command দিতে পারে। Python-এর json বড় পূর্ণসংখ্যা ঠিক রাখে; parse_int=float দিয়ে দেখানো হয়েছে JavaScript কী পায়।`,
};

export const evolveCode = `import protobuf from 'protobufjs';
import avro from 'avsc';

// ---- Avro: the reader needs the writer's schema too ----
const v1 = avro.Type.forSchema({
  type: 'record', name: 'Product',
  fields: [{ name: 'id', type: 'long' }, { name: 'name', type: 'string' }, { name: 'price', type: 'int' }],
});
// v2 adds a field WITH a default
const v2 = avro.Type.forSchema({
  type: 'record', name: 'Product',
  fields: [{ name: 'id', type: 'long' }, { name: 'name', type: 'string' }, { name: 'price', type: 'int' }, { name: 'currency', type: 'string', default: 'BDT' }],
});

const oldBytes = v1.toBuffer({ id: 42, name: 'Running shoe', price: 2499 });
const newBytes = v2.toBuffer({ id: 42, name: 'Running shoe', price: 2499, currency: 'USD' });

console.log('avro new reader, old bytes:', JSON.stringify(v2.fromBuffer(oldBytes, v2.createResolver(v1))), '<- default filled');
console.log('avro old reader, new bytes:', JSON.stringify(v1.fromBuffer(newBytes, v1.createResolver(v2))), '<- currency skipped');
try {
  v2.fromBuffer(oldBytes); // pretend the old bytes were written with v2
} catch (e) {
  console.log('avro without writer schema:', (e as Error).message);
}
const v3 = avro.Type.forSchema({
  type: 'record', name: 'Product',
  fields: [{ name: 'id', type: 'long' }, { name: 'name', type: 'string' }, { name: 'price', type: 'int' }, { name: 'currency', type: 'string' }],
});
try {
  v3.createResolver(v1);
} catch {
  console.log('avro field without default: old data cannot be read by v3');
}

// ---- Protocol Buffers: field numbers carry the meaning ----
const load = (file: string) => {
  const root = new protobuf.Root();
  root.loadSync(file, { keepCase: true });
  return root;
};
const NewProduct = load('catalog.proto').lookupType('shop.Product'); // has tags = 4, field 2 is "name"
const OldProduct = load('old.proto').lookupType('oldshop.Product'); // no tags, field 2 is "title"

const bytes = NewProduct.encode(NewProduct.create({ id: 42, name: 'Running shoe', price: 2499, tags: ['sports', 'sale'] })).finish();
console.log('proto old reader, new bytes:', JSON.stringify(OldProduct.toObject(OldProduct.decode(bytes))), '<- field 4 skipped, name read as title');`;

export const evolveInput = `$ npx tsx evolve.ts     # catalog.proto আর old.proto পাশে রাখো`;

export const evolveOutput = `avro new reader, old bytes: {"id":42,"name":"Running shoe","price":2499,"currency":"BDT"} <- default filled
avro old reader, new bytes: {"id":42,"name":"Running shoe","price":2499} <- currency skipped
avro without writer schema: truncated buffer
avro field without default: old data cannot be read by v3
proto old reader, new bytes: {"id":42,"title":"Running shoe","price":2499} <- field 4 skipped, name read as title`;

export const evolvePython = {
  code: `import io
import sys

import fastavro
from fastavro.read import SchemaResolutionError
from grpc_tools import protoc

base = [{"name": "id", "type": "long"}, {"name": "name", "type": "string"}, {"name": "price", "type": "int"}]
v1 = fastavro.parse_schema({"type": "record", "name": "Product", "fields": base})
v2 = fastavro.parse_schema({"type": "record", "name": "Product", "fields": base + [{"name": "currency", "type": "string", "default": "BDT"}]})
v3 = fastavro.parse_schema({"type": "record", "name": "Product", "fields": base + [{"name": "currency", "type": "string"}]})


def write(schema, record):
    buf = io.BytesIO()
    fastavro.schemaless_writer(buf, schema, record)
    return buf.getvalue()


def read(data, writer, reader):
    return fastavro.schemaless_reader(io.BytesIO(data), writer, reader)


old_bytes = write(v1, {"id": 42, "name": "Running shoe", "price": 2499})
new_bytes = write(v2, {"id": 42, "name": "Running shoe", "price": 2499, "currency": "USD"})

print("avro new reader, old bytes:", read(old_bytes, v1, v2), "<- default filled")
print("avro old reader, new bytes:", read(new_bytes, v2, v1), "<- currency skipped")
try:
    read(old_bytes, v2, v2)  # pretend the old bytes were written with v2
except Exception as e:
    print("avro without writer schema:", type(e).__name__)
try:
    read(old_bytes, v1, v3)
except SchemaResolutionError:
    print("avro field without default: old data cannot be read by v3")

# Protocol Buffers: generate both versions of the class
protoc.main(["protoc", "-I.", "--python_out=.", "catalog.proto", "old.proto"])
sys.path.insert(0, ".")
import catalog_pb2  # noqa: E402
import old_pb2  # noqa: E402

data = catalog_pb2.Product(id=42, name="Running shoe", price=2499, tags=["sports", "sale"]).SerializeToString()
old = old_pb2.Product.FromString(data)
print(f"proto old reader, new bytes: id={old.id} title={old.title!r} price={old.price} <- field 4 skipped, name read as title")`,
  input: `$ python evolve.py`,
  output: `avro new reader, old bytes: {'id': 42, 'name': 'Running shoe', 'price': 2499, 'currency': 'BDT'} <- default filled
avro old reader, new bytes: {'id': 42, 'name': 'Running shoe', 'price': 2499} <- currency skipped
avro without writer schema: EOFError
avro field without default: old data cannot be read by v3
proto old reader, new bytes: id=42 title='Running shoe' price=2499 <- field 4 skipped, name read as title`,
  note: `fastavro-তে schemaless_reader(data, writer_schema, reader_schema): দুটো schema পাশাপাশি দিলে নাম মিলিয়ে পড়ে। Writer-এর schema না দিলে byte ফুরিয়ে যায় (EOFError), কারণ Avro-র byte-এ কোনো চিহ্ন নেই কোনটা কোন field।`,
};

export const catalogProto = `syntax = "proto3";

package shop;

message Product {
  int32 id = 1;
  string name = 2;
  int32 price = 3;
  repeated string tags = 4;
}`;

export const oldProto = `syntax = "proto3";

package oldshop;

// The first version: no tags yet, and field 2 was called title
message Product {
  int32 id = 1;
  string title = 2;
  int32 price = 3;
}`;
