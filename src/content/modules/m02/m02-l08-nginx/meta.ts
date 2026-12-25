import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm02-l08-nginx',
  module: 'm02',
  title: 'Nginx হাতে-কলমে',
  summary: 'Nginx কীভাবে কাজ করে (master, worker, event loop) আর কেন এত connection সামলায়; config-এর গঠন: http, server, location; location বাছাইয়ের নিয়ম; proxy_pass আর শেষের slash-এর ফাঁদ; React build-এর static file, try_files, gzip আর cache header; TLS, HTTP/2, HTTP থেকে HTTPS আর HSTS; rate limit, body-র সীমা, timeout, streaming আর WebSocket; আসল Nginx চালিয়ে মাপা 413, 429, 502, 504; আর nginx -t, reload, log।',
  level: 'intermediate',
  prerequisites: ['m02-l07-forward-reverse-proxy'],
  recall: [
    { label: 'Reverse proxy কী কী করে', lesson: 'm02-l07-forward-reverse-proxy', section: '3. Reverse proxy: server-এর পক্ষে' },
    { label: '502 আর 504-এর পার্থক্য', lesson: 'm02-l07-forward-reverse-proxy', section: '6. Proxy-র দুই error: 502 আর 504' },
    { label: 'X-Forwarded-For আর কাকে বিশ্বাস', lesson: 'm02-l07-forward-reverse-proxy', section: '5. App-এর চোখে client কে: X-Forwarded-For' },
  ],
  minutes: 16,
  hasVideo: false,
};
