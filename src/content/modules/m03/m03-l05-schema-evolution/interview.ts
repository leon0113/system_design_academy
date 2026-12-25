import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What are backward and forward compatibility?',
    spokenAnswer:
      'Backward compatibility means newer code can read data written by older code. Forward compatibility means older code can read data written by newer code, ignoring the parts it does not understand. We need both because old and new versions run at the same time: during a rolling deploy some servers are upgraded and some are not, mobile users update late, and a database keeps data written years ago. Backward is usually easier, because when you write the new code you know the old format. Forward is harder, because the old code had to be written to tolerate changes it could not know about.',
    explanation:
      'দুটো সংজ্ঞা, কেন একসাথে চলে (rolling deploy, mobile, database), আর কেন forward কঠিন।',
    followUp: 'Which one do you need for data stored in a database?',
  },
  {
    id: 'dataflow',
    level: 'intermediate',
    question: 'Which compatibility do you need for databases, service calls and message queues?',
    spokenAnswer:
      'It depends on who writes and who reads. In a database, the reader is often a future version of the writer, so you need backward compatibility; and during a rolling deploy old instances read rows written by new ones, so you need forward compatibility too. For service calls, servers are usually upgraded before clients, so the new server must accept old requests, which is backward compatibility for requests, and old clients must handle new responses, which is forward compatibility for responses. For message queues, producers and consumers are deployed independently and old messages stay in the queue, so in practice you want both, which is what a FULL compatibility mode enforces.',
    explanation:
      'তিনটা পথ, প্রতিটায় কে লেখে আর কে পড়ে, সেখান থেকে কোন দিক লাগে।',
    followUp: 'Who should be upgraded first if a change is only backward compatible?',
  },
  {
    id: 'lost-field',
    level: 'intermediate',
    question: 'How can a field be lost even when the encoding format supports unknown fields?',
    spokenAnswer:
      'The format may keep unknown fields, but the application often does not. Old code reads a record into its own model class, which has only the fields it knows. It changes one value and writes the whole object back, so the new field that newer code wrote is silently dropped. Some libraries also drop unknown fields when they re-encode. The fixes are to update only the fields you own, like a MongoDB $set or an SQL UPDATE of one column, or to carry unknown fields through, and to test this behaviour of your library. For messages that services read, change and pass on, update those services to the new schema first.',
    explanation:
      'কারণ: model class আর পুরো document replace। উপায়: শুধু নিজের field বদলাও, অচেনা field রেখে দাও, library test করো, আর যারা পড়ে-বদলে-লেখে তাদের আগে update।',
    followUp: 'How would you write a test that catches this?',
  },
  {
    id: 'outlives',
    level: 'intermediate',
    question: 'Your MongoDB collection has documents in three different shapes from the last five years. How do you handle it?',
    spokenAnswer:
      'Data outlives code, so the code must read every shape that still exists. I would add a schemaVersion field and write one upgrade function per version step, applied on read, so the rest of the code only sees the latest shape. Writes always use the latest version, so documents get upgraded lazily as they are touched. If old shapes slow us down or complicate queries and indexes, I would run a background migration in small batches, then remove the old upgrade steps once no old versions remain. For SQL I would prefer changes that need no rewrite, like adding a nullable column.',
    explanation:
      'schemaVersion, পড়ার সময় upgrade, লেখার সময় সবসময় নতুন আকার, দরকার হলে পেছনে ধীরে migration, তারপর পুরোনো code সরানো।',
    followUp: 'What can go wrong with a big one-time migration on a live system?',
  },
  {
    id: 'registry',
    level: 'advanced',
    question: 'What is a schema registry and why use one with Kafka?',
    spokenAnswer:
      'With Avro or Protobuf in a queue, a consumer needs the writer’s schema to decode a message, but you do not want to send the full schema with every message. A schema registry stores every version of every schema with an ID. The producer registers its schema and puts the ID at the start of each message, in the common Confluent format a magic byte and a four-byte ID. The consumer looks up the ID once and caches the schema. Just as important, the registry checks every new version against the previous ones using a compatibility mode, like backward, forward or full, and rejects breaking changes before they reach production. That also documents all versions in one place.',
    explanation:
      'কেন লাগে (writer’s schema), কীভাবে কাজ করে (id message-এ, consumer খোঁজে আর cache করে), আর বড় লাভ (deploy-এর আগে compatibility যাচাই)।',
    followUp: 'If the registry uses backward mode, should you upgrade producers or consumers first?',
  },
  {
    id: 'breaking',
    level: 'advanced',
    question: 'How do you make a change that is not compatible in either direction, like renaming a JSON field or changing its type?',
    spokenAnswer:
      'I would not do it in one step. I would use expand and contract. First expand: add the new field and have writers write both the old and the new one. Then backfill old records with the new field. Then move readers to the new field. When no reader uses the old field, which I verify with logs or metrics, writers stop writing it, and finally I remove it and reserve the name or number. Each step is compatible on its own, so at no point does any running version break, and each step can be rolled back.',
    explanation:
      'এক ধাপে না: যোগ (দুটোই লেখো), পুরোনো data ভরো, reader সরাও, যাচাই করো, তারপর পুরোনোটা সরাও। প্রতিটা ধাপ নিজে compatible।',
    followUp: 'How long would you keep both fields for a mobile API?',
  },
];
