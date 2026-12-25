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
| Capacity | একটা machine বা system ঠিকঠাক latency রেখে প্রতি সেকেন্ডে সর্বোচ্চ কতগুলো request সামলাতে পারে। | `m01-l09-back-of-envelope` |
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
| Headroom | Capacity-র যে অংশ ইচ্ছা করে খালি রাখা হয়, হঠাৎ বাড়তি traffic বা failure সামলাতে। | `m01-l09-back-of-envelope` |
| N+1 Redundancy | যতগুলো machine দরকার, তার চেয়ে একটা বেশি রাখা, যাতে একটা বন্ধ হলেও চলে। | `m01-l09-back-of-envelope` |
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
| Byte | 8টা bit মিলে data-র একক; একটা English অক্ষর সাধারণত 1 byte। | `m01-l08-estimation-numbers` |
| UTF-8 | Text-কে byte-এ লেখার প্রচলিত নিয়ম; English অক্ষর 1 byte, বাংলা অক্ষর 3 byte নেয়। | `m01-l08-estimation-numbers` |
| Order of Magnitude | কোনো সংখ্যা মোটামুটি 10-এর কোন ঘাতের কাছে; যেমন 300 আর 700 দুটোই শ-এর ঘরে। | `m01-l08-estimation-numbers` |
| Bandwidth | একটা পথ দিয়ে প্রতি সেকেন্ডে সর্বোচ্চ কত data পাঠানো যায়, যেমন 1 Gbps। | `m01-l08-estimation-numbers` |
| Round Trip Time | একটা বার্তা যেতে আর তার উত্তর ফিরে আসতে মোট যে সময় লাগে। | `m01-l08-estimation-numbers` |
| Sequential Read | Disk বা memory থেকে পাশাপাশি রাখা data একটানা পড়া; এলোমেলো পড়ার চেয়ে অনেক দ্রুত। | `m01-l08-estimation-numbers` |
| Back-of-the-envelope Estimation | কয়েকটা যুক্তিসঙ্গত অনুমান থেকে দ্রুত, মোটামুটি হিসাব করে system-এর আকার (QPS, storage, server) বের করা; লক্ষ্য সঠিক ঘর, নিখুঁত সংখ্যা না। | `m01-l09-back-of-envelope` |
| MAU | Monthly Active Users: এক মাসে অন্তত একবার app ব্যবহার করেছে এমন আলাদা user-এর সংখ্যা। | `m01-l09-back-of-envelope` |
| DAU | Daily Active Users: একটা দিনে অন্তত একবার app ব্যবহার করেছে এমন আলাদা user-এর সংখ্যা। | `m01-l09-back-of-envelope` |
| Peak Factor | সবচেয়ে ব্যস্ত সময়ের load গড় load-এর কত গুণ, যেমন peak factor 5 মানে ব্যস্ত সময়ে গড়ের 5 গুণ request। | `m01-l09-back-of-envelope` |
| Replication Factor | একই data-র কয়টা copy আলাদা আলাদা machine-এ রাখা হয়; একটা machine নষ্ট হলেও data যাতে না হারায়। | `m01-l09-back-of-envelope` |
| Web Tier | System-এর যে অংশ user-এর request নেয় আর business logic চালায়, যেমন Node.js app server-গুলো। | `m01-l10-separate-database` |
| Data Tier | System-এর যে অংশ data রাখে আর query-র উত্তর দেয়, যেমন database server। | `m01-l10-separate-database` |
| Environment Variable | Program চালু হওয়ার সময় বাইরে থেকে দেওয়া একটা নাম-মান জোড়া, যেমন DATABASE_URL; code না বদলে setting বদলানো যায়। | `m01-l10-separate-database` |
| Private Network | একটা data center বা cloud account-এর ভেতরের network, যেখানে machine-গুলো নিজেদের মধ্যে কথা বলে কিন্তু internet থেকে সরাসরি পৌঁছানো যায় না। | `m01-l10-separate-database` |
| Firewall | যে নিয়মের তালিকা ঠিক করে কোন ঠিকানা থেকে কোন port-এ connection ঢুকতে পারবে। | `m01-l10-separate-database` |
| Working Set | যে data সবচেয়ে বেশি পড়া হয়; এটা RAM-এ আঁটলে database বেশিরভাগ query disk-এ না গিয়েই উত্তর দেয়। | `m01-l10-separate-database` |
| Managed Database | Cloud provider যে database চালায়, backup নেয় আর update দেয়; তুমি শুধু ব্যবহার করো। | `m01-l10-separate-database` |
| State | যে data এক request থেকে পরের request পর্যন্ত মনে রাখতে হয়, যেমন login অবস্থা বা cart। | `m01-l12-stateless-stateful` |
| Stateful | যে server user-এর data নিজের memory বা disk-এ রাখে, তাই সেই user-এর request ওই server-এই যেতে হয়। | `m01-l12-stateless-stateful` |
| Session | Login-এর পর server যে তথ্য মনে রাখে (কে login করেছে, cart), যাতে প্রতিটা request-এ আবার password চাইতে না হয়। | `m01-l12-stateless-stateful` |
| Cookie | Server-এর পাঠানো ছোট একটা লেখা, যা browser রেখে দেয় আর একই site-এ প্রতিটা request-এর সাথে ফেরত পাঠায়। | `m01-l12-stateless-stateful` |
| Sticky Session | Load balancer একজন user-এর সব request একই server-এ পাঠায়, যাতে সেই server-এর memory-র session কাজে লাগে। | `m01-l12-stateless-stateful` |
| Session Store | সব app server-এর ভাগের একটা জায়গা (যেমন Redis), যেখানে session রাখা হয়, যাতে যেকোনো server যেকোনো user-কে চিনতে পারে। | `m01-l12-stateless-stateful` |
| TTL | Time To Live: একটা data কতক্ষণ রাখা হবে; সময় শেষে নিজে থেকে মুছে যায়। | `m01-l12-stateless-stateful` |
| JWT | JSON Web Token: server-এর sign করা একটা token, যার ভেতরে user-এর তথ্য থাকে; যেকোনো server secret দিয়ে যাচাই করতে পারে, কোথাও খুঁজতে হয় না। | `m01-l12-stateless-stateful` |
| Active-Active | সব copy একসাথে কাজ করে আর traffic ভাগ করে নেয়; একটা বন্ধ হলে বাকিরা তার ভাগ নেয়। | `m01-l13-single-point-of-failure` |
| Active-Passive | একটা copy কাজ করে, আরেকটা তৈরি হয়ে অপেক্ষা করে; প্রথমটা বন্ধ হলে দ্বিতীয়টা দায়িত্ব নেয়। | `m01-l13-single-point-of-failure` |
| Availability Zone | একই cloud region-এর ভেতরে আলাদা বিদ্যুৎ, ঠান্ডা রাখার ব্যবস্থা আর network-এর একটা আলাদা data center (বা কয়েকটা)। | `m01-l13-single-point-of-failure` |
| Correlated Failure | একই কারণে কয়েকটা অংশ একসাথে নষ্ট হওয়া, যেমন একই rack-এর বিদ্যুৎ গেলে সেখানকার সব server। | `m01-l13-single-point-of-failure` |
| Graceful Degradation | একটা অংশ নষ্ট হলে পুরো system বন্ধ না করে কম সুবিধা নিয়ে চালু রাখা। | `m01-l13-single-point-of-failure` |
| Packet | Network-এ পাঠানোর জন্য data-র ছোট একটা টুকরা, গায়ে কোথা থেকে কোথায় যাবে লেখা header সহ। | `m02-l01-ip-ports-packets` |
| Port | একটা machine-এর ভেতরে কোন program data পাবে তা বোঝানোর সংখ্যা, 0 থেকে 65535, যেমন HTTPS-এর 443। | `m02-l01-ip-ports-packets` |
| Router | যে device packet-এর গন্তব্য ঠিকানা দেখে তাকে পরের ধাপের দিকে পাঠায়। | `m02-l01-ip-ports-packets` |
| NAT | Network Address Translation: router অনেক private device-এর packet একটা public IP দিয়ে বাইরে পাঠায়, আর উত্তর ঠিক device-এ ফেরায়। | `m02-l01-ip-ports-packets` |
| CIDR | IP-র একটা range লেখার নিয়ম, যেমন 10.0.1.0/24: প্রথম 24 bit স্থির, তাই 256টা ঠিকানা। | `m02-l01-ip-ports-packets` |
| MTU | Maximum Transmission Unit: একটা link একবারে সবচেয়ে বড় কত byte-এর packet নিতে পারে; সাধারণ Ethernet-এ 1,500। | `m02-l01-ip-ports-packets` |
| Loopback | একটা machine-এর নিজের সাথে কথা বলার ঠিকানা, 127.0.0.1 বা localhost; বাইরে থেকে পৌঁছানো যায় না। | `m02-l01-ip-ports-packets` |
| IPv6 | IP address-এর নতুন রূপ, 128 bit লম্বা, যাতে ঠিকানা প্রায় ফুরায় না; লেখা হয় hex-এ, যেমন 2001:db8::1। | `m02-l01-ip-ports-packets` |
| TLD | Top-Level Domain: নামের সবচেয়ে ডানের অংশ, যেমন .com, .org, .bd। | `m02-l02-dns` |
| Domain Name | মানুষের মনে রাখার মতো নাম, যেমন example.com, যা DNS দিয়ে IP-তে বদলানো হয়। | `m02-l02-dns` |
| Recursive Resolver | যে DNS server customer-এর হয়ে পুরো খোঁজ করে আর উত্তর cache-এ রাখে, যেমন ISP-এর DNS বা 1.1.1.1। | `m02-l02-dns` |
| Authoritative Name Server | যে server-এ একটা domain-এর আসল record লেখা থাকে আর চূড়ান্ত উত্তর দেয়। | `m02-l02-dns` |
| Anycast | একই IP address পৃথিবীর অনেক জায়গার machine থেকে ঘোষণা করা; packet সবচেয়ে কাছের machine-এ পৌঁছায়। | `m02-l02-dns` |
| DNS Record | Authoritative server-এ রাখা একটা লাইন: নাম, ধরন, মান আর TTL, যেমন shop.example.com A 203.0.113.10 300। | `m02-l02-dns` |
| CNAME | একটা DNS record যা বলে এই নাম আরেকটা নামের ডাকনাম; IP জানতে resolver সেই নামটা খোঁজে। | `m02-l02-dns` |
| NXDOMAIN | DNS-এর উত্তর "এই নাম নেই"; resolver এই উত্তরও কিছুক্ষণ cache-এ রাখে। | `m02-l02-dns` |
| TCP | Transmission Control Protocol: IP-র ওপর বানানো নিয়ম যা দুই program-এর মধ্যে connection খুলে byte-গুলো ঠিক ক্রমে, বাদ বা দুবার না দিয়ে পৌঁছে দেয়। | `m02-l03-tcp-udp` |
| UDP | User Datagram Protocol: IP-র ওপর পাতলা একটা স্তর যা শুধু port যোগ করে আলাদা আলাদা message পাঠায়; connection, ক্রম বা আবার পাঠানো নেই। | `m02-l03-tcp-udp` |
| Three-way Handshake | TCP connection খোলার তিন ধাপ: SYN, SYN-ACK, ACK; data যাওয়ার আগে এক round trip সময় লাগে। | `m02-l03-tcp-udp` |
| Sequence Number | TCP-তে প্রতিটা byte-এর ক্রমিক নম্বর; এটা দিয়ে receiver ক্রম সাজায় আর বোঝে কোনটা বাকি। | `m02-l03-tcp-udp` |
| ACK | Acknowledgement: receiver-এর রসিদ, "এই নম্বরের আগ পর্যন্ত সব পেয়েছি, এরপরেরটা চাই"। | `m02-l03-tcp-udp` |
| Flow Control | Receiver জানায় তার buffer-এ কতটা জায়গা খালি, আর sender তার বেশি পাঠায় না। | `m02-l03-tcp-udp` |
| Congestion Control | Sender network-এর অবস্থা আন্দাজ করে পাঠানোর গতি ঠিক করে: loss দেখলে কমায়, সব ঠিক থাকলে বাড়ায়। | `m02-l03-tcp-udp` |
| Datagram | UDP-তে একবারে পাঠানো একটা সম্পূর্ণ message; হয় পুরোটা পৌঁছায়, নয় কিছুই না। | `m02-l03-tcp-udp` |
| Keep-Alive | একটা TCP connection একটা request-এর পরে বন্ধ না করে পরের request-এর জন্য খোলা রাখা। | `m02-l03-tcp-udp` |
| HTTP Header | Request বা response-এর সাথে যাওয়া বাড়তি তথ্যের এক লাইন, নাম আর মান, যেমন Content-Type: application/json। | `m02-l04-http-basics` |
| URL | একটা resource-এর পুরো ঠিকানা: scheme (https), host, port, path আর query। | `m02-l04-http-basics` |
| HTTP Method | Request-এর প্রথম শব্দ, যা বলে client কী করতে চায়, যেমন GET (পড়া) বা POST (নতুন কিছু বানানো)। | `m02-l04-http-basics` |
| Safe Method | যে method server-এর কিছু বদলানোর কথা না, যেমন GET আর HEAD। | `m02-l04-http-basics` |
| Idempotent | একই request একবার করা আর কয়েকবার করার ফল একই; তাই নিরাপদে আবার পাঠানো যায়। | `m02-l04-http-basics` |
| Status Code | Response-এর তিন অঙ্কের সংখ্যা, যা বলে request-এর কী হলো; প্রথম অঙ্ক শ্রেণি বোঝায়, যেমন 2xx সফল, 4xx client-এর ভুল। | `m02-l04-http-basics` |
| Content-Type | Body-র format জানানো header, যেমন application/json বা text/html; এটা না থাকলে অন্য দিক body ঠিকমতো পড়তে পারে না। | `m02-l04-http-basics` |
| ETag | একটা response-এর version-এর চিহ্ন; client পরের বার এটা ফেরত পাঠালে, না বদলালে server body ছাড়া 304 দেয়। | `m02-l04-http-basics` |
| HTTP/2 Stream | এক connection-এর ভেতরে একটা request আর তার response-এর নিজস্ব পথ; প্রতিটার একটা নম্বর থাকে। | `m02-l05-http2-http3` |
| Multiplexing | একটা connection-এর ভেতর দিয়ে অনেকগুলো আলাদা কথোপকথন একসাথে চালানো, প্রত্যেকটার টুকরা মিশিয়ে কিন্তু আলাদা চিহ্ন দিয়ে। | `m02-l05-http2-http3` |
| HPACK | HTTP/2-এর header ছোট করার নিয়ম: দুই দিক আগে পাঠানো header-এর একটা table রাখে, পরের বার শুধু তার নম্বর পাঠানো হয়। | `m02-l05-http2-http3` |
| QUIC | UDP-র ওপর বানানো একটা transport protocol: TCP-র মতো নির্ভরযোগ্য, কিন্তু প্রতিটা stream আলাদাভাবে; TLS 1.3 ভেতরেই জোড়া। | `m02-l05-http2-http3` |
| 0-RTT | আগের connection-এর সংরক্ষিত key দিয়ে handshake-এর সাথেই প্রথম request পাঠানো, কোনো অপেক্ষা ছাড়া; কিন্তু কেউ সেটা নকল করে আবার পাঠাতে পারে। | `m02-l05-http2-http3` |
| Connection Migration | Client-এর IP বা port বদলালেও connection ID দেখে QUIC একই connection চালিয়ে যাওয়া, নতুন handshake ছাড়া। | `m02-l05-http2-http3` |
| TLS | Transport Layer Security: TCP-র ওপরের একটা স্তর, যা data encrypted রাখে, পথে বদলানো ধরে ফেলে আর server-এর পরিচয় প্রমাণ করে। | `m02-l06-tls-https` |
| HTTPS | TLS-এর ভেতর দিয়ে চলা HTTP; সাধারণত port 443। | `m02-l06-tls-https` |
| Man-in-the-middle | পথে বসে দুই পক্ষের কথা পড়া বা বদলানো, আর দুই দিককে বোঝানো যে সে-ই অন্য পক্ষ। | `m02-l06-tls-https` |
| Symmetric Encryption | একই key দিয়ে তালা দেওয়া আর খোলা; দ্রুত, কিন্তু দুই পক্ষকে আগে থেকে key জানতে হয়। | `m02-l06-tls-https` |
| Public Key | একজোড়া key-র যে অংশ সবাইকে দেওয়া যায়; এটা দিয়ে sign যাচাই হয়, কিন্তু sign বানানো যায় না। | `m02-l06-tls-https` |
| Private Key | একজোড়া key-র গোপন অংশ, যা শুধু মালিকের কাছে থাকে; এটা দিয়ে sign করা হয়। | `m02-l06-tls-https` |
| Key Exchange | খোলা পথে কিছু প্রকাশ্য সংখ্যা বিনিময় করে দুই পক্ষের একই গোপন key হিসাব করা, যা পথের লোক বের করতে পারে না। | `m02-l06-tls-https` |
| Forward Secrecy | প্রতিটা connection-এর key আলাদা আর কাজ শেষে মুছে ফেলা হয়, তাই পরে server-এর private key চুরি হলেও পুরোনো রেকর্ড করা traffic খোলা যায় না। | `m02-l06-tls-https` |
| Certificate | একটা domain-এর নাম, তার public key আর মেয়াদ লেখা একটা দলিল, যাতে একটা CA sign করে কথা দেয়। | `m02-l06-tls-https` |
| Certificate Authority | যে প্রতিষ্ঠান যাচাই করে যে domain তোমার, তারপর তোমার certificate-এ sign করে; browser আর OS-এ এদের root-এর তালিকা আগে থেকে থাকে। | `m02-l06-tls-https` |
| SNI | Server Name Indication: TLS handshake-এর শুরুতে client জানায় কোন domain চায়, যাতে এক IP-তে অনেক site থাকলে server সঠিক certificate দিতে পারে। | `m02-l06-tls-https` |
| HSTS | Server-এর একটা header, যা browser-কে বলে এই domain-এ নির্দিষ্ট সময় ধরে শুধু HTTPS-এ আসতে, HTTP-তে কখনো না। | `m02-l06-tls-https` |
| TLS Termination | Load balancer, CDN বা Nginx-এ TLS খুলে ফেলা, তারপর ভেতরের app-এর কাছে সাধারণ HTTP-তে পাঠানো। | `m02-l06-tls-https` |
| mTLS | Mutual TLS: শুধু server না, client-ও নিজের certificate দেখিয়ে পরিচয় প্রমাণ করে; সাধারণত service থেকে service-এ। | `m02-l06-tls-https` |
| Proxy | মাঝখানে বসা একটা server, যে একপাশ থেকে request নিয়ে নিজের নামে অন্যপাশে পাঠায়, তারপর উত্তর ফেরত দেয়। | `m02-l07-forward-reverse-proxy` |
| Forward Proxy | Client-দের পাশে বসা proxy, যা তাদের হয়ে বাইরের server-এ যায়; client নিজে তাকে বেছে নেয়, আর server দেখে শুধু proxy-কে। | `m02-l07-forward-reverse-proxy` |
| Reverse Proxy | Server-দের সামনে বসা proxy, যা customer-দের request নিয়ে ভেতরের ঠিক server-এ পাঠায়; client জানেই না পেছনে কী আছে। | `m02-l07-forward-reverse-proxy` |
| Upstream | Proxy-র পেছনের যে server-এ সে request পাঠায়, যেমন Node.js app। | `m02-l07-forward-reverse-proxy` |
| X-Forwarded-For | Proxy-র যোগ করা header, যাতে request-টা আসলে কোন client IP থেকে এসেছিল তা লেখা থাকে; প্রতিটা proxy নিজের দেখা IP শেষে যোগ করে। | `m02-l07-forward-reverse-proxy` |
| Bad Gateway | Status 502: proxy upstream-এর কাছে পৌঁছাতে পারেনি বা অর্থহীন উত্তর পেয়েছে, যেমন app crash করলে। | `m02-l07-forward-reverse-proxy` |
| Gateway Timeout | Status 504: proxy upstream-এর কাছে পৌঁছেছে, কিন্তু নির্দিষ্ট সময়ের মধ্যে উত্তর পায়নি। | `m02-l07-forward-reverse-proxy` |
| Nginx | একটা দ্রুত, হালকা web server আর reverse proxy, যা অল্প memory-তে হাজারো connection একসাথে সামলায়। | `m02-l08-nginx` |
| Worker Process | Nginx-এর যে process-গুলো আসল request সামলায়; প্রতিটা একটা event loop দিয়ে অনেক connection একসাথে দেখে। | `m02-l08-nginx` |
| Location Block | Nginx config-এর একটা অংশ, যা ঠিক করে কোন URI-র request-এর সাথে কী করা হবে। | `m02-l08-nginx` |
| Compression | পাঠানোর আগে data-কে ছোট করা (যেমন gzip বা brotli), যাতে কম byte যায়; ওপাশে আবার খোলা হয়। | `m02-l08-nginx` |
| Rate Limiting | একজন client নির্দিষ্ট সময়ে কতগুলো request পাঠাতে পারবে তার সীমা; সীমা পেরোলে request ফিরিয়ে দেওয়া হয়। | `m02-l08-nginx` |
| Graceful Reload | চলতি connection না কেটে নতুন config চালু করা: নতুন worker নতুন request নেয়, পুরোনোরা হাতের কাজ শেষ করে বন্ধ হয়। | `m02-l08-nginx` |
| CDN | Content Delivery Network: পৃথিবীর নানা শহরে ছড়ানো server-এর জাল, যা তোমার file-এর copy রেখে user-কে সবচেয়ে কাছেরটা থেকে দেয়। | `m02-l09-cdn` |
| Static Content | যে file সবার জন্য একই আর প্রতি request-এ বানাতে হয় না, যেমন ছবি, JS, CSS, font। | `m02-l09-cdn` |
| Edge Server | CDN-এর যে server user-এর কাছাকাছি শহরে বসে, user-এর request নেয় আর cache থেকে উত্তর দেয়। | `m02-l09-cdn` |
| Origin Server | তোমার নিজের যে server বা storage-এ file-এর মূল copy থাকে; CDN না পেলে এখান থেকে আনে। | `m02-l09-cdn` |
| Cache Hit | চাওয়া জিনিস cache-এ পাওয়া গেল, তাই মূল উৎসে যেতে হলো না। | `m02-l09-cdn` |
| Cache Miss | চাওয়া জিনিস cache-এ নেই বা মেয়াদ শেষ, তাই মূল উৎস থেকে আনতে হলো। | `m02-l09-cdn` |
| Hit Ratio | মোট request-এর কত ভাগ cache থেকে উত্তর পেল। | `m02-l09-cdn` |
| Cache-Control | Response-এর header, যা বলে কে (browser, CDN) কতক্ষণ এই উত্তর রাখতে পারবে, বা একদম রাখবে না। | `m02-l09-cdn` |
| Cache Key | Cache যে পরিচয় দিয়ে একটা উত্তর খোঁজে, সাধারণত host, path আর query; key আলাদা হলে cache-এর কাছে আলাদা জিনিস। | `m02-l09-cdn` |
| Purge | মেয়াদ শেষের আগেই CDN-এর সব edge থেকে একটা file-এর copy মুছে ফেলা, যাতে পরের request নতুনটা আনে। | `m02-l09-cdn` |
| ALPN | TLS handshake-এর সময় client জানায় কোন কোন protocol বোঝে (যেমন h2, http/1.1), আর server একটা বেছে নেয়; আলাদা round trip লাগে না। | `m02-l10-request-journey` |
| Waterfall | একটা page load-এর প্রতিটা request কখন শুরু হলো আর কতক্ষণ চলল তা সময়ের দাগে পরপর সাজানো ছবি; কোন ধাপ কোনটার জন্য অপেক্ষা করে তা চোখে পড়ে। | `m02-l10-request-journey` |
| Time to First Byte | Request পাঠানো থেকে response-এর প্রথম byte আসা পর্যন্ত সময়; network-এর round trip আর server-এর উত্তর বানানোর সময় দুটোই এর ভেতরে। | `m02-l10-request-journey` |
| Revalidation | Cache-এ রাখা copy ব্যবহারের আগে server-কে জিজ্ঞেস করা "এটা কি এখনো ঠিক আছে?"; না বদলালে server body ছাড়া 304 দেয়। | `m02-l10-request-journey` |
| Server-Timing | Server যে HTTP header-এ জানায় request-টার কোন অংশে কত ms গেল (যেমন db;dur=35); browser-এর DevTools এটা দেখায়। | `m02-l10-request-journey` |
| Service | যে server network-এর ওপর একটা নির্দিষ্ট API দেয়, যাতে অন্য program নির্দিষ্ট কাজগুলো চাইতে পারে। | `m03-l01-rest-api` |
| Web Service | HTTP দিয়ে কথা বলা service; নাম web হলেও শুধু browser না, app বা অন্য server-ও এর client। | `m03-l01-rest-api` |
| REST | HTTP-র নিয়ম কাজে লাগিয়ে API বানানোর একটা design-এর ধরন: প্রতিটা জিনিস একটা URL-ওয়ালা resource, কাজ বলে method, ফল বলে status code। | `m03-l01-rest-api` |
| Resource | API-তে নাম দিয়ে চেনা যায় এমন একটা জিনিস বা জিনিসের তালিকা, যেমন একটা product বা সব order; প্রতিটার নিজের URL থাকে। | `m03-l01-rest-api` |
| Endpoint | একটা method আর URL-এর জোড়া, যেখানে API একটা নির্দিষ্ট কাজ দেয়, যেমন GET /api/products/42। | `m03-l01-rest-api` |
| Query Parameter | URL-এর ? চিহ্নের পরের নাম-মান জোড়া, যেমন ?category=shoes&sort=price; একই resource-এর filter, sort বা page বোঝাতে ব্যবহার হয়। | `m03-l01-rest-api` |
| Problem Details | HTTP API-র error body-র একটা মানক আকার (RFC 9457): title, status, detail আর দরকার হলে বাড়তি field; content type application/problem+json। | `m03-l01-rest-api` |
| HATEOAS | Hypermedia as the engine of application state: response-এর ভেতরে পরের সম্ভাব্য কাজের link দেওয়া, যাতে client URL মুখস্থ না করে link ধরে চলে। | `m03-l01-rest-api` |
| SOAP | XML-এ লেখা message-ভিত্তিক একটা পুরোনো web service protocol; WSDL নামের XML document-এ পুরো চুক্তি থাকে, আর সাধারণত tool দিয়ে code বানিয়ে ব্যবহার করা হয়। | `m03-l01-rest-api` |
| OpenAPI | REST API-র বর্ণনা লেখার একটা মানক format (JSON বা YAML), যা থেকে documentation, client code আর test বানানো যায়; আগের নাম Swagger। | `m03-l01-rest-api` |
| Under-fetching | একটা screen-এর জন্য একটা request-এ যথেষ্ট data না আসা, ফলে আরও কয়েকটা request করতে হওয়া। | `m03-l01-rest-api` |
| Over-fetching | Client-এর যতটা data দরকার তার চেয়ে বেশি পাঠানো, যেমন শুধু নাম আর দাম দরকার হলেও পুরো product। | `m03-l01-rest-api` |
| GraphQL Schema | GraphQL API-তে কোন type, কোন field আর কোন argument আছে তার লেখা বর্ণনা; client শুধু এর মধ্যে থেকেই চাইতে পারে। | `m03-l02-graphql` |
| Resolver | GraphQL server-এ একটা field-এর মান কোথা থেকে আসবে তা ঠিক করা function; parent object আর argument পায়, ওই field-এর মান ফেরত দেয়। | `m03-l02-graphql` |
| N+1 Problem | একটা তালিকা আনতে 1টা query, তারপর তালিকার প্রতিটা জিনিসের সাথের data আনতে আলাদা করে আরও N টা query। | `m03-l02-graphql` |
| DataLoader | একই request-এ একই মুহূর্তে চাওয়া সব key জমিয়ে একটা batch query-তে আনা, আর সেই request-এর ভেতরে id ধরে মনে রাখার একটা ছোট layer। | `m03-l02-graphql` |
| Partial Response | একটা GraphQL উত্তর, যেখানে কিছু field ব্যর্থ হয়ে null, পাশে errors-এ কারণ, আর বাকি data ঠিকঠাক এসেছে। | `m03-l02-graphql` |
| Persisted Query | Client পুরো query না পাঠিয়ে আগে থেকে server-এ রাখা query-র hash বা id পাঠায়; server শুধু চেনা query চালায়, আর GET দিয়ে পাঠালে CDN cache করতে পারে। | `m03-l02-graphql` |
| Introspection | GraphQL server-কে query করে তার পুরো schema জেনে নেওয়ার ব্যবস্থা; tool-এর জন্য দরকারি, কিন্তু খোলা থাকলে বাইরের যে কেউ পুরো API-র মানচিত্র পায়। | `m03-l02-graphql` |
| RPC | Remote Procedure Call: অন্য process বা অন্য machine-এ চলা একটা function-কে নিজের code থেকে function call-এর মতো ডাকা। | `m03-l03-rpc-grpc` |
| Stub | RPC-তে চুক্তি থেকে বানানো ছোট code, যা function call-কে network message-এ বদলায় আর উত্তরকে আবার object বানায়। | `m03-l03-rpc-grpc` |
| Location Transparency | RPC-র পুরোনো লক্ষ্য: remote call দেখতে আর আচরণে local function call-এর মতো করা, যাতে caller-কে জানতে না হয় function কোথায় চলছে। | `m03-l03-rpc-grpc` |
| gRPC | Google-এর শুরু করা খোলা RPC framework: .proto file-এ চুক্তি, Protocol Buffers-এ binary message, আর HTTP/2-এর ওপর call ও streaming। | `m03-l03-rpc-grpc` |
| Protocol Buffers | Google-এর বানানো binary encoding: .proto-তে লেখা schema অনুযায়ী data-কে field number আর মান দিয়ে ছোট byte-এ বদলায়। | `m03-l03-rpc-grpc` |
| Streaming RPC | এক call-এর ভেতরে একটার বদলে অনেকগুলো message পাঠানো, একদিকে বা দুই দিকে, connection খোলা রেখে। | `m03-l03-rpc-grpc` |
| Deadline | একটা call-এর জন্য caller সর্বোচ্চ কতক্ষণ অপেক্ষা করবে তার নির্দিষ্ট সময়সীমা; পেরোলে call বাতিল হয়ে DEADLINE_EXCEEDED আসে। | `m03-l03-rpc-grpc` |
| gRPC Metadata | একটা gRPC call-এর সাথে পাঠানো key-value তথ্য, HTTP header-এর মতো; যেমন auth token বা trace id। | `m03-l03-rpc-grpc` |
| Encoding | Memory-র object-কে file-এ লেখা বা network-এ পাঠানোর মতো byte-এর সারিতে বদলানো; একে serialization-ও বলে। | `m03-l04-encoding-formats` |
| Decoding | Encoding-এর উল্টো: byte-এর সারি থেকে আবার memory-র object বানানো; একে parsing বা deserialization-ও বলে। | `m03-l04-encoding-formats` |
| Base64 | যেকোনো byte-কে 64টা সাধারণ অক্ষর দিয়ে লেখার উপায়; প্রতি 3 byte 4টা অক্ষর হয়, তাই আকার প্রায় 33% বাড়ে। | `m03-l04-encoding-formats` |
| MessagePack | JSON-এর মতো একই data-কে binary-তে লেখার format; ছোট আর দ্রুত, কিন্তু schema নেই বলে প্রতিটা record-এ field-এর নাম থাকে। | `m03-l04-encoding-formats` |
| BSON | MongoDB-র document রাখার binary format; JSON-এর চেয়ে বেশি type (int64, date, binary, ObjectId) আর দৈর্ঘ্য রাখে, যাতে দ্রুত field খোঁজা যায়। | `m03-l04-encoding-formats` |
| Field Tag | Protobuf বা Thrift-এর schema-তে প্রতিটা field-এর স্থায়ী number; wire-এ নামের বদলে এটাই যায়, তাই এটা কখনো বদলানো যায় না। | `m03-l04-encoding-formats` |
| Varint | ছোট সংখ্যাকে কম byte-এ লেখার উপায়: প্রতি byte-এ 7 bit মান, আর উপরের bit বলে আরও byte আছে কি না। | `m03-l04-encoding-formats` |
| Backward Compatibility | নতুন code পুরোনো code-এর লেখা data পড়তে পারে। | `m03-l04-encoding-formats` |
| Forward Compatibility | পুরোনো code নতুন code-এর লেখা data পড়তে পারে, নতুন অংশ বাদ দিয়ে। | `m03-l04-encoding-formats` |
| Avro | Hadoop থেকে আসা binary encoding: schema-তে field number নেই, byte-এ শুধু মান schema-র ক্রমে; পড়তে writer’s schema লাগে। | `m03-l04-encoding-formats` |
| Zigzag Encoding | Signed সংখ্যাকে unsigned-এ বদলানোর উপায় (0→0, −1→1, 1→2...), যাতে ছোট negative সংখ্যাও varint-এ ছোট থাকে। | `m03-l04-encoding-formats` |
| Writer's Schema | Avro-তে যে schema দিয়ে data লেখা হয়েছিল; byte পড়তে এটা জানতেই হয়। | `m03-l04-encoding-formats` |
| Reader's Schema | Avro-তে পড়ার code যে schema আশা করে; writer’s schema-র সাথে নাম মিলিয়ে data এতে বদলানো হয়। | `m03-l04-encoding-formats` |
| Schema Evolution | সময়ের সাথে data-র আকার (schema) বদলানো, এমনভাবে যাতে পুরোনো আর নতুন code, পুরোনো আর নতুন data একসাথে চলতে পারে। | `m03-l05-schema-evolution` |
| Tolerant Reader | যে code data পড়ার সময় অচেনা field উপেক্ষা করে আর না-থাকা ঐচ্ছিক field-এ default দেয়, ভেঙে পড়ে না। | `m03-l05-schema-evolution` |
| Lazy Migration | পুরোনো record একবারে না বদলে, পড়ার বা লেখার সময় একটা একটা করে নতুন আকারে তোলা। | `m03-l05-schema-evolution` |
| Expand and Contract | দুই দিকে ভাঙা বদলকে ছোট ছোট compatible ধাপে ভাগ করা: আগে নতুনটা যোগ, দুটোই চালু রাখা, তারপর পুরোনোটা সরানো। | `m03-l05-schema-evolution` |
| Schema Registry | একটা service যা প্রতিটা schema-র সব version আর তাদের id রাখে, আর নতুন version নেওয়ার আগে compatibility যাচাই করে। | `m03-l05-schema-evolution` |
| Pagination | লম্বা তালিকাকে ছোট ছোট page-এ ভাগ করে দেওয়া, সাথে পরের page আনার উপায়। | `m03-l06-pagination` |
| Offset Pagination | কতগুলো item বাদ দিয়ে কতগুলো দিতে হবে বলে page চাওয়া, যেমন LIMIT 20 OFFSET 40; page নম্বর থেকে offset হিসাব হয়। | `m03-l06-pagination` |
| Cursor Pagination | শেষ দেখা item-এর sort key মনে রেখে পরের page চাওয়া ("এর পর থেকে 20টা"); একে keyset pagination-ও বলে। | `m03-l06-pagination` |
| Index | Database-এর ভেতরে একটা সাজানো তালিকা, যা দিয়ে পুরো table না পড়েই নির্দিষ্ট মান বা ক্রমের row খুঁজে পাওয়া যায়। | `m03-l06-pagination` |
| Tie-breaker | Sort-এর শেষে যোগ করা একটা unique column, যাতে একই মানের row-গুলোরও একটা স্থির ক্রম থাকে। | `m03-l06-pagination` |
| API Versioning | একই API-র একাধিক আকার পাশাপাশি চালু রাখা, যাতে প্রতিটা client নিজের জানা আকার পায় আর নিজের সময়ে নতুনটায় যায়। | `m03-l07-api-versioning` |
| Breaking Change | API-র এমন বদল যার পরে আগে ঠিকমতো চলা কোনো client ভুল ফল পায় বা ভাঙে, তার code না বদলালে। | `m03-l07-api-versioning` |
| Idempotency Key | একটা কাজের জন্য client-এর বানানো অনন্য নাম, যা সেই কাজের প্রতিটা retry-তে একই থাকে, যাতে server বোঝে এটা নতুন কাজ না। | `m03-l08-idempotency` |
| Unique Constraint | Database-এর নিয়ম যে একটা column বা column-এর জোড়ায় একই মান দুটো row-তে থাকতে পারবে না; দ্বিতীয়টা ঢোকাতে গেলে database নিজেই আটকায়। | `m03-l08-idempotency` |
| Fingerprint | Request-এর body থেকে বানানো ছোট hash, যাতে একই key-তে অন্য body এলে server ধরতে পারে। | `m03-l08-idempotency` |
| Race Condition | দুটো কাজ একসাথে চললে ফল নির্ভর করে কে আগে কোন ধাপে পৌঁছাল তার ওপর, আর কিছু ক্রমে ফল ভুল হয়। | `m03-l08-idempotency` |
| Transaction | কয়েকটা database বদল একসাথে বাঁধা: হয় সবগুলো হয়, নয় একটাও না। | `m03-l08-idempotency` |
| Webhook | অন্য একটা system কোনো ঘটনা ঘটলে আমাদের দেওয়া একটা URL-এ নিজেই HTTP POST করে খবর পাঠায়; আমাদের বারবার জিজ্ঞেস করতে হয় না। | `m03-l09-webhooks` |
| HMAC | একটা গোপন key আর message মিলিয়ে বানানো ছোট code; key ছাড়া কেউ ঠিক code বানাতে পারে না, আর message-এর এক অক্ষর বদলালেও code পুরো বদলে যায়। | `m03-l09-webhooks` |
| Reconciliation | নিয়মিত সময় পর পর দুই system-এর তথ্য মিলিয়ে দেখা আর অমিল ঠিক করা, যাতে হারানো বা ভুল খবর শেষ পর্যন্ত ধরা পড়ে। | `m03-l09-webhooks` |
| SSRF | Server-Side Request Forgery: attacker আমাদের server-কে দিয়ে এমন address-এ request পাঠায় যেখানে সে নিজে পৌঁছাতে পারে না, যেমন ভেতরের service। | `m03-l09-webhooks` |
| API Gateway | সব API request-এর একমাত্র দরজা: একটা reverse proxy, যা path দেখে ঠিক service-এ পাঠায়, আর পথে সব service-এর সাধারণ কাজ (token যাচাই, rate limit, timeout, log) একবার করে। | `m03-l10-api-gateway` |
| Cross-cutting Concern | এমন কাজ যা প্রায় সব service-এ একই রকম লাগে কিন্তু কারও business-এর অংশ না, যেমন login যাচাই, log, rate limit। | `m03-l10-api-gateway` |
| Service Mesh | প্রতিটা service-এর পাশে একটা ছোট proxy বসিয়ে ভেতরের সব service-to-service call-এ encryption, retry আর metric দেওয়ার ব্যবস্থা। | `m03-l10-api-gateway` |
| Server Pool | একটা load balancer যে server-গুলোর মধ্যে request ভাগ করে, তাদের তালিকা; server যোগ বা বাদ দিলে এই তালিকাই বদলায়। | `m04-l01-why-load-balancer` |
| L4 Load Balancer | যে load balancer শুধু IP আর port দেখে, প্রতিটা TCP বা UDP connection-এর জন্য একবার server বাছে, তারপর ভেতরের byte না পড়ে পার করে দেয়। | `m04-l02-l4-vs-l7` |
| L7 Load Balancer | যে load balancer client-এর connection আর TLS নিজে শেষ করে, প্রতিটা HTTP request পড়ে, আর path, header বা cookie দেখে request ধরে ধরে server বাছে। | `m04-l02-l4-vs-l7` |
| OSI Model | Network-এর কাজকে 7টা স্তরে ভাগ করা একটা পুরোনো তালিকা; আজ মূলত নাম হিসেবে টিকে আছে, যেমন layer 4 মানে transport আর layer 7 মানে application। | `m04-l02-l4-vs-l7` |
| Load Balancing Algorithm | প্রতিটা নতুন request বা connection-এর জন্য pool থেকে কোন server বাছা হবে, সেই নিয়ম। | `m04-l03-lb-algorithms` |
| Round Robin | Pool-এর server-গুলোকে একটা নির্দিষ্ট ক্রমে পালা করে একটা করে request দেওয়া: 1, 2, 3, তারপর আবার 1। | `m04-l03-lb-algorithms` |
| Weighted Round Robin | Round robin, তবে প্রতিটা server তার weight-এর অনুপাতে request পায়; বড় machine-এর weight বেশি। | `m04-l03-lb-algorithms` |
| Least Connections | যে server-এ এই মুহূর্তে সবচেয়ে কম request বা connection চলছে, নতুন request তাকে দেওয়া। | `m04-l03-lb-algorithms` |
| Slow Start | নতুন বা সবে ফেরা server-কে প্রথম কয়েক সেকেন্ড বা মিনিট পুরো ভাগ না দিয়ে ধীরে ধীরে বাড়ানো, যাতে ঠান্ডা অবস্থায় সে ডুবে না যায়। | `m04-l03-lb-algorithms` |
| Power of Two Choices | Random দুটো server বেছে, তাদের মধ্যে যেটা কম ব্যস্ত সেটায় request দেওয়া; প্রায় least connections-এর মতো সমান ভাগ, কিন্তু সবাই একই server-এ ঝাঁপায় না। | `m04-l03-lb-algorithms` |
| IP Hash | Client-এর IP address-এর hash নিয়ে server-এর সংখ্যা দিয়ে ভাগশেষ (hash % N) বের করা, যাতে একই IP সবসময় একই server-এ যায়। | `m04-l03-lb-algorithms` |
| Consistent Hashing | Server আর key দুটোকেই একটা বৃত্তের (ring) ওপর hash করে বসানো, আর প্রতিটা key-কে বৃত্তে তার পরের server-এ দেওয়া; একটা server যোগ বা বাদ হলে মোটে প্রায় 1/N key সরে। | `m04-l03-lb-algorithms` |
| Little's Law | একটা system-এ গড়ে যতগুলো কাজ চলমান থাকে = প্রতি সেকেন্ডে যতগুলো আসে × প্রতিটা গড়ে কতক্ষণ থাকে। | `m04-l03-lb-algorithms` |
| Active Health Check | Load balancer নিজে থেকে নির্দিষ্ট সময় পরপর প্রতিটা server-এ একটা ছোট request পাঠিয়ে উত্তর দেখে, আর তা দিয়ে server-কে pool-এ রাখে বা বাদ দেয়। | `m04-l04-health-checks-failover` |
| Flapping | একটা server বারবার অল্প সময়ের ব্যবধানে pool থেকে বাদ পড়া আর ফেরা, সাধারণত check-এর setting খুব স্পর্শকাতর হলে। | `m04-l04-health-checks-failover` |
| Passive Health Check | আলাদা check না পাঠিয়ে আসল request-এর ফল দেখা: একটা server-এ পরপর কয়েকটা request ব্যর্থ বা timeout হলে তাকে কিছুক্ষণের জন্য বাদ দেওয়া। | `m04-l04-health-checks-failover` |
| Liveness Probe | Process কি এমনভাবে আটকে গেছে যে restart ছাড়া সারবে না? ব্যর্থ হলে container restart হয়। | `m04-l04-health-checks-failover` |
| Readiness Probe | এই instance কি এখন request নিতে তৈরি? ব্যর্থ হলে process চলতে থাকে, শুধু load balancer তাকে traffic পাঠানো বন্ধ করে। | `m04-l04-health-checks-failover` |
| Fail Open | সব server-কে অসুস্থ দেখালে load balancer কাউকে বাদ না দিয়ে সবার মধ্যেই traffic পাঠায়, এই ভেবে যে সম্ভবত check-টাই ভুল। | `m04-l04-health-checks-failover` |
| Connection Draining | একটা server-কে pool থেকে সরানোর সময় তাকে আর নতুন request না দিয়ে, চলমান request-গুলো শেষ হওয়ার জন্য একটা সর্বোচ্চ সময় পর্যন্ত অপেক্ষা করা। | `m04-l04-health-checks-failover` |
| SIGTERM | Operating system-এর একটা signal, যা একটা process-কে বলে "ভদ্রভাবে বন্ধ হও"; process চাইলে কাজ গুছিয়ে নিতে পারে। এরপরও না থামলে সাধারণত SIGKILL দিয়ে জোর করে থামানো হয়। | `m04-l04-health-checks-failover` |
| Graceful Shutdown | বন্ধের সংকেত পেয়ে process নতুন কাজ নেওয়া বন্ধ করে, চলমান কাজ শেষ করে, connection গুছিয়ে বন্ধ করে, তারপর নিজে বের হয়। | `m04-l04-health-checks-failover` |
| Floating IP | একটা IP address যা কোনো নির্দিষ্ট machine-এর না; failover-এর সময় এক machine থেকে আরেক machine-এ সরানো যায়, ফলে client-কে কিছু বদলাতে হয় না। | `m04-l04-health-checks-failover` |
| Split Brain | দুটো node একে অপরকে মৃত ভেবে দুজনই নিজেকে প্রধান ঘোষণা করে, ফলে একই কাজ বা একই ঠিকানা দুজনের কাছে থাকে। | `m04-l04-health-checks-failover` |
| Hard Affinity | একই server-এ যাওয়ার ওপর ঠিক থাকা নির্ভর করে: অন্য server-এ গেলে কিছু ভাঙে, যেমন session হারায়। | `m04-l05-sticky-sessions` |
| Soft Affinity | একই server-এ যাওয়া শুধু গতির জন্য পছন্দ; অন্য server-এ গেলেও ঠিক উত্তর আসে, শুধু একটু ধীর। | `m04-l05-sticky-sessions` |
