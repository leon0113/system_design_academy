import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'when',
    level: 'beginner',
    question: 'When does an API need versioning?',
    spokenAnswer:
      'When you cannot upgrade all clients at the same time as the server. If my web app and server deploy together, I just keep changes compatible during the deploy. But mobile apps stay on old versions for months, and partners or public API users upgrade on their own schedule, maybe never. For those clients most changes should still be compatible: adding fields, adding optional parameters, adding endpoints. A new version is only needed for a breaking change I cannot avoid, and then I must run the old and new versions side by side for a while.',
    explanation:
      'মূল শর্ত: client-কে তুমি নিয়ন্ত্রণ করো না। আগে compatible বদল; version শুধু এড়ানো যায় না এমন ভাঙা বদলে।',
    followUp: 'Give examples of changes that look safe but break clients.',
  },
  {
    id: 'breaking',
    level: 'intermediate',
    question: 'What counts as a breaking change in a REST API?',
    spokenAnswer:
      'Anything an existing client relies on that changes. Obvious ones are removing or renaming a field, changing its type, making an optional parameter required, or removing an endpoint. Less obvious ones are behavioural: changing a default sort or page size, tightening validation, returning a different status code for the same error, or adding a new enum value that clients switch on exhaustively. Even a bug fix can break someone who depended on the old behaviour; with enough users, any observable behaviour becomes part of the contract. Adding fields and optional parameters is usually safe, as long as clients ignore unknown fields.',
    explanation:
      'স্পষ্ট (নাম, type, বাধ্যতামূলক) আর লুকানো (default, validation, status, enum, bug fix)। নিরাপদ: যোগ করা।',
    followUp: 'How would you find out which clients depend on a behaviour before changing it?',
  },
  {
    id: 'where',
    level: 'intermediate',
    question: 'URL versioning or header versioning?',
    spokenAnswer:
      'URL versioning, like slash v1 and slash v2, is the most visible: you can see it in logs, test it in a browser, route it easily in a gateway, and caches work without extra care because the URL differs. The downside is that a version applies to the whole API and the URL of a resource changes between versions. Header versioning, with a custom header or a vendor media type in Accept, keeps URLs stable and can version per request, but it is less visible, harder to test by hand, and you must send Vary so caches keep separate copies. A third option is to pin a version to the API key on the server, as Stripe does with dated versions, so clients get a stable API without sending anything. For most teams I would choose the URL for major versions.',
    explanation:
      'URL: চোখে পড়ে, cache নিয়ে বাড়তি ভাবনা নেই, gateway-তে route; কিন্তু পুরো API-র version। Header: URL স্থির, কিন্তু Vary আর কম দৃশ্যমান। Key-তে বাঁধা তারিখ: client কিছু পাঠায় না।',
    followUp: 'What does a vendor media type look like?',
  },
  {
    id: 'implement',
    level: 'advanced',
    question: 'How would you implement several live API versions without duplicating the codebase?',
    spokenAnswer:
      'I keep one core implementation that only knows the latest model. Each breaking change is described once as a small transformation that converts the latest response back to the shape before that change, and for requests, converts an old request forward. When a request comes in, I resolve the client’s version from the URL, a header or the API key, and then apply the transformations from newest back to that version. Each transformation is small and unit tested, the business logic is not duplicated, and retiring a version means deleting its transformations. This is roughly how Stripe describes its dated versioning.',
    explanation:
      'এক core, প্রতিটা breaking change-এর একটা ছোট ফেরানো ধাপ, version ঠিক করে সর্বশেষ থেকে পেছনে ধাপ চালানো। পুরোনো version বন্ধ মানে কয়েকটা function মোছা।',
    followUp: 'What changes cannot be expressed as a response transformation?',
  },
  {
    id: 'deprecate',
    level: 'intermediate',
    question: 'How do you retire an old API version safely?',
    spokenAnswer:
      'First I announce a timeline: deprecated from one date, removed on a later date, with months in between for public APIs. From the deprecation date I add a Deprecation header and a Sunset header with the removal date, and a link to the successor version, so client developers can detect it automatically. I log usage per version and per API key, so I know exactly who still calls it, and I contact the biggest users directly. Some teams run short planned brownouts, turning the old version off for an hour, to get attention. On the sunset date the old version returns 410 Gone with a clear message pointing to the new version.',
    explanation:
      'ঘোষণা, header (Deprecation, Sunset, successor link), কে ব্যবহার করে মাপা আর সরাসরি জানানো, দরকারে brownout, শেষে 410।',
    followUp: 'What would you do about a large customer who has not migrated by the sunset date?',
  },
  {
    id: 'other',
    level: 'advanced',
    question: 'How is versioning handled in GraphQL and gRPC?',
    spokenAnswer:
      'In GraphQL the common approach is no version numbers. Clients select fields, so adding fields is safe, and old fields are marked with the deprecated directive, monitored, and removed when no one queries them. Some large APIs still publish dated releases. In gRPC, Protocol Buffers rules give a lot of compatibility: new fields with new numbers, never reuse numbers. For a real breaking change, you create a new package version, like shop dot v2, and serve both services side by side until clients move, often from the same server.',
    explanation:
      'GraphQL: field যোগ আর @deprecated, ব্যবহার মেপে সরানো। gRPC: protobuf-এর নিয়ম, ভাঙা বদলে shop.v2 package, দুটো পাশাপাশি।',
    followUp: 'How do you know who uses a deprecated GraphQL field?',
  },
];
