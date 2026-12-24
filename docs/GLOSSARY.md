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
