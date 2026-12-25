import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm03-l05-schema-evolution',
  module: 'm03',
  title: 'Schema Evolution: Backward আর Forward Compatibility',
  summary: 'পুরোনো আর নতুন code, পুরোনো আর নতুন data কেন একসাথে থাকে (rolling upgrade, mobile app, database); backward আর forward compatibility, আর কোন পথে data গেলে কোনটা লাগে; কোন বদল কোন দিকে ভাঙে আর তাহলে কে আগে deploy হবে; পুরোনো code নতুন record লিখলে field হারানো; data outlives code: migration, lazy upgrade, schemaVersion; expand আর contract; schema registry আর message-এর schema id; schema-র লাভ আর CI-তে compatibility check; archive।',
  level: 'intermediate',
  prerequisites: ['m03-l04-encoding-formats'],
  recall: [
    { label: 'Field tag আর নিরাপদ বদল', lesson: 'm03-l04-encoding-formats', section: '6. Field tag আর নিরাপদ বদল' },
    { label: 'Writer’s আর reader’s schema', lesson: 'm03-l04-encoding-formats', section: '8. Writer’s schema আর reader’s schema' },
  ],
  minutes: 16,
  hasVideo: false,
};
