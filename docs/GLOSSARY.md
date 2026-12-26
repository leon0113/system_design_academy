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
| Index | Database-এর ভেতরে মূল data থেকে বানানো একটা আলাদা খোঁজার গঠন (প্রায়ই একটা সাজানো তালিকা), যা দিয়ে পুরো table না পড়েই নির্দিষ্ট মান বা ক্রমের row খুঁজে পাওয়া যায়। | `m03-l06-pagination` |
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
| Relational Database | যে database data রাখে table-এ (row আর column), table-গুলোর সম্পর্ক রাখে id দিয়ে, আর SQL দিয়ে query করা যায়; যেমন PostgreSQL, MySQL। | `m05-l01-sql-vs-nosql` |
| Document Database | যে database একটা জিনিসের সব তথ্য একটা JSON-এর মতো document-এ একসাথে রাখে; যেমন MongoDB। | `m05-l01-sql-vs-nosql` |
| Data Model | Data কী আকারে সাজিয়ে রাখা হয় আর কীভাবে তার মধ্যে সম্পর্ক বোঝানো হয়: table আর row, JSON document, নাকি node আর edge। | `m05-l01-sql-vs-nosql` |
| Table | Relational database-এ একই ধরনের জিনিসের তালিকা; প্রতিটা row একটা জিনিস, প্রতিটা column একটা তথ্য, আর সব row-এর column একই। | `m05-l01-sql-vs-nosql` |
| Primary Key | Table-এর যে column (বা column-এর জোড়া) প্রতিটা row-কে আলাদা করে চেনায়; দুটো row-এর একই মান হতে পারে না। | `m05-l01-sql-vs-nosql` |
| Foreign Key | একটা table-এর column, যার মান আরেকটা table-এর primary key; দুই table-এর row-কে জোড়ে, আর database চাইলে নিশ্চিত করে যে সেই row আসলেই আছে। | `m05-l01-sql-vs-nosql` |
| SQL | Structured Query Language: relational database-এ data চাওয়া, লেখা আর table বানানোর ভাষা; তুমি বলো কী চাও, database ঠিক করে কীভাবে আনবে। | `m05-l01-sql-vs-nosql` |
| JOIN | SQL-এর যে কাজ দুই বা বেশি table-এর row মিলিয়ে একটা ফলাফল বানায়, সাধারণত foreign key আর primary key মিলিয়ে। | `m05-l01-sql-vs-nosql` |
| Collection | Document database-এ একই ধরনের document-এর দল, relational-এর table-এর মতো; তবে সব document-এর field এক হওয়ার বাধ্যবাধকতা নেই। | `m05-l01-sql-vs-nosql` |
| Object-Relational Mismatch | App-এর code-এ data থাকে nested object হিসেবে, relational database-এ সমতল table আর row হিসেবে; দুইয়ের মাঝে অনুবাদের যে বাড়তি কাজ আর ঝামেলা। | `m05-l01-sql-vs-nosql` |
| ORM | Object-Relational Mapper: যে library table-এর row-কে code-এর object-এ আর object-কে row-এ অনুবাদ করে, যাতে প্রতিটা query হাতে লিখতে না হয়; যেমন Prisma, TypeORM, Sequelize। | `m05-l01-sql-vs-nosql` |
| Data Locality | একসাথে যে data পড়া হয়, তা disk বা memory-তে পাশাপাশি রাখা, যাতে কম জায়গা থেকে পড়ে কাজ শেষ হয়। | `m05-l01-sql-vs-nosql` |
| Query Optimizer | Database-এর যে অংশ একটা query দেখে ঠিক করে কোন table আগে পড়বে, কোন index ব্যবহার করবে আর কীভাবে জোড়া দেবে, যাতে কাজটা সবচেয়ে কম খরচে হয়। | `m05-l01-sql-vs-nosql` |
| NoSQL | Relational না এমন database-গুলোর ছাতা নাম; document, key-value, wide-column আর graph database সবাই এর ভেতরে, আর তাদের মধ্যে মিলের চেয়ে অমিল বেশি। | `m05-l01-sql-vs-nosql` |
| Polyglot Persistence | একটা system-এ কাজ অনুযায়ী একাধিক ধরনের database ব্যবহার করা, যাতে প্রতিটা কাজ তার উপযুক্ত database পায়। | `m05-l01-sql-vs-nosql` |
| JSONB | PostgreSQL-এর column type, যা JSON-কে binary আকারে রাখে, ফলে ভেতরের field দিয়ে দ্রুত query আর index করা যায়। | `m05-l01-sql-vs-nosql` |
| One-to-Many | একটা জিনিসের অধীনে অনেকগুলো জিনিস, আর প্রতিটার মালিক ঠিক একজন; যেমন একটা order-এর অনেক item। | `m05-l02-data-relationships` |
| Many-to-One | অনেক জিনিস একই একটা ভাগের জিনিসকে দেখায়; যেমন অনেক customer একই জেলায়, অনেক product একই seller-এর। | `m05-l02-data-relationships` |
| Many-to-Many | দুই দিকেই অনেক: একটা জিনিস অনেকের সাথে যুক্ত, আর ওপাশের প্রতিটাও অনেকের সাথে; যেমন customer আর তাদের wishlist-এর product। | `m05-l02-data-relationships` |
| Document Embedding | Document database-এ সম্পর্কিত data আলাদা না রেখে মালিক document-এর ভেতরেই nested object বা array হিসেবে রাখা। | `m05-l02-data-relationships` |
| Referencing | Document database-এ সম্পর্কিত data আলাদা document-এ রেখে শুধু তার id দিয়ে দেখানো, relational-এর foreign key-র মতো। | `m05-l02-data-relationships` |
| Junction Table | Many-to-many সম্পর্ক রাখার জন্য মাঝের একটা table, যার প্রতিটা row দুই পাশের দুটো id-র একটা জোড়া; যেমন wishlist(customer_id, product_id)। | `m05-l02-data-relationships` |
| Schema-on-Write | Data-র আকার (কোন column, কী type) database আগে থেকে জানে আর লেখার সময়ই যাচাই করে; না মিললে লেখা ফিরিয়ে দেয়। | `m05-l02-data-relationships` |
| Schema-on-Read | Database যেকোনো আকারের document নেয়; data-র আকার কেমন, তা পড়ার সময় code বুঝে নেয়। | `m05-l02-data-relationships` |
| Normalization | Data এমনভাবে সাজানো যাতে প্রতিটা তথ্য ঠিক এক জায়গায় থাকে, আর বাকিরা id দিয়ে সেখানে দেখায়; ফলে বদল একবারে হয়, আর data নিজের সাথে বিরোধে যায় না। | `m05-l03-normalization-denormalization` |
| Denormalization | পড়া দ্রুত করার জন্য ইচ্ছে করে তথ্যের copy বা আগে থেকে হিসাব করা ফলাফল রাখা, এই দায়িত্ব মেনে নিয়ে যে মূল তথ্য বদলালে copy-গুলোও মিলিয়ে বদলাতে হবে। | `m05-l03-normalization-denormalization` |
| Anomaly | Data-তে copy থাকার কারণে একটা সাধারণ লেখা, বদল বা মোছার পর data নিজের সাথে বিরোধে যাওয়া, বা কোনো তথ্য হারিয়ে যাওয়া। | `m05-l03-normalization-denormalization` |
| Materialized View | একটা query-র ফলাফল table-এর মতো disk-এ জমা রাখা, যাতে প্রতিবার query না চালিয়ে সরাসরি পড়া যায়; মূল data বদলালে নতুন করে হিসাব (refresh) করতে হয়। | `m05-l03-normalization-denormalization` |
| Snapshot | কোনো একটা মুহূর্তে data যেমন ছিল তার স্থির ছবি, যা পরে মূল data বদলালেও বদলানো হয় না; যেমন order-এ কেনার সময়ের দাম। | `m05-l03-normalization-denormalization` |
| System of Record | যে data-কে সত্যি ধরা হয়; প্রতিটা তথ্য সেখানে একবার, normalized আকারে; অন্য সব কিছুর সাথে বিরোধ হলে এটাই জেতে। | `m05-l03-normalization-denormalization` |
| Derived Data | System of record থেকে হিসাব বা রূপান্তর করে বানানো data, যা হারালেও আবার বানানো যায়; যেমন counter, cache, search index, materialized view। | `m05-l03-normalization-denormalization` |
| Imperative | Computer-কে ধাপে ধাপে বলে দেওয়া কীভাবে কাজ করবে: কোন ক্রমে কোন data পড়বে, কোন শর্ত দেখবে, কোথায় loop করবে। | `m05-l04-query-languages` |
| Declarative Query | যে query শুধু বলে কী ফলাফল চাই (কোন শর্ত, কীভাবে সাজানো বা দলে ভাগ করা), কিন্তু কীভাবে বের করবে তা database-এর ওপর ছেড়ে দেয়। | `m05-l04-query-languages` |
| MapReduce | বিশাল data অনেক machine-এ ভাগ করে প্রক্রিয়া করার একটা পদ্ধতি: map function প্রতিটা record থেকে (key, value) জোড়া বের করে, reduce function একই key-র সব value মিলিয়ে একটা ফল দেয়। | `m05-l04-query-languages` |
| Aggregation Pipeline | MongoDB-র declarative query পদ্ধতি: document-গুলো কয়েকটা stage-এর ভেতর দিয়ে যায়, প্রতিটা stage আগেরটার output নিয়ে filter, দলে ভাগ, সাজানো বা রূপান্তর করে। | `m05-l04-query-languages` |
| Graph | জিনিস আর তাদের মধ্যের সম্পর্কের একটা জাল: প্রতিটা জিনিস একটা vertex, আর দুটো জিনিসের সম্পর্ক একটা edge। | `m05-l05-graph-databases` |
| Graph Database | যে database data রাখে vertex আর edge হিসেবে, আর query-তে সম্পর্ক ধরে হাঁটা (traversal) সরাসরি লেখা যায়, যত ধাপই হোক। | `m05-l05-graph-databases` |
| Vertex | Graph-এর একটা জিনিস: একজন মানুষ, একটা product, একটা phone নম্বর, একটা শহর। একে node-ও বলে। | `m05-l05-graph-databases` |
| Edge | Graph-এর দুটো vertex-এর মধ্যের একটা সম্পর্ক, যেমন "বন্ধু", "কিনেছে", "ব্যবহার করে"। একটা edge এক vertex থেকে আরেকটায় যায়। | `m05-l05-graph-databases` |
| Property Graph | যে graph model-এ প্রতিটা vertex আর edge-এর একটা id, একটা label (কী ধরনের জিনিস বা সম্পর্ক) আর key-value properties থাকে; প্রতিটা edge-এর একটা শুরুর vertex (tail) আর একটা শেষের vertex (head) থাকে। | `m05-l05-graph-databases` |
| Cypher | Property graph-এর একটা declarative query language, যেখানে vertex লেখা হয় গোল বন্ধনীতে আর edge তীর দিয়ে, যেমন (a)-[:BOUGHT]->(p); Neo4j থেকে এসেছে, এখন ISO-র GQL standard-এর ভিত্তি। | `m05-l05-graph-databases` |
| Recursive CTE | SQL-এর WITH RECURSIVE দিয়ে লেখা query, যার একটা শুরুর অংশ থাকে আর একটা অংশ যেটা নিজের আগের ফলাফলের ওপর বারবার চলে, যতক্ষণ নতুন row আসে; graph বা গাছে যত ধাপই হোক হাঁটা যায়। | `m05-l05-graph-databases` |
| Traversal | Graph-এ একটা vertex থেকে শুরু করে edge ধরে ধরে অন্য vertex-এ যাওয়া; প্রতিটা edge পার হওয়া একটা hop। | `m05-l05-graph-databases` |
| Supernode | যে vertex-এর edge সাধারণের চেয়ে অনেক অনেক বেশি, যেমন লাখো follower-ওয়ালা celebrity বা হাজারো মানুষের ব্যবহার করা public Wi-Fi; traversal এখানে পৌঁছালে হঠাৎ বিশাল হয়ে যায়। | `m05-l05-graph-databases` |
| Triple-store | যে database সব তথ্য রাখে তিন অংশের বাক্যে: (subject, predicate, object), যেমন (rahim, bought, bat) বা (rahim, city, "Dhaka")। | `m05-l05-graph-databases` |
| Key-Value Store | যে database শুধু একটা key দিয়ে একটা মান রাখে, ফেরত দেয় আর মোছে; মানের ভেতরে কী আছে তা দেখে না, তাই মানের ভেতরের কিছু দিয়ে খোঁজা যায় না। | `m05-l06-kv-widecolumn-timeseries` |
| Wide-Column Database | যে database row-গুলোকে একটা partition key দিয়ে দলে ভাগ করে, আর প্রতিটা দলের ভেতরে row-গুলো clustering key-র ক্রমে সাজিয়ে পাশাপাশি রাখে; যেমন Cassandra, HBase, Bigtable। | `m05-l06-kv-widecolumn-timeseries` |
| Partition Key | Row-এর যে অংশ ঠিক করে row কোন দলে (partition) যাবে; একই partition key-র সব row একসাথে, সাধারণত একই machine-এ থাকে। | `m05-l06-kv-widecolumn-timeseries` |
| Clustering Key | Primary key-র যে অংশ একটা partition-এর ভেতরে row-গুলোর ক্রম ঠিক করে; এই ক্রমে row disk-এ পাশাপাশি থাকে, তাই এর ওপর range পড়া দ্রুত। | `m05-l06-kv-widecolumn-timeseries` |
| Time-Series Database | সময়ের সাথে আসা মাপ (metric) রাখার জন্য তৈরি database; data সময় ধরে ভাগ করে রাখে, পুরোনো data গড়ে ছোট করে (roll-up), মেয়াদ শেষে মোছে আর খুব ঘন করে compress করে। | `m05-l06-kv-widecolumn-timeseries` |
| Cardinality | একটা field-এ কতগুলো আলাদা মান আছে; time-series-এ মোট কতগুলো আলাদা series তৈরি হয়, যা tag-গুলোর আলাদা মানের গুণফল পর্যন্ত যেতে পারে। | `m05-l06-kv-widecolumn-timeseries` |
| Roll-up | অনেকগুলো ঘন point থেকে একটা কম ঘন সারাংশ বানানো, যেমন প্রতি 10 সেকেন্ডের 360টা reading থেকে এক ঘণ্টার avg, min, max আর count; একে downsampling-ও বলে। | `m05-l06-kv-widecolumn-timeseries` |
| Retention Policy | কোন data কত দিন রাখা হবে তার নিয়ম; মেয়াদ শেষে database নিজে মুছে দেয়। | `m05-l06-kv-widecolumn-timeseries` |
| Log | শুধু শেষে যোগ হয় এমন record-এর ধারা (append-only); পুরোনো record কখনো বদলায় না। Server-এর লেখা "application log"-এর চেয়ে বড় অর্থে: machine-এর পড়ার জন্য যেকোনো record-এর ক্রম। | `m05-l07-log-and-hash-index` |
| Hash Index | Memory-তে রাখা একটা hash map, যেখানে প্রতিটা key-র পাশে লেখা থাকে data file-এর কোন byte থেকে তার শেষ record শুরু (byte offset); খুঁজতে hash map দেখে সোজা সেই জায়গায় গিয়ে একটা record পড়া হয়। | `m05-l07-log-and-hash-index` |
| Segment | Log-এর একটা নির্দিষ্ট মাপের টুকরো, একটা আলাদা file; ভরে গেলে বন্ধ (frozen) করে আর কখনো বদলানো হয় না, নতুন লেখা যায় পরের segment-এ। | `m05-l07-log-and-hash-index` |
| Compaction | পুরোনো segment থেকে বাতিল record (একই key-র আগের মান, মুছে ফেলা key) ফেলে দিয়ে শুধু প্রতিটা key-র শেষ মান রেখে নতুন, ছোট segment বানানো। | `m05-l07-log-and-hash-index` |
| Tombstone | একটা key মুছে ফেলা হয়েছে বোঝাতে log-এ যোগ করা বিশেষ record; খুঁজলে আগে এটা পাওয়া যায় তাই উত্তর "নেই", আর compaction এটা দেখে ওই key-র সব পুরোনো মান ফেলে দেয়। | `m05-l07-log-and-hash-index` |
| Checksum | Data থেকে হিসাব করা একটা ছোট সংখ্যা (যেমন CRC32), যা data-র সাথে রাখা হয়; পরে আবার হিসাব করে না মিললে বোঝা যায় data ভাঙা বা অসম্পূর্ণ। | `m05-l07-log-and-hash-index` |
| SSTable | Sorted String Table: disk-এর একটা অপরিবর্তনীয় file, যার record-গুলো key ধরে সাজানো আর প্রতিটা key একবারই আছে; LSM-tree-র মূল উপাদান। | `m05-l08-lsm-tree` |
| Sparse Index | প্রতিটা key না, শুধু কিছু দূরে দূরে key (যেমন প্রতি কয়েক KB-র block-এর প্রথম key) আর তাদের byte offset রাখা index; সাজানো file-এ বাকি key এদের মাঝে খুঁজে নেওয়া যায়। | `m05-l08-lsm-tree` |
| Memtable | LSM-tree-তে সাম্প্রতিক লেখাগুলো রাখার memory-র একটা সবসময় সাজানো গঠন (যেমন balanced tree বা skip list); ভরে গেলে পুরোটা একটা SSTable হিসেবে disk-এ লেখা হয়। | `m05-l08-lsm-tree` |
| Write-Ahead Log | Data-র আসল জায়গায় কোনো বদল করার আগে সেই বদলের কথা disk-এর একটা append-only file-এ লিখে রাখা; crash-এর পর এই log আবার চালিয়ে হারানো কাজ ফিরিয়ে আনা যায়। সংক্ষেপে WAL। | `m05-l08-lsm-tree` |
| Bloom Filter | অল্প memory-তে একটা set-এর আনুমানিক ছবি: একটা bit array আর কয়েকটা hash function; কোনো key-র জন্য "নিশ্চিত নেই" বা "হয়তো আছে" বলে। "নেই" সবসময় ঠিক, "হয়তো" মাঝে মাঝে ভুল। | `m05-l08-lsm-tree` |
| LSM-Tree | Log-Structured Merge-Tree: লেখা memory-তে সাজানো রেখে ভরলে সাজানো file (SSTable) হিসেবে disk-এ একটানা লেখা, আর background-এ সেই file-গুলো মিলিয়ে ছোট রাখার storage engine নকশা। | `m05-l08-lsm-tree` |
| Full Table Scan | কোনো index ব্যবহার না করে table-এর প্রথম থেকে শেষ পর্যন্ত প্রতিটা row পড়ে শর্ত মেলানো; row যত বেশি, খোঁজা তত ধীর। | `m05-l09-btree-index` |
| Page | Disk-এর সমান মাপের একটা block (সাধারণত 4, 8 বা 16 KB), যেটা database এক বারে পুরোটা পড়ে বা লেখে; B-tree-র প্রতিটা node একটা page। | `m05-l09-btree-index` |
| B-Tree | সমান মাপের page দিয়ে বানানো একটা সাজানো, সবসময় balanced tree: উপরের page-গুলো key-র range ভাগ করে কোন child-এ নামতে হবে বলে, নিচের leaf page-এ আসল key থাকে; key খুঁজতে root থেকে leaf পর্যন্ত কয়েকটা page পড়লেই হয়। | `m05-l09-btree-index` |
| Branching Factor | B-tree-র একটা page-এ কয়টা child page-এর ঠিকানা ধরে; এটা যত বড়, tree তত কম গভীর আর খোঁজায় তত কম page পড়তে হয়। | `m05-l09-btree-index` |
| Page Split | ভরা page-এ নতুন key ঢোকাতে গিয়ে page-টাকে দুটো প্রায় অর্ধেক-ভরা page-এ ভাগ করা আর parent page-এ নতুন সীমানা যোগ করা; এভাবেই B-tree বড় হয়। | `m05-l09-btree-index` |
| Latch | Database-এর ভেতরের একটা হালকা, কয়েক microsecond-এর lock, যা একসাথে অনেক thread একই page পড়া-বদলানোর সময় page-কে অর্ধেক-বদলানো অবস্থায় দেখা থেকে বাঁচায়; transaction-এর lock থেকে আলাদা। | `m05-l09-btree-index` |
| Copy-on-Write | কোনো data জায়গায় বদলানোর বদলে বদলানো রূপটা নতুন জায়গায় লেখা আর পুরোনোটা অক্ষত রাখা; B-tree-তে এতে crash-এর পর পুরোনো tree সবসময় ঠিক থাকে আর পাঠকরা পুরোনো রূপ পড়তে পারে। | `m05-l09-btree-index` |
| Write Amplification | Database-এ একবার লেখা data সারা জীবনে disk-এ মোট যতবার বা যত byte লেখা হয়, আর আসল লেখার অনুপাত; যেমন 100 byte লিখলে disk-এ 2,000 byte গেলে amplification 20x। | `m05-l10-index-types` |
| Secondary Index | Primary key ছাড়া অন্য column-এর ওপর বানানো index; এর key unique না-ও হতে পারে, যেমন একই user_id-তে অনেক order। | `m05-l10-index-types` |
| Heap File | Table-এর row-গুলো কোনো বিশেষ ক্রম ছাড়া যেখানে রাখা হয় সেই file; index-গুলো row-এর মান না রেখে এই file-এ row-এর ঠিকানা রাখে। | `m05-l10-index-types` |
| Clustered Index | যে index-এর leaf-এ row-এর পুরো data থাকে, তাই table-এর row-গুলো সেই index-এর key ধরে সাজানো; এক table-এ এমন index একটাই হতে পারে। | `m05-l10-index-types` |
| Covering Index | যে index-এ খোঁজার key ছাড়াও query-র দরকারি বাকি column-গুলো রাখা থাকে, তাই database table-এ না গিয়ে শুধু index পড়েই উত্তর দিতে পারে। | `m05-l10-index-types` |
| Composite Index | কয়েকটা column-কে ক্রমে জুড়ে একটা key বানানো index (concatenated index), যেমন (user_id, created_at): আগে প্রথম column ধরে সাজানো, প্রথমটা সমান হলে দ্বিতীয়টা ধরে। | `m05-l10-index-types` |
| Query Planner | Database-এর যে অংশ একটা query কীভাবে চালাবে ঠিক করে: কোন index ব্যবহার করবে, কোন table আগে পড়বে, কীভাবে join করবে; সম্ভাব্য উপায়গুলোর খরচ অনুমান করে সবচেয়ে সস্তাটা বেছে নেয় (optimizer-ও বলে)। | `m05-l11-query-optimization` |
| Selectivity | একটা শর্ত table-এর কত ভাগ row-কে মেলায়; যেমন 10 লাখের মধ্যে 100টা মিললে 0.01%। কম ভাগ মিললে (বেশি selective) index লাভজনক, বেশি ভাগ মিললে পুরো table পড়া সস্তা। | `m05-l11-query-optimization` |
| Execution Plan | একটা query চালাতে database যে ধাপগুলো নেবে তার গাছ: কোন table কীভাবে পড়বে (পুরো, index দিয়ে), কীভাবে join করবে, কোথায় sort; প্রতিটা ধাপের অনুমিত খরচ আর row সহ। EXPLAIN দিয়ে দেখা যায়। | `m05-l11-query-optimization` |
| Expression Index | একটা column-এর মান না, তার ওপর একটা হিসাবের ফলের ওপর বানানো index, যেমন LOWER(email); query-তে ঠিক একই expression থাকলে database এটা ব্যবহার করতে পারে। | `m05-l11-query-optimization` |
| N+1 Query | একটা query দিয়ে N-টা row আনার পর প্রতিটা row-এর সম্পর্কিত data আনতে আরও N-টা আলাদা query চালানো; প্রতিটা query দ্রুত হলেও N-বার database-এ যাওয়া-আসার অপেক্ষা জমে page ধীর হয়। | `m05-l11-query-optimization` |
| Commit | Transaction-এর শেষে database-কে বলা "সব লেখা পাকা করো"; commit-এর উত্তর পাওয়ার পর থেকে সবগুলো বদল একসাথে দেখা যায় আর হারায় না। | `m05-l12-transactions-acid` |
| Rollback | Transaction-এর সব বদল বাতিল করে database-কে transaction শুরুর আগের অবস্থায় ফেরানো। | `m05-l12-transactions-acid` |
| ACID | Transaction-এর চারটা নিশ্চয়তার আদ্যক্ষর: Atomicity, Consistency, Isolation, Durability; তবে প্রতিটা database এগুলোর মানে একটু আলাদাভাবে ধরে। | `m05-l12-transactions-acid` |
| Atomicity | একটা transaction-এর লেখাগুলোর হয় সবগুলো থাকে, নয় একটাও না; মাঝপথে কিছু ভাঙলে database অর্ধেক কাজ নিজেই মুছে ফেলে। | `m05-l12-transactions-acid` |
| Abort | Transaction মাঝপথে থামিয়ে তার সব লেখা বাতিল করা, ইচ্ছায় (ROLLBACK) বা বাধ্য হয়ে (error, crash, deadlock)। | `m05-l12-transactions-acid` |
| Invariant | Data সম্পর্কে এমন একটা কথা যা সবসময় সত্য থাকার কথা, যেমন "stock কখনো ঋণাত্মক না" বা "প্রতিটা order-এর একটা payment"। | `m05-l12-transactions-acid` |
| Consistency (ACID) | Transaction শুরুর আগে app-এর সব invariant সত্য থাকলে শেষেও সত্য থাকবে; এটা মূলত app-এর দায়িত্ব, database শুধু constraint দিয়ে কিছুটা পাহারা দেয়। | `m05-l12-transactions-acid` |
| Lost Update | দুটো transaction একই মান পড়ে, দুজনেই পুরোনো মান থেকে নতুন মান হিসাব করে লেখে; পরের লেখাটা আগেরটাকে মুছে দেয়, যেন আগের update কখনো হয়নি। | `m05-l12-transactions-acid` |
| Isolation | একসাথে চলা transaction-গুলো একে অপরের অসমাপ্ত কাজ দেখে না বা নষ্ট করে না; সবচেয়ে কড়া রূপে ফল এমন হয় যেন তারা একটার পর একটা চলেছে। | `m05-l12-transactions-acid` |
| BASE | Basically Available, Soft state, Eventual consistency: ACID-এর পুরো নিশ্চয়তা না দেওয়া system-গুলোর ঢিলেঢালা বর্ণনা; মূল কথা হলো সব সময় উত্তর দেওয়া, আর data কিছুক্ষণ পর মিলে যাওয়া। | `m05-l12-transactions-acid` |
| Atomic Operation | একটা ধাপে পড়া, হিসাব আর লেখা, যার মাঝে অন্য কেউ ঢুকতে পারে না; যেমন stock = stock - 1 বা MongoDB-র $inc। | `m05-l12-transactions-acid` |
| Compare-and-Set | একটা মান শুধু তখনই লেখা যখন সেটা এখনো আগে পড়া মানের সমান; মাঝে কেউ বদলে থাকলে লেখা হয় না, তখন আবার পড়ে চেষ্টা করতে হয়। | `m05-l12-transactions-acid` |
| Deadlock | দুটো transaction একে অপরের ধরে রাখা lock-এর জন্য অপেক্ষা করছে, কেউ এগোতে পারছে না; database একটাকে abort করে আরেকটাকে চলতে দেয়। | `m05-l12-transactions-acid` |
| Exponential Backoff | প্রতিবার ব্যর্থ হলে পরের চেষ্টার আগে আগের চেয়ে দ্বিগুণ (বা কয়েক গুণ) সময় অপেক্ষা করা, যাতে চাপে থাকা system সামলে নেওয়ার সময় পায়। | `m05-l12-transactions-acid` |
| Read Committed | সবচেয়ে প্রচলিত isolation level, যা দুটো জিনিস নিশ্চিত করে: পড়ার সময় শুধু commit হওয়া data দেখবে (dirty read নেই), আর লেখার সময় শুধু commit হওয়া data-র ওপর লিখবে (dirty write নেই)। | `m05-l13-read-committed` |
| Isolation Level | একসাথে চলা transaction-গুলো একে অপরের কাজ কতটা দেখতে বা নষ্ট করতে পারবে তার নির্দিষ্ট মাত্রা; কড়া level বেশি সমস্যা আটকায়, কিন্তু বেশি অপেক্ষা বা abort ঘটায়। | `m05-l13-read-committed` |
| Dirty Read | একটা transaction আরেকটা transaction-এর এমন লেখা পড়ে ফেলে, যেটা এখনো commit হয়নি; পরে সেটা বাতিলও হতে পারে। | `m05-l13-read-committed` |
| Dirty Write | একটা transaction এমন row-এ লিখে ফেলে, যেখানে আরেকটা transaction-এর লেখা এখনো commit হয়নি; দুই transaction-এর কয়েকটা লেখা তখন মিশে যেতে পারে। | `m05-l13-read-committed` |
| Row Lock | একটা নির্দিষ্ট row-এর ওপর একটা transaction-এর দাবি; যতক্ষণ সে ধরে রাখে, অন্য transaction সেই row বদলাতে পারে না, অপেক্ষা করে। | `m05-l13-read-committed` |
| Wait-for Graph | কোন transaction কোন transaction-এর lock-এর জন্য অপেক্ষা করছে তার তালিকা; এতে একটা চক্র (A অপেক্ষা করছে B-এর জন্য, B অপেক্ষা করছে A-এর জন্য) মানে deadlock। | `m05-l13-read-committed` |
| Read Uncommitted | সবচেয়ে দুর্বল isolation level: lock দিয়ে dirty write আটকায়, কিন্তু অন্য transaction-এর commit না হওয়া লেখা পড়তে দেয় (dirty read হয়)। | `m05-l13-read-committed` |
| Snapshot Isolation | যে isolation level-এ একটা transaction শুরুতে database-এর একটা স্থির ছবি পায়, আর পুরো সময় শুধু সেই মুহূর্তের আগে commit হওয়া data দেখে; পরে অন্যরা যা commit করে তা তার চোখে পড়ে না। | `m05-l14-snapshot-isolation` |
| Read Skew | একটা transaction দুটো ভিন্ন মুহূর্তের commit হওয়া data মিশিয়ে দেখে, ফলে এমন অবস্থা দেখে যা database-এ কখনো ছিল না; একে nonrepeatable read-ও বলে। | `m05-l14-snapshot-isolation` |
| Readers Don't Block Writers | MVCC-র মূল সুবিধা: পড়ার জন্য কোনো lock লাগে না, তাই লম্বা পড়া চলাকালীন লেখা স্বাভাবিকভাবে চলে, আর লেখা চলাকালীন পড়াও অপেক্ষা করে না। | `m05-l14-snapshot-isolation` |
| MVCC | Multi-Version Concurrency Control: database একই row-এর কয়েকটা version পাশাপাশি রাখে, প্রতিটায় লেখা থাকে কোন transaction বানিয়েছে আর মুছেছে; প্রতিটা transaction নিজের snapshot অনুযায়ী ঠিক version দেখে। | `m05-l14-snapshot-isolation` |
| Transaction ID | Database প্রতিটা transaction-কে যে ক্রমবর্ধমান নম্বর দেয় (txid); কে আগে শুরু হয়েছে আর কোন version কে বানিয়েছে, তা এই নম্বর দিয়ে বোঝা যায়। | `m05-l14-snapshot-isolation` |
| VACUUM | PostgreSQL-এর যে প্রক্রিয়া এমন পুরোনো row version খুঁজে তাদের জায়গা আবার ব্যবহারযোগ্য করে, যেগুলো আর কোনো transaction দেখতে পারবে না; autovacuum এটা নিজে থেকে চালায়। | `m05-l14-snapshot-isolation` |
| Bloat | মুছে ফেলার যোগ্য কিন্তু এখনো না মোছা পুরোনো version-এ table আর index-এর অপ্রয়োজনীয়ভাবে বড় হয়ে যাওয়া; query ধীর করে আর disk খায়। | `m05-l14-snapshot-isolation` |
| Undo Log | InnoDB-তে প্রতিটা বদলের আগের মানের রেকর্ড; rollback করতে আর পুরোনো snapshot-কে আগের version দেখাতে ব্যবহার হয়। | `m05-l14-snapshot-isolation` |
| HOT Update | Heap-Only Tuple update: PostgreSQL-এ যদি কোনো indexed column না বদলায় আর নতুন version একই page-এ জায়গা পায়, তাহলে কোনো index-এ নতুন entry লাগে না; পুরোনো version থেকে নতুনটায় একটা সংযোগ রাখা হয়। | `m05-l14-snapshot-isolation` |
| Read-Modify-Write | Database থেকে একটা মান পড়া, app-এ সেটা বদলানো, তারপর নতুন মান লিখে দেওয়া; দুজন একসাথে করলে পরের লেখা আগের বদল মুছে দিতে পারে। | `m05-l15-lost-updates-locking` |
| Pessimistic Locking | ধরে নেওয়া যে সংঘাত হবে, তাই data পড়ার সময়ই lock নিয়ে নেওয়া; অন্যরা সেই data বদলাতে বা lock করে পড়তে চাইলে অপেক্ষা করে। | `m05-l15-lost-updates-locking` |
| Optimistic Locking | ধরে নেওয়া যে সংঘাত কম হবে, তাই পড়ার সময় কোনো lock না নিয়ে লেখার সময় যাচাই করা যে data পড়ার পর থেকে বদলায়নি; বদলে থাকলে লেখা বাতিল, আবার পড়ে চেষ্টা। | `m05-l15-lost-updates-locking` |
| Write Skew | দুটো transaction একই data পড়ে একটা নিয়ম যাচাই করে, তারপর আলাদা আলাদা row লেখে; প্রত্যেকটা একা চললে নিয়ম ঠিক থাকত, কিন্তু একসাথে চলায় নিয়ম ভেঙে যায়। | `m05-l16-write-skew-phantoms` |
| Phantom | একটা transaction যে খোঁজার শর্তে row খুঁজেছিল, অন্য transaction-এর নতুন লেখা সেই শর্তে মেলে এমন row যোগ বা বাদ দিয়ে খোঁজার ফল বদলে দেয়; খোঁজার সময় row-টা ছিল না, তাই lock করার উপায়ও ছিল না। | `m05-l16-write-skew-phantoms` |
| Partial Unique Index | শুধু একটা শর্ত মানা row-গুলোর ওপর বসানো unique index; যেমন শুধু active row-এ, যাতে পুরোনো বা বাতিল row যত খুশি থাকতে পারে। | `m05-l16-write-skew-phantoms` |
| Exclusion Constraint | PostgreSQL-এর constraint যা বলে দুটো row-এর নির্দিষ্ট column-গুলো একটা operator-এ একসাথে মিলতে পারবে না; যেমন একই room আর তারিখের range overlap করবে না। | `m05-l16-write-skew-phantoms` |
| Materializing Conflicts | যে phantom-এর ঝুঁকি lock করার মতো row না থাকায়, তার জন্য আগে থেকে row বানিয়ে রাখা (যেমন প্রতিটা slot বা প্রতি রাতের একটা row), যাতে সংঘাত একটা সাধারণ row lock-এ পরিণত হয়। | `m05-l16-write-skew-phantoms` |
| Advisory Lock | Database-এর দেওয়া এমন একটা lock যা কোনো row বা table-এর সাথে বাঁধা না, শুধু app-এর ঠিক করা একটা নাম বা সংখ্যার; database নিজে এর অর্থ জানে না, সব code path-কে মেনে চলতে হয়। | `m05-l16-write-skew-phantoms` |
| Gap Lock | MySQL InnoDB-তে index-এর দুটো মানের মাঝের ফাঁকে বসানো lock, যাতে অন্য transaction সেই ফাঁকে নতুন row insert করতে না পারে; phantom আটকানোর একটা উপায়। | `m05-l16-write-skew-phantoms` |
| Serializable Isolation | সবচেয়ে কড়া isolation level: transaction-গুলো একসাথে চললেও database নিশ্চয়তা দেয় যে ফল এমন হবে যেন সেগুলো কোনো এক ক্রমে একটার পর একটা চলেছে। | `m05-l17-serializability` |
| Serial Execution | Database একটাই thread-এ একবারে একটা transaction পুরোটা চালায়, তারপর পরেরটা; কোনো lock বা সংঘাত খোঁজা লাগে না, কারণ কিছুই একসাথে চলে না। | `m05-l17-serializability` |
| Interactive Transaction | যে transaction-এ app একটা একটা করে query পাঠায়, প্রতিটার উত্তর দেখে পরেরটা ঠিক করে; প্রতিটা ধাপে app আর database-এর মাঝে একটা network round trip। | `m05-l17-serializability` |
| Stored Procedure | Database-এর ভেতরে রাখা একটা function যা পুরো transaction-এর logic চালায়; app শুধু নাম আর parameter পাঠায়, মাঝে কোনো round trip হয় না। | `m05-l17-serializability` |
| Two-Phase Locking (2PL) | Serializable অর্জনের lock-ভিত্তিক পদ্ধতি: পড়তে shared lock আর লিখতে exclusive lock নিতে হয়, আর সব lock transaction শেষ হওয়া পর্যন্ত ধরে রাখতে হয়; ফলে পাঠক লেখককে আর লেখক পাঠককে আটকায়। | `m05-l17-serializability` |
| Shared Lock | পড়ার lock: একই row-এ একসাথে অনেকে shared lock রাখতে পারে, কিন্তু কেউ shared রাখলে অন্য কেউ exclusive পায় না। | `m05-l17-serializability` |
| Predicate Lock | একটা খোঁজার শর্তের ওপর lock (যেমন "slot = fri-18-এর সব order"), যা সেই শর্তে মেলে এমন সব row-কে ঢাকে, এখনো না থাকা ভবিষ্যতের row সহ। | `m05-l17-serializability` |
| Index-Range Lock | Predicate lock-এর সরল কাছাকাছি রূপ: খোঁজার শর্তটাকে একটা index-এর এক অংশ বা range হিসেবে lock করা, যা মূল শর্তের চেয়ে বেশি জিনিস ঢাকতে পারে; একে next-key lock-ও বলে। | `m05-l17-serializability` |
| Serializable Snapshot Isolation (SSI) | Snapshot isolation-এর ওপর বসানো একটা পদ্ধতি যা পুরো serializability দেয়: transaction-গুলো কাউকে আটকায় না, database শুধু নজর রাখে কে কী পড়ল আর লিখল, আর commit-এর সময় পুরোনো তথ্যের ওপর ভিত্তি করে লেখা transaction-কে abort করে। | `m05-l17-serializability` |
| Database Connection | App আর database-এর মধ্যে একটা খোলা আলাপের লাইন: একটা TCP connection, তার ওপর TLS, login করা একটা user, আর database-এর দিকে সেই client-এর জন্য রাখা memory ও অবস্থা (চলমান transaction, setting)। | `m05-l18-connection-pooling` |
| Connection Pool | App-এর ভেতরে খুলে রাখা কয়েকটা database connection-এর সংগ্রহ; প্রতিটা request একটা ধার নেয়, কাজ শেষে ফেরত দেয়, আর সব ব্যস্ত থাকলে পরের request queue-তে অপেক্ষা করে। | `m05-l18-connection-pooling` |
| Idle in Transaction | PostgreSQL-এ একটা connection যেখানে `BEGIN` হয়েছে কিন্তু `COMMIT` বা `ROLLBACK` হয়নি, আর এখন কোনো query-ও চলছে না; connection, lock আর পুরোনো row version সব আটকে রাখে। | `m05-l18-connection-pooling` |
| Connection Leak | Code একটা connection ধার নিয়ে কোনো পথে (প্রায়ই error-এর পথে) ফেরত দেয় না; pool-এর সংখ্যা ধীরে ধীরে কমে, একসময় শূন্য হয়ে সব request আটকে যায়। | `m05-l18-connection-pooling` |
| PgBouncer | PostgreSQL-এর জন্য একটা হালকা আলাদা connection pooler; app-গুলো এর সাথে connect করে, আর এটা database-এর অল্প কয়েকটা আসল connection ঘুরিয়ে ফিরিয়ে ব্যবহার করে। | `m05-l18-connection-pooling` |
| Replication | একই data-র copy network-এ যুক্ত কয়েকটা machine-এ রাখা, যাতে একটা নষ্ট হলেও data থাকে, read ভাগ করা যায়, আর ব্যবহারকারীর কাছের machine থেকে উত্তর দেওয়া যায়। | `m05-l19-leader-follower-replication` |
| Leader (Primary) | Replication-এ যে copy একমাত্র লেখা গ্রহণ করে; প্রতিটা লেখা আগে নিজে বসিয়ে তারপর follower-দের পাঠায়। | `m05-l19-leader-follower-replication` |
| Follower (Replica) | Leader-এর পাঠানো change একই ক্রমে নিজের copy-তে বসানো machine; client-দের কাছে শুধু পড়ার জন্য খোলা। | `m05-l19-leader-follower-replication` |
| Replication Log | Leader-এর প্রতিটা লেখার ক্রমানুসারে সাজানো বিবরণ, যা follower-রা পড়ে নিজেদের copy-তে একই ক্রমে বসায়। | `m05-l19-leader-follower-replication` |
| Synchronous Replication | Leader লেখা নিজে বসিয়ে follower-এর কাছে পাঠায়, আর follower নিশ্চিত না করা পর্যন্ত client-কে "সফল" বলে না। | `m05-l19-leader-follower-replication` |
| Asynchronous Replication | Leader লেখা নিজে বসিয়েই client-কে "সফল" বলে, follower-এর কাছে পাঠায় কিন্তু তার উত্তরের অপেক্ষা করে না। | `m05-l19-leader-follower-replication` |
| Semi-synchronous Replication | একটা follower sync আর বাকিরা async রাখা, যাতে প্রতিটা "সফল" লেখা অন্তত দুটো machine-এ থাকে কিন্তু একটা follower নষ্ট হলে সব লেখা না থামে। | `m05-l19-leader-follower-replication` |
| Log Sequence Number (LSN) | Replication log বা WAL-এর ভেতরে একটা নির্দিষ্ট অবস্থান চিহ্নিত করা ক্রমিক নম্বর; snapshot কোন মুহূর্তের, আর follower কতদূর এগিয়েছে, তা এটা দিয়ে বোঝা যায়। | `m05-l19-leader-follower-replication` |
| Logical Replication | Storage engine-এর ভেতরের byte-এর বদলে row-স্তরের change (কোন table-এ কোন row যোগ, বদল বা মোছা হলো) পাঠানো replication; তাই leader আর follower-এ আলাদা version, এমনকি আলাদা database-ও চলতে পারে। | `m05-l19-leader-follower-replication` |
| Replication Lag | একটা লেখা leader-এ হওয়া আর follower-এ দেখা দেওয়ার মাঝের দেরি। | `m05-l20-replication-lag` |
| Eventual Consistency | লেখা থামিয়ে অপেক্ষা করলে একসময় সব copy একই অবস্থায় পৌঁছাবে, এই নিশ্চয়তা; কিন্তু কতক্ষণে পৌঁছাবে বা মাঝে কী দেখা যাবে, তা বলে না। | `m05-l20-replication-lag` |
| Read-Your-Writes Consistency | একজন user নিজে যা লিখেছে, পরে পড়লে সবসময় সেটা দেখবে; অন্যদের লেখা দেরিতে দেখা গেলেও চলে। একে read-after-write consistency-ও বলে। | `m05-l20-replication-lag` |
| Monotonic Reads | একজন user পরপর কয়েকবার পড়লে কখনো আগে দেখা নতুন data-র পরে আবার পুরোনো data দেখবে না; পুরোনো দেখতে পারে, কিন্তু সময় পিছিয়ে যাবে না। | `m05-l20-replication-lag` |
| Consistent Prefix Reads | কয়েকটা লেখা একটা নির্দিষ্ট ক্রমে হলে, যে-ই পড়ুক, সেগুলো সেই ক্রমেই দেখা দেবে; পরেরটা দেখা গেলে আগেরটাও দেখা যাবে। | `m05-l20-replication-lag` |
| Multi-Leader Replication | একাধিক node লেখা নেয়, আর প্রতিটা leader নিজের লেখা অন্য leader-দের পাঠায়; প্রতিটা leader একই সাথে অন্যদের follower। একে master-master বা active-active-ও বলে। | `m05-l21-multi-leader-replication` |
| Write Conflict | দুই leader-এ একই data একসাথে (একে অপরের লেখা না জেনে) আলাদাভাবে বদলানো, যা replication-এর সময় ধরা পড়ে আর মেলাতে হয়। | `m05-l21-multi-leader-replication` |
| Conflict Avoidance | একটা record-এর সব লেখা সবসময় একই leader-এ পাঠানো, যাতে multi-leader থাকলেও সেই record-এর জন্য কার্যত single-leader থাকে আর conflict হয় না। | `m05-l21-multi-leader-replication` |
| Convergent Conflict Resolution | Conflict এমনভাবে মেটানো যাতে সব বদল সবখানে পৌঁছানোর পর প্রতিটা replica একই শেষ মানে পৌঁছায়। | `m05-l21-multi-leader-replication` |
| Last Write Wins | Conflict হলে যে লেখার timestamp সবচেয়ে বড় সেটা রেখে বাকিগুলো ফেলে দেওয়ার নিয়ম; সবাই মেলে, কিন্তু হারা লেখা চুপচাপ হারায়। | `m05-l21-multi-leader-replication` |
| Replication Topology | লেখা এক node থেকে আরেক node-এ কোন পথে ছড়ায় তার নকশা, যেমন circular, star বা all-to-all। | `m05-l21-multi-leader-replication` |
| Leaderless Replication | যে replication-এ কোনো leader নেই: যেকোনো replica সরাসরি লেখা নেয়, client বা coordinator লেখা আর পড়া কয়েকটা replica-তে একসাথে পাঠায়, আর লেখার কোনো নির্দিষ্ট ক্রম কেউ চাপিয়ে দেয় না। | `m05-l22-leaderless-quorum` |
| Read Repair | পড়ার সময় কয়েকটা replica-র উত্তর মিলিয়ে কোনটা পুরোনো ধরা পড়লে, সেই replica-তে নতুন মানটা লিখে দেওয়া। | `m05-l22-leaderless-quorum` |
| Anti-Entropy | একটা background process যা সারাক্ষণ replica-দের data তুলনা করে আর একজনের কাছে নেই এমন data অন্যজনের কাছ থেকে copy করে দেয়। | `m05-l22-leaderless-quorum` |
| Merkle Tree | একটা hash-এর গাছ: নিচে data-র টুকরা (bucket) প্রতিটার hash, তার ওপরে প্রতি জোড়া hash-এর hash, এভাবে একটা root পর্যন্ত; দুই গাছের root মিললে সব data এক, না মিললে নিচে নেমে কোন bucket আলাদা তা খুঁজে বের করা যায়। | `m05-l22-leaderless-quorum` |
| Quorum | একটা কাজ সফল ধরতে ন্যূনতম কয়টা replica-র সম্মতি লাগে: n-টা replica-র মধ্যে লেখায় w-টা ack আর পড়ায় r-টা উত্তর; w + r > n হলে লেখা আর পড়ার দলে অন্তত একটা replica মিলবে। | `m05-l22-leaderless-quorum` |
| Sloppy Quorum | নিজের n-টা replica-র যথেষ্ট সংখ্যক নাগালের বাইরে থাকলে, নাগালের অন্য node-দের ack দিয়ে w বা r পূরণ করা; লেখা টিকে থাকে, কিন্তু পড়ার দলের সাথে overlap-এর নিশ্চয়তা থাকে না। | `m05-l22-leaderless-quorum` |
| Hinted Handoff | যে node অন্যের হয়ে সাময়িকভাবে লেখা রেখেছিল, আসল replica আবার নাগালে এলে সেই লেখা তাকে পাঠিয়ে দেওয়া; লেখার সাথে রাখা "কার জন্য" নোটটাই hint। | `m05-l22-leaderless-quorum` |
| Happens-Before | A, B-এর আগে ঘটেছে বলা হয় যদি B, A-র কথা জানে, A-র ওপর নির্ভর করে বা A-র ওপর দাঁড়িয়ে তৈরি; তখন B দিয়ে A-কে নিরাপদে overwrite করা যায়। | `m05-l23-concurrent-writes` |
| Concurrent Writes | দুটো লেখার কোনোটাই অন্যটার আগে ঘটেনি, মানে কেউ কাউকে জানে না; সময়ে কাছাকাছি হওয়া জরুরি না। | `m05-l23-concurrent-writes` |
| Sibling | একই key-এর কয়েকটা concurrent মান, যেগুলো database একসাথে রেখে দেয় কারণ কোনোটা অন্যটাকে দেখে লেখা হয়নি; পরের পড়ায় app সবগুলো পায় আর মেলায়। | `m05-l23-concurrent-writes` |
| CRDT | Conflict-free replicated data type: এমন data structure (counter, set, map, list) যার প্রতিটা copy আলাদাভাবে বদলানো যায়, আর যেকোনো ক্রমে মেলালেও সব copy একই ফলে পৌঁছায়, কিছু না হারিয়ে। | `m05-l23-concurrent-writes` |
| Version Vector | একটা key-এর প্রতিটা replica-র জন্য একটা counter-এর তালিকা; প্রতিটা replica লেখা নিলে নিজের counter বাড়ায় আর অন্যদের কাছ থেকে দেখা counter মনে রাখে, যাতে দুটো version-এর মধ্যে কোনটা পরে আর কোনগুলো concurrent তা বলা যায়। | `m05-l23-concurrent-writes` |
| Partitioning | বড় dataset-কে কয়েকটা টুকরোয় (partition বা shard) ভাগ করা, যাতে প্রতিটা record ঠিক একটা টুকরোয় থাকে আর টুকরোগুলো আলাদা machine-এ রাখা যায়; একে sharding-ও বলে। | `m05-l24-partitioning-sharding` |
| Skew | Partition-গুলোর মধ্যে data বা চাপ অসমভাবে ভাগ হওয়া, যাতে কিছু partition অন্যদের চেয়ে অনেক বেশি কাজ পায়। | `m05-l24-partitioning-sharding` |
| Hot Spot | যে partition-এ অন্যদের তুলনায় অস্বাভাবিক বেশি চাপ; বাকি node অলস থাকলেও পুরো system তার গতিতে আটকে যায়। | `m05-l24-partitioning-sharding` |
| Key Range Partitioning | প্রতিটা partition-কে key-এর একটা টানা পরিসর দেওয়া (যেমন তারিখ 1 থেকে 8, 9 থেকে 16); partition-এর ভেতরে key সাজানো থাকে, তাই পরিসরের query দ্রুত। | `m05-l24-partitioning-sharding` |
| Hash Partitioning | Key-এর hash হিসাব করে, প্রতিটা partition-কে hash-মানের একটা পরিসর দেওয়া; পাশাপাশি key-ও ছড়িয়ে যায়, তাই চাপ সমান হয়, কিন্তু key-এর ক্রম হারায়। | `m05-l24-partitioning-sharding` |
| Scatter-Gather | যে query কোনো একটা partition-এ সীমিত না, সেটা সব partition-এ একসাথে পাঠিয়ে উত্তরগুলো এনে মেলানো; সবচেয়ে ধীর partition-এর অপেক্ষা করতে হয়। | `m05-l24-partitioning-sharding` |
| Index Term | Secondary index-এ যে মান ধরে খোঁজা হয়, যেমন color:red বা category:shoe; full-text index-এ document-এর প্রতিটা শব্দ একেকটা term। | `m05-l25-partition-secondary-indexes` |
| Local Index | প্রতিটা partition শুধু নিজের document-গুলোর secondary index রাখে, অন্য partition-এর খবর রাখে না; একে document-partitioned index-ও বলে। | `m05-l25-partition-secondary-indexes` |
| Global Index | সব partition-এর data ধরে এমন secondary index, যা term অনুযায়ী আলাদাভাবে ভাগ করা; এক term-এর সব entry এক partition-এ থাকে, তাই একে term-partitioned index-ও বলে। | `m05-l25-partition-secondary-indexes` |
| Dual Write | App একই তথ্য নিজে দুটো আলাদা জায়গায় (দুটো table, database আর cache, database আর search index) লেখে; একটা সফল আর অন্যটা ব্যর্থ হলে, বা দুই লেখা দুই জায়গায় আলাদা ক্রমে পৌঁছালে, দুই জায়গা চিরকাল অমিল থাকতে পারে। | `m05-l25-partition-secondary-indexes` |
| Rebalancing | Node যোগ, বাদ বা নষ্ট হলে partition আর তার request এক node থেকে আরেক node-এ সরিয়ে আবার ন্যায্য ভাগ করা। | `m05-l26-rebalancing-routing` |
| Dynamic Partitioning | Partition একটা নির্দিষ্ট আকার ছাড়ালে database নিজেই সেটাকে দুই ভাগ করে, আর খুব ছোট হলে পাশেরটার সাথে জোড়া দেয়; ফলে partition-এর সংখ্যা data-র আকারের সাথে বাড়ে-কমে। | `m05-l26-rebalancing-routing` |
| Pre-splitting | খালি database-এ শুরুতেই কয়েকটা partition বানিয়ে রাখা, যাতে প্রথম দিন থেকেই লেখা কয়েকটা node-এ ছড়ায়; key range-এ এর জন্য key কেমন ছড়াবে আগে থেকে জানতে হয়। | `m05-l26-rebalancing-routing` |
| Virtual Node | একটা physical node hash-এর ring-এ একটা না, কয়েকটা এলোমেলো জায়গায় (token) বসে, প্রতিটা একটা ছোট পরিসরের মালিক; সংক্ষেপে vnode। | `m05-l26-rebalancing-routing` |
| Coordination Service | ছোট কিন্তু গুরুত্বপূর্ণ cluster metadata (কোন partition কোন node-এ, কে leader) নির্ভরযোগ্যভাবে রাখা আর বদল হলে সবাইকে জানানোর আলাদা system, যেমন ZooKeeper বা etcd; ভেতরে consensus দিয়ে নিজের কয়েকটা copy একমত রাখে। | `m05-l26-rebalancing-routing` |
| Gossip Protocol | প্রতিটা node নিয়মিত কয়েকটা এলোমেলো node-এর সাথে নিজের জানা cluster-এর খবর বিনিময় করে, ফলে কোনো কেন্দ্রীয় service ছাড়াই খবর অল্প সময়ে সবার কাছে ছড়িয়ে যায়। | `m05-l26-rebalancing-routing` |
| MPP | Massively Parallel Processing: একটা বড় বিশ্লেষণী query-কে কয়েকটা ধাপ আর টুকরোয় ভেঙে cluster-এর অনেক node-এ একসাথে চালানো, তারপর আংশিক ফল জোড়া দেওয়া; data warehouse-এ এভাবে query চলে। | `m05-l26-rebalancing-routing` |
| Temporal Locality | যে data এইমাত্র পড়া হয়েছে, সেটাই খুব শিগগির আবার পড়া হওয়ার প্রবণতা; এই কারণেই সম্প্রতি পড়া জিনিস cache-এ রাখলে কাজ দেয়। | `m06-l01-why-cache` |
| Miss Ratio | মোট request-এর যে ভাগ cache-এ পাওয়া যায়নি আর মূল উৎসে যেতে হয়েছে; 1 থেকে hit ratio বাদ দিলে পাওয়া যায়। | `m06-l01-why-cache` |
| Buffer Pool | Database-এর নিজের RAM-এর যে অংশে সে সম্প্রতি পড়া table আর index-এর page রাখে, যাতে পরের query disk-এ না গিয়ে উত্তর পায়। | `m06-l01-why-cache` |
| Page Cache | Operating system-এর খালি RAM-এ রাখা সম্প্রতি পড়া file-এর অংশ; একই file আবার পড়লে disk-এ যেতে হয় না। | `m06-l01-why-cache` |
| In-process Cache | App-এর নিজের process-এর memory-তে রাখা cache, যেমন Node.js-এর একটা Map; network ছাড়াই সবচেয়ে দ্রুত পড়া, কিন্তু প্রতিটা server-এর আলাদা copy আর restart হলে খালি। | `m06-l01-why-cache` |
| Shared Cache | সব app server-এর ভাগের একটা আলাদা cache server, যেমন Redis বা Memcached; প্রতিটা key-এর একটাই copy, সব server একই জিনিস দেখে। | `m06-l01-why-cache` |
| Stale Data | যে copy মূল data-র বদল এখনো পায়নি, তাই পুরোনো মান দেখায়; cache আর replica দুই জায়গাতেই হয়। | `m06-l01-why-cache` |
| Cold Cache | যে cache সবে চালু হয়েছে বা খালি হয়ে গেছে, তাই প্রায় সব request miss হয়ে মূল উৎসে যায়, যতক্ষণ না আবার ভরে। | `m06-l01-why-cache` |
