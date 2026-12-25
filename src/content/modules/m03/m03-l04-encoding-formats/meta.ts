import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l04-encoding-formats',
  module: 'm03',
  title: 'Encoding: JSON থেকে Protocol Buffers আর Avro',
  summary: 'Memory-র object থেকে byte আর ফেরত (encoding, decoding); ভাষার নিজস্ব format (pickle, v8.serialize) আর তাদের বিপদ; JSON, XML, CSV-র ফাঁদ: বড় সংখ্যা, Base64, ঐচ্ছিক schema; binary JSON: MessagePack আর MongoDB-র BSON; Protocol Buffers আর Thrift byte ধরে ধরে: field tag, varint, length; field tag দিয়ে নিরাপদ বদল; Avro: শুধু মান, writer’s আর reader’s schema, default; কোন কাজে কোন format।',
  level: 'intermediate',
  prerequisites: ['m03-l03-rpc-grpc'],
  recall: [
    { label: 'Protobuf-এর message', lesson: 'm03-l03-rpc-grpc', section: '6. Message দেখতে কেমন: Protocol Buffers' },
    { label: 'RPC-তে API বদলানো', lesson: 'm03-l03-rpc-grpc', section: '13. RPC-তে API বদলানো' },
  ],
  minutes: 16,
  hasVideo: false,
};
