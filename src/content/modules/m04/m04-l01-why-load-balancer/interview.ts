import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what',
    level: 'beginner',
    question: 'What is a load balancer and why do we need one?',
    spokenAnswer:
      'A load balancer sits in front of several copies of a service and spreads incoming requests across them. Clients only know one address, the load balancer, and the servers behind it usually have private IPs. It gives us three things: more capacity, because we can add servers to the pool; availability, because it stops sending traffic to a server that fails; and flexibility, because we can add, remove or upgrade servers without clients noticing. It is what makes horizontal scaling of stateless servers practical.',
    explanation:
      'কয়েকটা copy-র সামনে বসে request ভাগ করে। Client একটা ঠিকানা জানে। লাভ: capacity, মরা server বাদ, client না জেনে server বদল।',
    followUp: 'Why can you not just put all server IPs in DNS?',
  },
  {
    id: 'dns',
    level: 'beginner',
    question: 'What are the limits of DNS round robin compared with a load balancer?',
    spokenAnswer:
      'DNS round robin returns several IPs and rotates their order, so clients spread out roughly. But answers are cached by resolvers and devices for the TTL, so when a server dies its IP keeps getting traffic until someone removes it and the caches expire, which can be minutes. The split is uneven because one big ISP resolver can hand the same answer to thousands of users. And plain DNS has no idea about server health or load. DNS is great for choosing a region or a load balancer, but inside a region a load balancer decides per request.',
    explanation:
      'Cache আর TTL: মরা server-এ মিনিট ধরে traffic। Resolver আকারে অসমান। স্বাস্থ্য জানে না। DNS region বাছে, load balancer server।',
    followUp: 'Would a very low TTL fix this?',
  },
  {
    id: 'spof',
    level: 'intermediate',
    question: 'Is the load balancer itself a single point of failure? How do you handle that?',
    spokenAnswer:
      'It can be, if it is one machine. The usual answers are a pair of load balancers where a virtual IP moves to the standby when the active one fails, or a managed cloud load balancer, which the provider already runs on many machines across availability zones. On top of that, you can put load balancers in several regions and use DNS to choose between them. The key point is that redundancy has to exist at every layer, including the one that provides the redundancy for the layer below.',
    explanation:
      'একটা machine হলে হ্যাঁ। জোড়া আর ভাসমান IP, বা managed load balancer। দরকারে কয়েক region আর DNS।',
    followUp: 'How quickly can a virtual IP move to the standby?',
  },
  {
    id: 'capacity',
    level: 'intermediate',
    question: 'You have three servers behind a load balancer, each at 70% at peak. Is that safe?',
    spokenAnswer:
      'Not really. If one server fails, its traffic moves to the other two: 70 times 3 divided by 2 is 105% each, so the survivors overload and may fail too, which turns one failure into an outage. The load balancer moves traffic but does not create capacity. I would size the pool so it still fits under a safe limit, say 80%, with one server down. Here that means about four servers, or adding auto scaling with enough warm-up time.',
    explanation:
      'একটা মরলে বাকি দুটোয় 105%: পরপর ভেঙে পড়া। একটা কম থাকলেও নিরাপদ সীমার নিচে থাকে, এমনভাবে সংখ্যা ঠিক করো।',
    followUp: 'How does this calculation change across availability zones?',
  },
  {
    id: 'types',
    level: 'intermediate',
    question: 'What kinds of load balancers exist, and which would you pick for a small team?',
    spokenAnswer:
      'There are hardware appliances, software load balancers like Nginx, HAProxy or Envoy that you run yourself, and managed cloud load balancers like AWS Application and Network Load Balancers or Google Cloud Load Balancing. For a small team on a cloud, the managed one is usually the best choice: it is already redundant, scales itself and integrates with health checks and auto scaling, and you pay per hour and per traffic. Running Nginx or HAProxy yourself gives more control and can be cheaper on a single VPS, but then you own its availability.',
    explanation:
      'Hardware, নিজে চালানো software (Nginx, HAProxy, Envoy), আর cloud managed। ছোট দলের জন্য সাধারণত managed।',
    followUp: 'What does the load balancer need from the application to work well?',
  },
  {
    id: 'where',
    level: 'advanced',
    question: 'Where else, besides in front of web servers, do you find load balancing in a system?',
    spokenAnswer:
      'Almost every layer. DNS or anycast spreads users across regions. An edge or cloud load balancer spreads them across web or API servers. An internal load balancer or service discovery spreads calls between services, sometimes on the client side, like gRPC clients choosing a backend themselves, or in a service mesh sidecar. Database connections can be spread over read replicas. Even inside one machine, the operating system or Node cluster spreads connections across worker processes. The questions at each layer are the same: how to split, how to detect failures and how to avoid a single point of failure.',
    explanation:
      'প্রতিটা স্তরে: region (DNS, anycast), web server, service থেকে service, read replica, এমনকি এক machine-এর process।',
    followUp: 'What is client-side load balancing, and when is it better?',
  },
];
