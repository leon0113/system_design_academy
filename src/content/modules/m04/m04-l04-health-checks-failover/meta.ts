import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm04-l04-health-checks-failover',
  module: 'm04',
  title: 'Health Check আর Failover',
  summary: 'Server কত রকমে মরে আর load balancer-এর চোখে কেমন দেখায়; active health check (TCP বনাম HTTP, interval, timeout, পরপর ব্যর্থ আর সফলের সংখ্যা) আর টের পেতে কত সময়; flapping; passive check আর retry; /health-এ কী থাকবে: liveness, readiness, deep check-এর ফাঁদ আর fail open; failover-এর পরে বাকিদের ক্ষমতা; deploy-এ connection draining আর Node.js-এর graceful shutdown; load balancer-এর নিজের failover: জোড়া, floating IP, split brain।',
  level: 'beginner',
  prerequisites: ['m04-l03-lb-algorithms', 'm01-l13-single-point-of-failure'],
  recall: [
    { label: 'Least connections-এর ফাঁদ', lesson: 'm04-l03-lb-algorithms', section: '7. Least connections-এর তিনটা ফাঁদ' },
    { label: 'Failover-এর সময়', lesson: 'm01-l13-single-point-of-failure', section: '7. Failover-এর সময়' },
  ],
  minutes: 15,
  hasVideo: true,
};
