import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l04-http-basics',
  module: 'm02',
  title: 'HTTP/1.1: Method, Status, Header',
  summary: 'TCP-র নলের ভেতরে browser আর server কোন ভাষায় কথা বলে: request line, header, body; GET, POST, PUT, PATCH, DELETE আর safe ও idempotent-এর মানে; 2xx থেকে 5xx status code আর কে কোনটা দেয়; Host, Content-Type, Authorization-এর মতো header; আর HTTP/1.1-এ এক connection-এ এক সময়ে একটা request-এর সীমা।',
  level: 'beginner',
  prerequisites: ['m02-l03-tcp-udp'],
  recall: [
    { label: 'TCP byte stream আর framing', lesson: 'm02-l03-tcp-udp', section: '1. TCP কী কথা দেয়, আর কী দেয় না' },
    { label: 'Keep-alive', lesson: 'm02-l03-tcp-udp', section: '9. বাস্তবে: connection একটা দামি জিনিস' },
  ],
  minutes: 16,
  hasVideo: false,
};
