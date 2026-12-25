import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l05-http2-http3',
  module: 'm02',
  title: 'HTTP/2 আর HTTP/3',
  summary: 'HTTP/1.1-এর সীমা কীভাবে ভাঙা হলো: HTTP/2-এর binary frame, এক connection-এ অনেক stream (multiplexing) আর HPACK header compression; তবু TCP-র head-of-line blocking কেন থেকে যায়; HTTP/3 কীভাবে QUIC আর UDP দিয়ে আলাদা stream, কম handshake আর network বদলেও টিকে থাকা connection দেয়; আর তোমার app-এ এগুলো আসলে কে চালায়।',
  level: 'intermediate',
  prerequisites: ['m02-l04-http-basics'],
  recall: [
    { label: 'HTTP/1.1-এ এক সময়ে একটা request', lesson: 'm02-l04-http-basics', section: '6. HTTP/1.1 আর connection: এক সময়ে একটা' },
  ],
  minutes: 16,
  hasVideo: false,
};
