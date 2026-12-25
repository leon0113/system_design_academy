import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l03-rpc-grpc',
  module: 'm03',
  title: 'RPC আর gRPC',
  summary: 'Service থেকে service-এ কথা বলা: RPC কী, আর network call কেন কখনো local function-এর মতো না (location transparency-র ভুল); timeout মানে অজানা ফল, retry আর duplicate, request_id; gRPC: .proto চুক্তি, code generation, Protocol Buffers, HTTP/2; চার রকম call আর streaming; deadline, status code, metadata; chatty call বনাম batch; gRPC-র load balancing (L4 বনাম L7); browser আর gRPC-Web; RPC-তে API বদলানো; কখন REST, কখন gRPC।',
  level: 'intermediate',
  prerequisites: ['m03-l01-rest-api'],
  recall: [
    { label: 'SOAP আর কাজের নামে endpoint', lesson: 'm03-l01-rest-api', section: '12. REST-এর আগে আর পাশে: SOAP আর কাজের নামে endpoint' },
    { label: 'OpenAPI: চুক্তি', lesson: 'm03-l01-rest-api', section: '13. OpenAPI: চুক্তি লিখে রাখা' },
  ],
  minutes: 16,
  hasVideo: false,
};
