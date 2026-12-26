import type { InterviewQuestion } from '../../../../lib/content-types.ts';

export const interview: InterviewQuestion[] = [
  {
    id: 'what-graph',
    level: 'beginner',
    question: 'What is a property graph?',
    spokenAnswer:
      'A property graph is made of vertices and edges. Each vertex has an id, a label such as Customer or Product, and a set of key-value properties. Each edge has an id, a tail vertex where it starts, a head vertex where it ends, a label such as BOUGHT, and its own properties, for example the date of the purchase. Any vertex can connect to any other, so you can store many kinds of things and relationships in one graph. Neo4j and Amazon Neptune use this model.',
    explanation:
      'Vertex আর edge; দুটোরই id, label আর properties। Edge-এর tail আর head। যেকোনো vertex যেকোনোটার সাথে যুক্ত, তাই এক graph-এ বহু ধরনের জিনিস আর সম্পর্ক।',
    followUp: 'How would you store a property graph in PostgreSQL?',
  },
  {
    id: 'store-in-sql',
    level: 'intermediate',
    question: 'How can you store a graph in a relational database, and what indexes do you need?',
    spokenAnswer:
      'Two tables. A vertices table with id, label and a JSONB properties column, and an edges table with id, tail, head, label and properties, where tail and head are foreign keys to vertices. Then I index both tail and head. The tail index finds outgoing edges, like what a user bought, and the head index finds incoming edges, like who bought a product. Without one of them, every step in that direction scans the whole edges table.',
    explanation:
      'vertices আর edges দুটো table। tail-এর index বেরোনো edge-এর জন্য, head-এর index ঢোকা edge-এর জন্য। একটা না থাকলে সেই দিকের প্রতিটা hop-এ পুরো table scan।',
    followUp: 'How would you add a new relationship type, for example REVIEWED?',
  },
  {
    id: 'recursive-cte',
    level: 'intermediate',
    question: 'How do you query a hierarchy of unknown depth in SQL?',
    spokenAnswer:
      'With a recursive common table expression, WITH RECURSIVE. It has an anchor part that gives the starting rows, for example the Electronics category, and a recursive part that joins the edges table to the rows found in the previous round. It repeats until a round produces no new rows. For a tree that ends on its own. For a graph with cycles I add a depth limit and track the path so a vertex is not visited twice. PostgreSQL 14 also has a CYCLE clause for this.',
    explanation:
      'WITH RECURSIVE: anchor শুরুর row দেয়, recursive অংশ আগের পাকের row থেকে এক ধাপ এগোয়, নতুন row না এলে থামে। Cycle থাকলে depth-এর সীমা আর আগে দেখা vertex বাদ।',
    followUp: 'Why can a query with a fixed number of joins silently return wrong results here?',
  },
  {
    id: 'cypher-vs-sql',
    level: 'intermediate',
    question: 'Why would you use a graph query language like Cypher instead of SQL for graph data?',
    spokenAnswer:
      'Because traversals become short and readable. In Cypher, finding all products under Electronics at any depth is one pattern with a variable-length edge, WITHIN star zero dot dot. The same query in SQL needs a recursive CTE that is many lines long, and I have to handle cycles myself. Both are declarative, so in both the optimizer picks a plan, for example whether to start from the products or from the category. The data model can be the same; the language fits the question better.',
    explanation:
      'Cypher-এ -[:WITHIN*0..]-> এক লাইনে যত ধাপ; SQL-এ লম্বা recursive CTE আর cycle নিজে সামলানো। দুটোই declarative, optimizer কোন দিক থেকে শুরু করবে তা বাছে।',
    followUp: 'Does a graph database make every multi-hop query fast?',
  },
  {
    id: 'fanout-supernode',
    level: 'advanced',
    question: 'A friends-of-friends query is fast at two hops and very slow at four. Why, and what do you do?',
    spokenAnswer:
      'Because work grows by the average degree at every hop. With fifty friends per user, two hops touch about two and a half thousand people, three hops about a hundred twenty-five thousand, and four hops over six million, so each extra hop is roughly fifty times more work. A graph database makes each hop cheaper but does not change that growth. I would cap the depth, filter at each hop, for example by city or recent activity, and skip supernodes such as celebrities or shared devices, which can pull in a huge part of the graph. For results that do not need to be live, I would precompute them in the background.',
    explanation:
      'প্রতি hop-এ কাজ degree গুণ; 50 বন্ধুতে hop 4 প্রায় 50 গুণ ধীর। Graph database hop সস্তা করে, গুণ থামায় না। Depth সীমা, প্রতি hop-এ filter, supernode এড়ানো, আর দরকারে আগে থেকে হিসাব করে রাখা।',
    followUp: 'How would you detect a supernode in a fraud graph?',
  },
  {
    id: 'when-graph-db',
    level: 'advanced',
    question: 'When would you add a dedicated graph database to a system, and what does it cost you?',
    spokenAnswer:
      'When many-hop relationship queries are a core feature, like fraud rings, recommendations, access control through groups and folders, or a knowledge graph. If I only have a category tree or a two-step query, PostgreSQL with joins and recursive CTEs is enough. A separate graph database means another system to run, back up and monitor, a pipeline to keep it in sync with the main database, and possible inconsistency between them. It is also weak at large aggregations, and graphs are hard to partition across machines because edges cross any split.',
    explanation:
      'অনেক ধাপের traversal মূল কাজ হলে graph database; গাছ বা দুই ধাপে PostgreSQL যথেষ্ট। খরচ: আরেকটা system চালানো, sync আর অমিল, বড় report-এ দুর্বল, আর ভাগ করা কঠিন কারণ edge সব ভাগ জুড়ে।',
    followUp: 'How is a triple-store different from a property graph?',
  },
];
