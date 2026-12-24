import type { LessonMeta } from '../../../../lib/content-types.ts';

export const meta: LessonMeta = {
  id: 'm01-l09-back-of-envelope',
  module: 'm01',
  title: 'Back-of-the-envelope Estimation',
  summary: 'User-এর সংখ্যা থেকে ধাপে ধাপে QPS, peak QPS, storage, bandwidth, cache আর server-এর সংখ্যায় পৌঁছানো; অনুমান লিখে রাখা, গোল করা, একক লেখা, আর কোন সংখ্যা design বদলে দেয় তা চেনা।',
  level: 'intermediate',
  prerequisites: ['m01-l08-estimation-numbers', 'm01-l06-availability-nines'],
  recall: [
    { label: 'KB, MB, GB আর 10-এর ঘাত', lesson: 'm01-l08-estimation-numbers', section: '1. Bit, byte আর 2-এর ঘাত' },
    { label: 'Bandwidth আর bit-byte রূপান্তর', lesson: 'm01-l08-estimation-numbers', section: '6. যে সংখ্যাগুলো হিসাব করে বের করা যায়' },
    { label: 'পাশাপাশি copy কেন availability বাড়ায়', lesson: 'm01-l06-availability-nines', section: '5. পাশাপাশি copy: availability বাড়ে' },
  ],
  minutes: 20,
  hasVideo: false,
};
