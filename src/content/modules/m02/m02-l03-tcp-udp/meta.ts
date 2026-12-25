import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l03-tcp-udp',
  module: 'm02',
  title: 'TCP আর UDP',
  summary: 'হারানো আর ওলটপালট packet থেকে TCP কীভাবে নির্ভরযোগ্য byte stream বানায়: handshake, sequence number, ACK, আবার পাঠানো, flow আর congestion control, আর এর দাম। UDP কখন ভালো, TCP-র ACK কেন app-এর সাফল্য না, আর connection বারবার ব্যবহার কেন জরুরি।',
  level: 'beginner',
  prerequisites: ['m02-l01-ip-ports-packets'],
  recall: [
    { label: 'Packet আর MTU', lesson: 'm02-l01-ip-ports-packets', section: '5. Packet: data-র টুকরা' },
    { label: 'IP কোনো কথা দেয় না', lesson: 'm02-l01-ip-ports-packets', section: '6. Router: ধাপে ধাপে পাঠানো' },
  ],
  minutes: 16,
  hasVideo: false,
};
