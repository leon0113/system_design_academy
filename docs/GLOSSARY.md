# Glossary

Fixed Bangla wording for each technical term. Lessons use exactly this wording on first use.
The term itself stays in English in lesson text. Add a row when a lesson introduces a new term.

| Term | এক লাইনে মানে | First taught in |
|---|---|---|
| Server | যে computer সবসময় চালু থেকে user-এর request নিয়ে উত্তর পাঠায়। | `m01-l01-one-server-app` |
| Request | Browser বা app থেকে server-এর কাছে পাঠানো একটা চাওয়া, যেমন "এই product-টার তথ্য দাও"। | `m01-l01-one-server-app` |
| Response | Request-এর উত্তরে server যা ফেরত পাঠায়। | `m01-l01-one-server-app` |
| Client | যে program server-এর কাছে request পাঠায়, যেমন browser বা mobile app। | `m01-l01-one-server-app` |
| IP Address | Internet-এ একটা machine-এর সংখ্যা দিয়ে লেখা ঠিকানা, যেমন 203.0.113.10। | `m01-l01-one-server-app` |
| DNS | যে ব্যবস্থা domain নাম (যেমন shop.example.com) থেকে server-এর IP address বের করে দেয়। | `m01-l01-one-server-app` |
| HTTP | Browser বা app আর server-এর মধ্যে request আর response পাঠানোর নিয়ম। | `m01-l01-one-server-app` |
| JSON | Key আর value দিয়ে data লেখার একটা text format; API সাধারণত এতেই উত্তর দেয়। | `m01-l01-one-server-app` |
| API | একটা program-এর কাছে কী চাওয়া যায় আর কীভাবে, তার নির্দিষ্ট দরজা; web-এ সাধারণত URL দিয়ে। | `m01-l01-one-server-app` |
| Database | যে software data disk-এ গুছিয়ে রাখে, যাতে পরে খুঁজে পাওয়া যায় আর restart-এও না হারায়। | `m01-l01-one-server-app` |
| Cache | দামি কাজের ফল কাছে জমিয়ে রাখা, যাতে পরের বার আবার না করতে হয়। | `m01-l01-one-server-app` |
| Search Index | Keyword দিয়ে খোঁজা বা নানা filter দ্রুত করার জন্য আগে থেকে সাজানো data। | `m01-l01-one-server-app` |
| Message Queue | এক process আরেক process-এর জন্য কাজের বার্তা রেখে যায়, অন্যজন পরে সময়মতো সেটা করে। | `m01-l01-one-server-app` |
| Batch Processing | জমে থাকা অনেক data একসাথে, নির্দিষ্ট সময় পরপর প্রক্রিয়া করা। | `m01-l01-one-server-app` |
| Functional Requirement | System কী করবে: user কোন কাজটা করতে পারবে, তার বর্ণনা। | `m01-l02-requirements` |
| Non-functional Requirement | System কাজটা কতটা ভালোভাবে করবে: কত দ্রুত, কত সময় চালু, কত load-এ, কত নিরাপদে। | `m01-l02-requirements` |
| Availability | মোট সময়ের কত ভাগ system ঠিকমতো কাজ করে। | `m01-l02-requirements` |
| Durability | একবার save হওয়া data হারাবে না, server বা disk নষ্ট হলেও। | `m01-l02-requirements` |
| Constraint | যে সীমা বদলানো যায় না, design-কে তার ভেতরেই থাকতে হয়, যেমন বাজেট, deadline বা বাধ্যতামূলক কোনো technology। | `m01-l02-requirements` |
| Reliability | কিছু অংশে গোলমাল হলেও system ঠিকমতো কাজ চালিয়ে যাওয়া। | `m01-l03-reliability` |
| Fault | System-এর একটা অংশ যেমন আচরণ করার কথা, তেমন না করা, যেমন একটা disk নষ্ট বা একটা service ধীর। | `m01-l03-reliability` |
| Failure | পুরো system customer-কে প্রয়োজনীয় সেবা দিতে না পারা। | `m01-l03-reliability` |
| Fault Tolerance | কিছু নির্দিষ্ট ধরনের fault ঘটলেও system-এর চালু থাকার ক্ষমতা। | `m01-l03-reliability` |
| MTTF | Mean Time To Failure: একটা যন্ত্র গড়ে কতদিন চলার পর নষ্ট হয়। | `m01-l03-reliability` |
| Rolling Upgrade | একবারে একটা machine update করা, যাতে বাকিগুলো চালু থেকে কাজ চালিয়ে যায়। | `m01-l03-reliability` |
| Cascading Failure | একটা অংশের ছোট fault অন্য অংশে fault ঘটায়, সেটা আরেকটায়, এভাবে ছড়িয়ে পুরো system বসে যায়। | `m01-l03-reliability` |
| Chaos Engineering | ইচ্ছা করে, নিয়ন্ত্রিতভাবে fault ঘটিয়ে দেখা system সত্যিই তা সামলাতে পারে কি না। | `m01-l03-reliability` |
| Latency | একটা request পাঠানো থেকে উত্তর পাওয়া পর্যন্ত কত সময় লাগল। | `m01-l05-latency-throughput-percentiles` |
| Throughput | System প্রতি সেকেন্ডে কতগুলো কাজ শেষ করতে পারে। | `m01-l05-latency-throughput-percentiles` |
| QPS | Queries Per Second: প্রতি সেকেন্ডে কতগুলো request আসছে। | `m01-l04-describing-load` |
| vCPU | Cloud machine-এর একটা virtual CPU core; সাধারণত machine-এর size এই সংখ্যা দিয়ে বলা হয়। | `m01-l11-vertical-horizontal-scaling` |
| Capacity | একটা machine বা system ঠিকঠাক latency রেখে প্রতি সেকেন্ডে সর্বোচ্চ কতগুলো request সামলাতে পারে। | `m01-l11-vertical-horizontal-scaling` |
| Bottleneck | System-এর যে অংশ সবার আগে ভরে যায় আর পুরো system-এর গতি আটকে দেয়। | `m01-l11-vertical-horizontal-scaling` |
| Utilization | একটা machine তার capacity-র কত ভাগ ব্যবহার করছে। | `m01-l05-latency-throughput-percentiles` |
| Vertical Scaling | একটা machine-এর CPU, RAM বা disk বাড়িয়ে তাকে আরও কাজ নেওয়ার মতো করা। | `m01-l11-vertical-horizontal-scaling` |
| Single Point of Failure | যে একটা অংশ বন্ধ হলে পুরো system বন্ধ হয়ে যায়। | `m01-l11-vertical-horizontal-scaling` |
| Horizontal Scaling | একই রকম আরও machine যোগ করে কাজ তাদের মধ্যে ভাগ করে দেওয়া। | `m01-l11-vertical-horizontal-scaling` |
| Load Balancer | যে component আসা request-গুলো কয়েকটা server-এর মধ্যে ভাগ করে দেয়। | `m01-l11-vertical-horizontal-scaling` |
| Shared-nothing Architecture | প্রতিটা machine-এর নিজের CPU, RAM আর disk; machine-গুলো শুধু network দিয়ে কথা বলে। | `m01-l11-vertical-horizontal-scaling` |
| Failover | একটা machine বন্ধ হলে তার কাজ আরেকটা machine-এ চলে যাওয়া। | `m01-l11-vertical-horizontal-scaling` |
| Stateless | যে server নিজের কাছে user-এর কোনো data রাখে না, তাই যেকোনো copy যেকোনো request নিতে পারে। | `m01-l11-vertical-horizontal-scaling` |
| Elastic Scaling | Load দেখে system নিজে থেকেই machine যোগ করে বা কমায়। | `m01-l11-vertical-horizontal-scaling` |
| Headroom | Capacity-র যে অংশ ইচ্ছা করে খালি রাখা হয়, হঠাৎ বাড়তি traffic বা failure সামলাতে। | `m01-l11-vertical-horizontal-scaling` |
| N+1 Redundancy | যতগুলো machine দরকার, তার চেয়ে একটা বেশি রাখা, যাতে একটা বন্ধ হলেও চলে। | `m01-l11-vertical-horizontal-scaling` |
| Scalability | Load বাড়লে system-কে কীভাবে চালু আর দ্রুত রাখা যাবে, সেই সামর্থ্য আর পরিকল্পনা। | `m01-l04-describing-load` |
| Load Parameter | যে সংখ্যা দিয়ে তোমার system-এর ওপর চাপ মাপা হয়, যেমন প্রতি সেকেন্ডে request বা read আর write-এর অনুপাত। | `m01-l04-describing-load` |
| Peak Load | সবচেয়ে ব্যস্ত সময়ের load, যেমন Eid-এর রাতের সবচেয়ে ব্যস্ত ঘণ্টা; গড়ের চেয়ে অনেক বেশি হতে পারে। | `m01-l04-describing-load` |
| Read:Write Ratio | একটা লেখার বিপরীতে কতবার পড়া হয়, তার অনুপাত। | `m01-l04-describing-load` |
| Fan-out | একটা কাজ থেকে অনেকগুলো কাজ তৈরি হওয়া, যেমন একটা post থেকে হাজার follower-এর feed-এ হাজারটা write। | `m01-l04-describing-load` |
| Service Time | Server আসলে request-এর কাজ করতে যে সময় নেয়, অপেক্ষা আর network বাদে। | `m01-l05-latency-throughput-percentiles` |
| Queueing Delay | Server ব্যস্ত থাকায় request লাইনে দাঁড়িয়ে যে সময় নষ্ট করে। | `m01-l05-latency-throughput-percentiles` |
| Percentile | সব মান ছোট থেকে বড় সাজালে যে সীমার নিচে নির্দিষ্ট শতাংশ মান থাকে; যেমন p95-এর নিচে 95%। | `m01-l05-latency-throughput-percentiles` |
| Median | সাজানো তালিকার ঠিক মাঝের মান; অর্ধেক এর কম, অর্ধেক বেশি। একে p50-ও বলে। | `m01-l05-latency-throughput-percentiles` |
| Tail Latency | সবচেয়ে ধীর কয়েক শতাংশ request-এর সময়, যেমন p99 বা p99.9। | `m01-l05-latency-throughput-percentiles` |
| Head-of-line Blocking | লাইনের সামনের ধীর কাজ পেছনের দ্রুত কাজগুলোকেও আটকে রাখা। | `m01-l05-latency-throughput-percentiles` |
| Tail Latency Amplification | একটা request-এ অনেকগুলো backend call লাগলে, যেকোনো একটা ধীর হলেই পুরোটা ধীর হওয়ায় ধীর request-এর ভাগ বেড়ে যাওয়া। | `m01-l05-latency-throughput-percentiles` |
| Histogram | মানগুলোকে কয়েকটা ঘরে ভাগ করে প্রতিটা ঘরে কয়টা পড়ল তা গোনা, যেমন "0-50 ms: 900টা request"। | `m01-l05-latency-throughput-percentiles` |
| Downtime | যে সময় system customer-কে সেবা দিতে পারে না। | `m01-l06-availability-nines` |
| Redundancy | একই কাজের জন্য বাড়তি copy রাখা, যাতে একটা বন্ধ হলেও আরেকটা কাজ চালায়। | `m01-l06-availability-nines` |
| MTBF | Mean Time Between Failures: দুটো বন্ধ হওয়ার মাঝে system গড়ে কতক্ষণ চলে। | `m01-l06-availability-nines` |
| MTTR | Mean Time To Recovery: বন্ধ হওয়ার পর আবার চালু হতে গড়ে কত সময় লাগে। | `m01-l06-availability-nines` |
| Health Check | নিয়মিত একটা ছোট request পাঠিয়ে দেখা, একটা server কাজ করার মতো অবস্থায় আছে কি না। | `m01-l06-availability-nines` |
| Error Budget | লক্ষ্যের ভেতরে থেকেও কতটা বন্ধ বা ব্যর্থ হওয়া চলে, তার হিসাব; যেমন 99.9%-এ মাসে 43.2 মিনিট। | `m01-l06-availability-nines` |
| SLA | Service provider আর customer-এর লিখিত চুক্তি: কতটা availability বা গতি দেবে, না দিলে কী ক্ষতিপূরণ। | `m01-l06-availability-nines` |
| Maintainability | অনেক মানুষ অনেক বছর ধরে system-টাকে চালু রাখতে, বুঝতে আর বদলাতে পারে কি না। | `m01-l07-maintainability` |
| Operability | System-কে প্রতিদিন চালু রাখার কাজ (monitoring, deploy, সমস্যা সারানো) কতটা কম ঝামেলায় করা যায়। | `m01-l07-maintainability` |
| Accidental Complexity | যে জটিলতা সমস্যা থেকে আসে না, শুধু আমাদের বানানোর ধরন থেকে আসে। | `m01-l07-maintainability` |
| Abstraction | অনেক খুঁটিনাটি একটা পরিষ্কার interface-এর পেছনে লুকানো, যাতে ব্যবহারকারীকে ভেতরের কথা ভাবতে না হয়। | `m01-l07-maintainability` |
| Evolvability | নতুন প্রয়োজন এলে system-কে কতটা কম খরচে আর কম ঝুঁকিতে বদলানো যায়। | `m01-l07-maintainability` |
| Technical Debt | আজ দ্রুত কাজ শেষ করতে নেওয়া শর্টকাট, যার দাম পরে প্রতিটা বদলে একটু একটু করে দিতে হয়। | `m01-l07-maintainability` |
| Refactoring | বাইরের আচরণ না বদলে code-এর ভেতরের গঠন পরিষ্কার করা। | `m01-l07-maintainability` |
| Runbook | জানা কোনো সমস্যা হলে কী কী ধাপে সারাতে হবে, তার লেখা নির্দেশ। | `m01-l07-maintainability` |
| Feature Flag | Deploy ছাড়াই config বদলে কোনো feature কার জন্য চালু বা বন্ধ, তা ঠিক করার ব্যবস্থা। | `m01-l07-maintainability` |
