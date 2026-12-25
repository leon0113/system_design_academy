import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is encoding or serialization, and why does the format matter?',
    spokenAnswer:
      'In memory, data lives in objects with pointers that only make sense inside one process. To store it in a file or database or send it over the network, you have to turn it into a self-contained sequence of bytes. That is encoding, also called serialization, and the reverse is decoding. The format matters for four reasons: who can read it, meaning which languages and tools; how big and fast it is; whether it is safe to decode bytes from outside; and how it handles change, so old and new versions of the code can still read each other’s data.',
    explanation:
      'সংজ্ঞা (memory-র object থেকে byte), তারপর চারটা মাপকাঠি: কে পড়তে পারে, আকার আর গতি, নিরাপত্তা, বদল সামলানো।',
    followUp: 'Why should you avoid language-specific formats like pickle or Java serialization?',
  },
  {
    id: 'json-problems',
    level: 'intermediate',
    question: 'What are the main pitfalls of JSON as a data format?',
    spokenAnswer:
      'First, numbers: JSON has one number type with no precision, and JavaScript reads it as a 64-bit float, so integers above two to the fifty-three, like some database or snowflake IDs, silently lose their last digits. The fix is to send large IDs as strings. Second, binary data: JSON has no byte type, so files go as Base64, which is about a third bigger. Third, the schema is optional, so the meaning of fields lives in code and documentation, and mistakes show up at run time. And field names are repeated in every record, which costs space. Still, JSON is readable and universal, so it is the right choice for public and browser APIs.',
    explanation:
      'চারটা: বড় সংখ্যা (2^53, string-এ পাঠাও), binary (Base64, +33%), ঐচ্ছিক schema, প্রতিটা record-এ নাম। শেষে বলো তবুও কোথায় JSON ঠিক।',
    followUp: 'How would you send a 64-bit ID to a browser safely?',
  },
  {
    id: 'protobuf',
    level: 'intermediate',
    question: 'How does Protocol Buffers make messages small, and what does a field tag do?',
    spokenAnswer:
      'Protobuf needs a schema, and each field in it has a number. On the wire there are no field names. Each field is a key, which packs the field number and a wire type into usually one byte, followed by the value. Integers use varints, so small numbers take one or two bytes, and strings have a length prefix. Fields with default values are not written at all. The field tag is the identity of the field: you can rename a field freely, because the name never goes on the wire, and old code can skip a tag it does not know because the wire type tells it how many bytes to skip. But you must never change or reuse a tag number.',
    explanation:
      'Key = number + wire type, varint, length prefix, default লেখা হয় না। তারপর tag-এর ভূমিকা: নাম বদলানো নিরাপদ, অচেনা tag বাদ দেওয়া যায়, number কখনো বদলাবে না।',
    followUp: 'Why was the required keyword removed in proto3?',
  },
  {
    id: 'avro',
    level: 'advanced',
    question: 'How is Avro different from Protocol Buffers?',
    spokenAnswer:
      'Avro also uses a schema, but the schema has no field numbers, and the encoded bytes contain only the values, one after another in schema order. So you cannot decode Avro without the exact schema that wrote it, the writer’s schema. When reading, the library takes the writer’s schema and the reader’s schema, which is what the code expects, and matches fields by name: fields the reader does not know are skipped, and fields the writer did not have are filled with the reader’s default. That is why every field you add or remove must have a default. Because there are no hand-assigned numbers, Avro works well with schemas generated automatically, for example from database tables, and in big files where the schema is stored once in the header.',
    explanation:
      'মূল পার্থক্য: number নেই, শুধু মান, তাই writer’s schema লাগবেই। পড়ার সময় নাম মিলিয়ে resolution আর default। কোথায় ভালো: নিজে থেকে বানানো schema, বড় file।',
    followUp: 'How does the reader find the writer’s schema in a database or in Kafka?',
  },
  {
    id: 'bson',
    level: 'intermediate',
    question: 'MongoDB stores BSON. Is BSON just a smaller JSON?',
    spokenAnswer:
      'Not really. BSON is a binary JSON-like format, but its goal is speed of traversal and richer types, not size. It adds types JSON lacks, like 32 and 64-bit integers, dates, binary data, decimal and ObjectId, and it stores lengths so the database can skip over fields and subdocuments without parsing them. Field names are still stored in every document, and arrays are stored as documents with keys "0", "1" and so on. For a small record it can even be bigger than JSON: our product is 69 bytes as JSON and 84 as BSON. That is one reason short field names matter a little in very large MongoDB collections.',
    explanation:
      'BSON-এর লক্ষ্য গতি আর বাড়তি type, আকার না। নাম থাকে, array-ও key সহ; তাই ছোট record-এ JSON-এর চেয়েও বড় হতে পারে (69 বনাম 84)।',
    followUp: 'Would you shorten field names in MongoDB to save space? What is the cost?',
  },
  {
    id: 'choose',
    level: 'advanced',
    question: 'Which encoding would you choose for a public API, internal service calls and an event pipeline?',
    spokenAnswer:
      'For a public or browser API, JSON, because everyone can read and debug it, and size rarely matters compared to agreement between organizations. I would still send large IDs as strings and keep files out of the JSON. For internal service calls I would use Protobuf with gRPC: small messages, generated typed clients and clear rules for evolution with field numbers. For an event pipeline or data lake I would use a schema-based binary format too, either Protobuf or Avro, with a schema registry so every message can be decoded and schema changes are checked for compatibility. Avro is a strong fit when schemas are generated from database tables.',
    explanation:
      'তিন জায়গা, তিন উত্তর, প্রতিটার কারণসহ। বাইরে JSON, ভেতরে Protobuf, event আর বড় data-য় schema-ভিত্তিক binary আর registry।',
    followUp: 'What problems appear if you skip the schema registry?',
  },
];
