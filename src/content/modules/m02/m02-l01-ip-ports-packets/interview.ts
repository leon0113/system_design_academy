import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'ip-port',
    level: 'beginner',
    question: 'What is the difference between an IP address and a port?',
    spokenAnswer:
      'An IP address identifies a machine on the network, like a building address. A port identifies a specific program on that machine, like a flat number. So a connection to 203.0.113.10 on port 443 reaches the machine at that address and, inside it, the program listening on 443, usually the HTTPS server. Many programs share one IP and are told apart by their ports.',
    explanation:
      'বাড়ি আর ফ্ল্যাটের তুলনাটা ছোট আর পরিষ্কার। একটা উদাহরণ port বলো: 443 HTTPS, 5432 PostgreSQL।',
    followUp: 'How does the server tell apart thousands of clients connected to the same port?',
  },
  {
    id: 'four-tuple',
    level: 'intermediate',
    question: 'Thousands of users connect to port 443 on the same server. How are their connections kept apart?',
    spokenAnswer:
      'Each connection is identified by four values: the client IP, the client port, the server IP and the server port. The server side is the same for everyone, but each client uses its own address and a temporary port that its operating system picks. So every connection has a unique combination, and the server can keep thousands of them open on the same port.',
    explanation:
      'চারটা সংখ্যার কথা বলো, আর client-এর দিকের অস্থায়ী port-এর কথা। Lesson-এর code-এ তিনটা connection-এর আলাদা port দেখেছ।',
    followUp: 'What limits how many connections one client machine can open to the same server port?',
  },
  {
    id: 'private-public',
    level: 'beginner',
    question: 'Why do servers in a cloud network use private IP addresses?',
    spokenAnswer:
      'Private addresses are not reachable from the internet, so the database and app servers are not exposed directly. Only the load balancer has a public address. It also saves scarce public IPv4 addresses, and traffic inside the private network stays inside the provider’s network, which is usually faster and cheaper. Firewall rules then allow specific subnets, like the app servers’ range, to reach the database port.',
    explanation:
      'নিরাপত্তা, public ঠিকানা বাঁচানো, আর firewall-এ subnet দিয়ে নিয়ম, এই তিনটা বলো। M01-এর আলাদা database-এর setup-এর সাথে মেলাও।',
    followUp: 'How does a server with only a private IP download updates from the internet?',
  },
  {
    id: 'packets',
    level: 'beginner',
    question: 'What happens to a 1 MB response when it is sent over the network?',
    spokenAnswer:
      'It is split into packets. A typical link carries at most about fifteen hundred bytes per packet, and after the IP and TCP headers roughly fourteen hundred and sixty bytes of data fit, so 1 MB becomes around seven hundred packets. Each packet carries the source and destination address and port. Routers forward them independently, so they can take different paths, arrive out of order or get lost. The receiving side’s TCP puts them back in order and asks for missing ones again.',
    explanation:
      'হিসাবটা মুখে করো (1,000,000 ÷ 1,460 ≈ 685), তারপর বলো IP কোনো কথা দেয় না আর TCP ঠিক করে।',
    followUp: 'Why is a large number of small requests often slower than one bigger request?',
  },
  {
    id: 'nat',
    level: 'intermediate',
    question: 'What is NAT, and what side effect does it have for application design?',
    spokenAnswer:
      'Network Address Translation lets many devices with private addresses share one public IP. The router rewrites the source address and port of outgoing packets and keeps a table to send replies back to the right device. The side effect is that devices behind NAT can open connections outward, but nobody outside can start a connection to them. That is why phones and browsers always connect to servers, and why peer-to-peer features like video calls need extra techniques to get through.',
    explanation:
      'NAT-এর কাজ আর তার ফল: বাইরে থেকে connection শুরু করা যায় না। এই কারণেই server push-এর জন্য WebSocket আর video call-এর জন্য WebRTC-র বাড়তি কৌশল লাগে (M08)।',
    followUp: 'How does a chat app deliver a new message to a phone behind NAT?',
  },
  {
    id: 'listen',
    level: 'advanced',
    question: 'Your Node.js app works on your laptop but nobody can reach it after you deploy it in a container. How would you debug it?',
    spokenAnswer:
      'I would follow the packet. First, is the app listening on the right address and port? If it listens on 127.0.0.1, only the container itself can reach it; it should listen on 0.0.0.0. Second, is the container port published or exposed to the host or the cluster? Third, does the firewall or security group allow that port from the load balancer’s subnet? Fourth, does the load balancer’s health check point to the right port and path? A connection refused error points to nothing listening, while a timeout points to a firewall dropping the packets.',
    explanation:
      'স্তরে স্তরে খোঁজো: app কোথায় শুনছে → container-এর port → firewall → load balancer। Refused আর timeout-এর পার্থক্য M01-এর আলাদা database-এর lesson-এ দেখেছ।',
    followUp: 'Which command-line tools would you use to check each step?',
  },
];
