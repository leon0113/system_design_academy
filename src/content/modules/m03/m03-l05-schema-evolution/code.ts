/** Code shown in the lesson's "কোডে কেমন দেখায়" block. Kept here so indentation is exact. */

export const lostfieldCode = `// A tiny document store, standing in for a MongoDB collection
type Doc = Record<string, unknown>;
const db = new Map<number, Doc>();
const show = (label: string) => console.log(label.padEnd(15), JSON.stringify(db.get(42)));

// ---- Part 1: old code updates a record written by new code ----

// v2 (already running on server A) added a discount field
const v2Write = () => db.set(42, { _id: 42, name: 'Running shoe', price: 2499, discount: 10 });

// v1 (still running on server B during the rolling deploy) maps documents into its own class
class ProductV1 {
  _id: number;
  name: string;
  price: number;
  constructor(id: number, name: string, price: number) {
    this._id = id;
    this.name = name;
    this.price = price;
  }
  static fromDoc(d: Doc) {
    return new ProductV1(d._id as number, d.name as string, d.price as number);
  }
  toDoc(): Doc {
    return { _id: this._id, name: this.name, price: this.price };
  }
}

v2Write();
show('v2 wrote:');

// Mistake: read into the class, change the price, replace the whole document
const p = ProductV1.fromDoc(db.get(42)!);
p.price = 1999;
db.set(42, p.toDoc());
show('v1 replaced:');

// Fix 1: keep every field you did not understand
v2Write();
db.set(42, { ...db.get(42)!, price: 1999 });
show('v1 kept rest:');

// Fix 2: change only the field you own, like MongoDB $set or SQL UPDATE ... SET price = ...
const updateOne = (id: number, set: Doc) => db.set(id, { ...db.get(id)!, ...set });
v2Write();
updateOne(42, { price: 1999 });
show('v1 $set price:');

// ---- Part 2: data outlives code ----
// Five years of documents in three shapes. The code reads all of them, and upgrades on read.
const stored: Doc[] = [
  { _id: 1, name: 'Pen', price: 20 }, // 2021: no version field at all
  { _id: 2, schemaVersion: 2, name: 'Mug', price: 350, currency: 'BDT' }, // 2023
  { _id: 3, schemaVersion: 3, name: 'Lamp', price: { amount: 1200, currency: 'BDT' } }, // today
];

function upgrade(d: Doc): Doc {
  let doc = { ...d, schemaVersion: (d.schemaVersion as number | undefined) ?? 1 };
  if (doc.schemaVersion === 1) doc = { ...doc, currency: 'BDT', schemaVersion: 2 }; // old prices were all in taka
  if (doc.schemaVersion === 2) {
    const { currency, ...rest } = doc;
    doc = { ...rest, price: { amount: doc.price, currency }, schemaVersion: 3 };
  }
  return doc;
}

for (const d of stored) console.log(\`read v\${d.schemaVersion ?? 1} -> v3   \`, JSON.stringify(upgrade(d)));`;

export const lostfieldInput = `$ npx tsx lostfield.ts`;

export const lostfieldOutput = `v2 wrote:       {"_id":42,"name":"Running shoe","price":2499,"discount":10}
v1 replaced:    {"_id":42,"name":"Running shoe","price":1999}
v1 kept rest:   {"_id":42,"name":"Running shoe","price":1999,"discount":10}
v1 $set price:  {"_id":42,"name":"Running shoe","price":1999,"discount":10}
read v1 -> v3    {"_id":1,"name":"Pen","price":{"amount":20,"currency":"BDT"},"schemaVersion":3}
read v2 -> v3    {"_id":2,"schemaVersion":3,"name":"Mug","price":{"amount":350,"currency":"BDT"}}
read v3 -> v3    {"_id":3,"schemaVersion":3,"name":"Lamp","price":{"amount":1200,"currency":"BDT"}}`;

export const lostfieldPython = {
  code: `import json
from dataclasses import dataclass

# A tiny document store, standing in for a MongoDB collection
db: dict[int, dict] = {}


def show(label):
    print(f"{label:<15}", json.dumps(db[42]))


# ---- Part 1: old code updates a record written by new code ----


def v2_write():
    # v2 (already running on server A) added a discount field
    db[42] = {"_id": 42, "name": "Running shoe", "price": 2499, "discount": 10}


@dataclass
class ProductV1:
    # v1 (still running on server B during the rolling deploy) knows only these fields
    _id: int
    name: str
    price: int

    @classmethod
    def from_doc(cls, d):
        return cls(d["_id"], d["name"], d["price"])

    def to_doc(self):
        return {"_id": self._id, "name": self.name, "price": self.price}


v2_write()
show("v2 wrote:")

# Mistake: read into the class, change the price, replace the whole document
p = ProductV1.from_doc(db[42])
p.price = 1999
db[42] = p.to_doc()
show("v1 replaced:")

# Fix 1: keep every field you did not understand
v2_write()
db[42] = {**db[42], "price": 1999}
show("v1 kept rest:")


# Fix 2: change only the field you own, like MongoDB $set or SQL UPDATE ... SET price = ...
def update_one(doc_id, changes):
    db[doc_id] = {**db[doc_id], **changes}


v2_write()
update_one(42, {"price": 1999})
show("v1 $set price:")

# ---- Part 2: data outlives code ----
stored = [
    {"_id": 1, "name": "Pen", "price": 20},  # 2021: no version field at all
    {"_id": 2, "schemaVersion": 2, "name": "Mug", "price": 350, "currency": "BDT"},  # 2023
    {"_id": 3, "schemaVersion": 3, "name": "Lamp", "price": {"amount": 1200, "currency": "BDT"}},  # today
]


def upgrade(d):
    doc = {**d, "schemaVersion": d.get("schemaVersion", 1)}
    if doc["schemaVersion"] == 1:
        doc = {**doc, "currency": "BDT", "schemaVersion": 2}  # old prices were all in taka
    if doc["schemaVersion"] == 2:
        currency = doc.pop("currency")
        doc = {**doc, "price": {"amount": doc["price"], "currency": currency}, "schemaVersion": 3}
    return doc


for d in stored:
    print(f"read v{d.get('schemaVersion', 1)} -> v3   ", json.dumps(upgrade(d)))`,
  input: `$ python lostfield.py`,
  output: `v2 wrote:       {"_id": 42, "name": "Running shoe", "price": 2499, "discount": 10}
v1 replaced:    {"_id": 42, "name": "Running shoe", "price": 1999}
v1 kept rest:   {"_id": 42, "name": "Running shoe", "price": 1999, "discount": 10}
v1 $set price:  {"_id": 42, "name": "Running shoe", "price": 1999, "discount": 10}
read v1 -> v3    {"_id": 1, "name": "Pen", "price": {"amount": 20, "currency": "BDT"}, "schemaVersion": 3}
read v2 -> v3    {"_id": 2, "schemaVersion": 3, "name": "Mug", "price": {"amount": 350, "currency": "BDT"}}
read v3 -> v3    {"_id": 3, "schemaVersion": 3, "name": "Lamp", "price": {"amount": 1200, "currency": "BDT"}}`,
  note: `Python-এ dataclass হলো ProductV1-এর মতো নির্দিষ্ট field-এর class; to_doc শুধু নিজের চেনা field লেখে, তাই discount হারায়। Fix দুটো একই: বাকিটা রেখে দাও ({**doc, ...}), বা শুধু নিজের field বদলাও। আসল MongoDB-তে দ্বিতীয়টা হলো update_one(..., {"$set": {"price": 1999}})।`,
};

export const unknownCode = `import protobuf from 'protobufjs';

const load = (file: string) => {
  const root = new protobuf.Root();
  root.loadSync(file, { keepCase: true });
  return root;
};
const NewProduct = load('catalog.proto').lookupType('shop.Product'); // knows tags = 4
const OldProduct = load('old.proto').lookupType('oldshop.Product'); // does not

// The new catalog service writes a product with tags
const original = NewProduct.encode(NewProduct.create({ id: 42, name: 'Running shoe', price: 2499, tags: ['sports', 'sale'] })).finish();
console.log(\`new code wrote     : \${original.length} bytes\`, JSON.stringify(NewProduct.toObject(NewProduct.decode(original))));

// An old pricing job reads it, lowers the price and writes it back
const old = OldProduct.decode(original) as unknown as { price: number };
old.price = 1999;
const rewritten = OldProduct.encode(old).finish();
console.log(\`old code rewrote   : \${rewritten.length} bytes\`, JSON.stringify(NewProduct.toObject(NewProduct.decode(rewritten))), '<- tags lost');

// The safe order: give every service that rewrites messages the new .proto first
const updated = NewProduct.decode(original) as unknown as { price: number };
updated.price = 1999;
const kept = NewProduct.encode(updated).finish();
console.log(\`job with new .proto: \${kept.length} bytes\`, JSON.stringify(NewProduct.toObject(NewProduct.decode(kept))));`;

export const unknownInput = `$ npx tsx unknown.ts     # protobufjs 8.8; catalog.proto আর old.proto পাশে রাখো`;

export const unknownOutput = `new code wrote     : 33 bytes {"id":42,"name":"Running shoe","price":2499,"tags":["sports","sale"]}
old code rewrote   : 19 bytes {"id":42,"name":"Running shoe","price":1999} <- tags lost
job with new .proto: 33 bytes {"id":42,"name":"Running shoe","price":1999,"tags":["sports","sale"]}`;

export const unknownPython = {
  code: `import sys

from grpc_tools import protoc

protoc.main(["protoc", "-I.", "--python_out=.", "catalog.proto", "old.proto"])
sys.path.insert(0, ".")
import catalog_pb2  # noqa: E402
import old_pb2  # noqa: E402


def show(data):
    m = catalog_pb2.Product.FromString(data)
    return {"id": m.id, "name": m.name, "price": m.price, "tags": list(m.tags)}


# The new catalog service writes a product with tags
original = catalog_pb2.Product(id=42, name="Running shoe", price=2499, tags=["sports", "sale"]).SerializeToString()
print(f"new code wrote     : {len(original)} bytes", show(original))

# An old pricing job reads it, lowers the price and writes it back
old = old_pb2.Product.FromString(original)
old.price = 1999
rewritten = old.SerializeToString()
print(f"old code rewrote   : {len(rewritten)} bytes", show(rewritten), "<- tags kept as unknown field 4")`,
  input: `$ python unknown.py     # protobuf 7.36 (pip install protobuf grpcio-tools)`,
  output: `new code wrote     : 33 bytes {'id': 42, 'name': 'Running shoe', 'price': 2499, 'tags': ['sports', 'sale']}
old code rewrote   : 33 bytes {'id': 42, 'name': 'Running shoe', 'price': 1999, 'tags': ['sports', 'sale']} <- tags kept as unknown field 4`,
  note: `এখানে দুই ভাষার ফল আলাদা, আর সেটাই শেখার বিষয়। Python-এর protobuf অচেনা field 4 মনে রাখে আর আবার লেখার সময় ফেরত দেয়। এই sample-এ ব্যবহার করা protobufjs version সেটা করে না। তাই নিজের library-র আচরণ test করে দেখো, ধরে নিও না।`,
};

export const registryCode = `import avro from 'avsc';

type Mode = 'BACKWARD' | 'FORWARD' | 'FULL';

// A tiny schema registry: every schema version gets an id, and new versions are checked first
class Registry {
  private types: avro.Type[] = [];
  private mode: Mode;
  constructor(mode: Mode) {
    this.mode = mode;
  }

  private canRead(reader: avro.Type, writer: avro.Type) {
    try {
      reader.createResolver(writer);
      return true;
    } catch {
      return false;
    }
  }

  register(name: string, schema: avro.Schema): number {
    const next = avro.Type.forSchema(schema);
    const last = this.types.at(-1);
    if (last) {
      const backward = this.canRead(next, last); // new readers, old data
      const forward = this.canRead(last, next); // old readers, new data
      const ok = this.mode === 'BACKWARD' ? backward : this.mode === 'FORWARD' ? forward : backward && forward;
      if (!ok) {
        console.log(\`register \${name}: REJECTED in \${this.mode} mode (backward=\${backward}, forward=\${forward})\`);
        return -1;
      }
    }
    this.types.push(next);
    console.log(\`register \${name}: ok, id \${this.types.length}\`);
    return this.types.length;
  }

  get(id: number) {
    return this.types[id - 1];
  }
}

const base = [{ name: 'orderId', type: 'string' }, { name: 'amount', type: 'int' }];
const v1: avro.Schema = { type: 'record', name: 'OrderPlaced', fields: base };
const v2: avro.Schema = { type: 'record', name: 'OrderPlaced', fields: [...base, { name: 'currency', type: 'string', default: 'BDT' }] };
const v3: avro.Schema = { type: 'record', name: 'OrderPlaced', fields: [...base, { name: 'currency', type: 'string', default: 'BDT' }, { name: 'coupon', type: 'string' }] };

const registry = new Registry('FULL');
const id1 = registry.register('v1', v1);
const id2 = registry.register('v2 (+currency, default BDT)', v2);
registry.register('v3 (+coupon, no default)', v3);

// Every message: 1 magic byte, 4 bytes of schema id, then the Avro bytes
const frame = (id: number, body: Buffer) => Buffer.concat([Buffer.from([0, 0, 0, 0, id]), body]);
const read = (msg: Buffer, readerSchema: avro.Schema) => {
  const writer = registry.get(msg.readUInt32BE(1));
  const reader = avro.Type.forSchema(readerSchema);
  return reader.fromBuffer(msg.subarray(5), reader.createResolver(writer));
};

const fromNew = frame(id2, registry.get(id2).toBuffer({ orderId: 'ord-1001', amount: 2499, currency: 'USD' }));
const fromOld = frame(id1, registry.get(id1).toBuffer({ orderId: 'ord-1002', amount: 350 }));
console.log('message bytes      :', fromNew.toString('hex').replace(/(..)(?!$)/g, '$1 '));
console.log('old consumer reads :', JSON.stringify(read(fromNew, v1)));
console.log('new consumer reads :', JSON.stringify(read(fromOld, v2)));`;

export const registryInput = `$ npx tsx registry.ts     # npm i avsc`;

export const registryOutput = `register v1: ok, id 1
register v2 (+currency, default BDT): ok, id 2
register v3 (+coupon, no default): REJECTED in FULL mode (backward=false, forward=true)
message bytes      : 00 00 00 00 02 10 6f 72 64 2d 31 30 30 31 86 27 06 55 53 44
old consumer reads : {"orderId":"ord-1001","amount":2499}
new consumer reads : {"orderId":"ord-1002","amount":350,"currency":"BDT"}`;

export const registryPython = {
  code: `import io
import struct

import fastavro


def can_read(reader, writer):
    # The core Avro rule (types are ignored in this small check):
    # every field the reader expects must be in the writer's schema or have a default
    writer_names = {f["name"] for f in writer["fields"]}
    return all(f["name"] in writer_names or "default" in f for f in reader["fields"])


class Registry:
    # A tiny schema registry: every schema version gets an id, and new versions are checked first
    def __init__(self, mode):
        self.mode = mode
        self.schemas = []

    def register(self, name, schema):
        if self.schemas:
            last = self.schemas[-1]
            backward = can_read(schema, last)  # new readers, old data
            forward = can_read(last, schema)  # old readers, new data
            ok = {"BACKWARD": backward, "FORWARD": forward, "FULL": backward and forward}[self.mode]
            if not ok:
                print(f"register {name}: REJECTED in {self.mode} mode (backward={str(backward).lower()}, forward={str(forward).lower()})")
                return -1
        self.schemas.append(schema)
        print(f"register {name}: ok, id {len(self.schemas)}")
        return len(self.schemas)

    def get(self, schema_id):
        return self.schemas[schema_id - 1]


base = [{"name": "orderId", "type": "string"}, {"name": "amount", "type": "int"}]
v1 = {"type": "record", "name": "OrderPlaced", "fields": base}
v2 = {"type": "record", "name": "OrderPlaced", "fields": base + [{"name": "currency", "type": "string", "default": "BDT"}]}
v3 = {"type": "record", "name": "OrderPlaced", "fields": v2["fields"] + [{"name": "coupon", "type": "string"}]}

registry = Registry("FULL")
id1 = registry.register("v1", v1)
id2 = registry.register("v2 (+currency, default BDT)", v2)
registry.register("v3 (+coupon, no default)", v3)


def frame(schema_id, record):
    # Every message: 1 magic byte, 4 bytes of schema id, then the Avro bytes
    buf = io.BytesIO()
    fastavro.schemaless_writer(buf, fastavro.parse_schema(registry.get(schema_id)), record)
    return bytes([0]) + struct.pack(">I", schema_id) + buf.getvalue()


def read(msg, reader_schema):
    writer = registry.get(struct.unpack(">I", msg[1:5])[0])
    return fastavro.schemaless_reader(io.BytesIO(msg[5:]), fastavro.parse_schema(writer), fastavro.parse_schema(reader_schema))


from_new = frame(id2, {"orderId": "ord-1001", "amount": 2499, "currency": "USD"})
from_old = frame(id1, {"orderId": "ord-1002", "amount": 350})
print("message bytes      :", from_new.hex(" "))
print("old consumer reads :", read(from_new, v1))
print("new consumer reads :", read(from_old, v2))`,
  input: `$ python registry.py     # pip install fastavro`,
  output: `register v1: ok, id 1
register v2 (+currency, default BDT): ok, id 2
register v3 (+coupon, no default): REJECTED in FULL mode (backward=false, forward=true)
message bytes      : 00 00 00 00 02 10 6f 72 64 2d 31 30 30 31 86 27 06 55 53 44
old consumer reads : {'orderId': 'ord-1001', 'amount': 2499}
new consumer reads : {'orderId': 'ord-1002', 'amount': 350, 'currency': 'BDT'}`,
  note: `Node.js version-এ compatibility যাচাই করে avsc-এর createResolver: পড়া সম্ভব না হলে error দেয়। fastavro-তে এরকম তৈরি function নেই, তাই can_read নিজে লেখা হয়েছে, শুধু মূল নিয়মটা দিয়ে (reader-এর প্রতিটা field writer-এ আছে, নয়তো default আছে)। আসল registry type-ও যাচাই করে।`,
};
