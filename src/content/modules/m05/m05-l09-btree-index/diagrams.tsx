import { useMemo, useState } from 'react';
import { Choice, Readout, SimButton, Slider, Toggle } from '@/components/simulation/controls';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { createTree, depthFor, height, insert, insertAll, levels, range, searchPath, type BTree, type InsertEvent, type Page } from './btree-model';

/* ------------------------------------------------------------------ */
/* B-tree lab: insert, split, search path, range scan                  */
/* ------------------------------------------------------------------ */

const START_KEYS = [10, 20, 30, 40, 50, 60, 70];
const RANGE_WIDTH = 20;

function startTree(): BTree {
  return insertAll(createTree(3), START_KEYS);
}

function eventText(e: InsertEvent): string {
  switch (e.kind) {
    case 'found-leaf':
      return `Root থেকে নেমে leaf page ${e.page} পাওয়া গেল (${e.path.length}টা page পড়া)।`;
    case 'duplicate':
      return `Key আগে থেকেই page ${e.page}-এ আছে, কিছু বদলায়নি।`;
    case 'placed':
      return `Page ${e.page}-এ সাজানো জায়গায় বসানো হলো।`;
    case 'split-leaf':
      return `Page ${e.page}-এ 3টার বেশি key হয়ে গেছে, তাই দুই ভাগ: ডান অর্ধেক গেল নতুন page ${e.right}-এ। ডান page-এর প্রথম key ${e.up} সীমানা হিসেবে parent-এ উঠল (leaf-এও থেকে গেল)।`;
    case 'split-internal':
      return `Parent page ${e.page}-ও উপচে গেল, সেটাও দুই ভাগ (নতুন page ${e.right}); মাঝের সীমানা ${e.up} আরও উপরে উঠল।`;
    case 'new-root':
      return `Root নিজেই ভাগ হয়েছে, তাই উপরে নতুন root page ${e.page} বানানো হলো। Tree এক level উঁচু হলো, আর সব leaf এখনো একই গভীরতায়।`;
  }
}

function roleText(tree: BTree, page: Page): string {
  if (page.id === tree.root && page.leaf) return `Page ${page.id} একাই root আর leaf: tree এখনো এক page-এর। ভরে গেলে ভাগ হবে আর উপরে root তৈরি হবে।`;
  if (page.id === tree.root)
    return `Page ${page.id} root: প্রতিটা খোঁজা এখান থেকে শুরু। এর key (${page.keys.join(', ')}) শুধু সীমানা, যা বলে কোন child page-এ নামতে হবে। প্রায় সবসময় memory-র cache-এ থাকে। হারালে (নষ্ট হলে) পুরো index অচল, তাই এর বদলও WAL-এ আগে লেখা হয়।`;
  if (!page.leaf) return `Page ${page.id} internal page: সীমানা ${page.keys.join(', ')} দিয়ে নিজের range-কে ${page.children.length}টা ছোট range-এ ভাগ করে।`;
  return `Page ${page.id} leaf: এখানে আসল key আর সাথে মান বা row-এর ঠিকানা থাকে। পাশের leaf-এর ঠিকানা (→) রাখে, তাই range query parent-এ না ফিরে পরের leaf-এ যেতে পারে।`;
}

export function BTreeLab() {
  const [tree, setTree] = useState(startTree);
  const [newKey, setNewKey] = useState(25);
  const [findKey, setFindKey] = useState(45);
  const [rangeMode, setRangeMode] = useState(false);
  const [written, setWritten] = useState<number[]>([]);
  const [events, setEvents] = useState<string[]>(['শুরুতে 10, 20 … 70 ঢোকানো হয়েছে। প্রতিটা page-এ বড়জোর 3টা key ধরে।']);
  const [selected, setSelected] = useState<number | null>(null);

  const path = useMemo(() => searchPath(tree, findKey), [tree, findKey]);
  const scan = useMemo(() => range(tree, findKey, findKey + RANGE_WIDTH), [tree, findKey]);
  const rows = levels(tree);
  const reads = rangeMode ? scan.path.length + scan.leaves.length - 1 : path.length;
  const leafId = path[path.length - 1]!;
  const found = tree.pages[leafId]!.keys.includes(findKey);

  const doInsert = () => {
    const r = insert(tree, newKey);
    setTree(r.tree);
    setWritten(r.pagesWritten);
    setEvents(r.events.map(eventText));
    setSelected(null);
  };
  const reset = () => {
    setTree(startTree());
    setWritten([]);
    setEvents(['আবার শুরু থেকে: 10, 20 … 70।']);
    setSelected(null);
  };

  const pageColor = (id: number) => {
    if (written.includes(id)) return 'var(--warn)';
    if (rangeMode ? scan.path.includes(id) || scan.leaves.includes(id) : path.includes(id)) return 'var(--accent)';
    return 'var(--border)';
  };

  return (
    <SimulationFrame
      title="B-tree: page ভাগ হওয়া আর খোঁজার পথ"
      instruction="একটা key বেছে ঢোকাও, দেখো কোন page-এ যায় আর page ভরে গেলে কীভাবে ভাগ হয়। খোঁজার key বদলে দেখো root থেকে leaf পর্যন্ত কয়টা page পড়তে হয়। যেকোনো page-এ চাপ দিলে তার কাজ দেখাবে।"
      controls={
        <div className="space-y-3">
          <Slider label="নতুন key" value={newKey} min={1} max={99} onChange={setNewKey} />
          <div className="flex flex-wrap gap-2">
            <SimButton variant="primary" onClick={doInsert}>
              ঢোকাও ({newKey})
            </SimButton>
            <SimButton onClick={reset}>Reset</SimButton>
          </div>
          <Slider label="খোঁজার key" value={findKey} min={1} max={99} onChange={setFindKey} />
          <Toggle
            label={`Range query: ${findKey} থেকে ${findKey + RANGE_WIDTH}`}
            checked={rangeMode}
            onChange={setRangeMode}
            description="একবার নেমে প্রথম leaf, তারপর পাশের leaf ধরে এগোনো"
          />
        </div>
      }
      simplifications={[
        'এখানে প্রতি page-এ বড়জোর 3টা key, যাতে ভাগ হওয়া বারবার চোখে পড়ে। আসল database-এ এক page-এ কয়েকশো key, তাই tree খুব কম উঁচু।',
        'মুছে ফেলা দেখানো হয়নি। আসল database-এ মুছলে page আধখালি থাকতে পারে, পরে পাশের page-এর সাথে মেলানো বা পরিষ্কার করা হয়।',
        'Page-এর নম্বর এখানে তৈরি হওয়ার ক্রম; আসলে এটা disk-এ page-এর ঠিকানা।',
      ]}
    >
      <div className="space-y-3">
        <div className="space-y-2 overflow-x-auto rounded-md bg-[var(--surface-2)] p-2" role="group" aria-label="B-tree-এর page-গুলো, উপরে root">
          {rows.map((row, depth) => (
            <div key={depth} className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="w-full text-center text-xs text-muted sm:w-auto">
                {depth === 0 ? 'root' : depth === rows.length - 1 ? 'leaf' : 'internal'}
              </span>
              {row.map((id, i) => {
                const p = tree.pages[id]!;
                return (
                  <span key={id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelected(id)}
                      aria-pressed={selected === id}
                      aria-label={`Page ${id}${p.leaf ? ', leaf' : ''}: ${p.keys.join(', ') || 'খালি'}`}
                      className="rounded-md border-2 bg-[var(--surface)] px-1 py-0.5 text-left focus-visible:outline focus-visible:outline-2"
                      style={{ borderColor: pageColor(id) }}
                    >
                      <span className="block text-[10px] text-muted">page {id}</span>
                      <span className="flex gap-0.5 font-mono text-xs">
                        {Array.from({ length: tree.maxKeys }, (_, k) => {
                          const key = p.keys[k];
                          const hit = p.leaf && key !== undefined && (rangeMode ? scan.keys.includes(key) : key === findKey);
                          return (
                            <span
                              key={k}
                              className="inline-block min-w-[1.75rem] rounded px-1 py-0.5 text-center"
                              style={{ background: hit ? 'var(--ok-soft)' : p.leaf ? 'var(--c-database-soft)' : 'var(--accent-soft)' }}
                            >
                              {key ?? '·'}
                            </span>
                          );
                        })}
                      </span>
                    </button>
                    {p.leaf && i < row.length - 1 && (
                      <span aria-hidden="true" className="text-xs text-muted">
                        →
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <ul className="flex flex-wrap gap-3 text-xs text-muted">
          <li>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border-2" style={{ borderColor: 'var(--accent)' }} />
            {rangeMode ? 'Range query যে page পড়ল' : 'খোঁজার পথে পড়া page'}
          </li>
          <li>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border-2" style={{ borderColor: 'var(--warn)' }} />
            শেষ লেখায় যে page আবার লেখা হলো
          </li>
          <li>
            <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: 'var(--ok-soft)' }} />
            পাওয়া key
          </li>
        </ul>
        {selected !== null && tree.pages[selected] && (
          <p className="rounded-md border border-[var(--border)] p-2 text-sm">{roleText(tree, tree.pages[selected]!)}</p>
        )}
        <ol className="list-decimal space-y-0.5 pl-5 text-sm" aria-live="polite">
          {events.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ol>
        <p className="text-sm">
          {rangeMode
            ? `${findKey}..${findKey + RANGE_WIDTH}: ${scan.keys.length}টা key (${scan.keys.join(', ') || 'কিছু নেই'}). নামতে ${scan.path.length}টা page, তারপর পাশে পাশে আরও ${scan.leaves.length - 1}টা leaf।`
            : `get(${findKey}) → ${found ? 'পাওয়া গেছে' : 'নেই'}: পথ ${path.map((id) => `page ${id}`).join(' → ')}`}
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <Readout label="এই খোঁজায় পড়া page" value={String(reads)} />
          <Readout label="Tree-এর উচ্চতা" value={String(height(tree))} />
          <Readout label="শেষ লেখায় লেখা page" value={String(written.length)} tone={written.length > 1 ? 'warn' : 'neutral'} />
        </div>
      </div>
    </SimulationFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Depth lab: rows, page size, key size -> levels and disk reads       */
/* ------------------------------------------------------------------ */

const ROWS = { '1000000': 1_000_000, '10000000': 10_000_000, '100000000': 100_000_000, '1000000000': 1_000_000_000 } as const;
type Rows = keyof typeof ROWS;
const PAGES = { '4096': 4096, '8192': 8192, '16384': 16384 } as const;
type PageSize = keyof typeof PAGES;

const fmtBytes = (b: number) => {
  if (b >= 1e9) return `${(b / 1e9).toLocaleString('en-US', { maximumFractionDigits: 1 })} GB`;
  if (b >= 1e6) return `${(b / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 })} MB`;
  return `${(b / 1e3).toLocaleString('en-US', { maximumFractionDigits: 0 })} KB`;
};

export function DepthLab() {
  const [rows, setRows] = useState<Rows>('10000000');
  const [pageSize, setPageSize] = useState<PageSize>('8192');
  const [keyBytes, setKeyBytes] = useState(8);
  const [fill, setFill] = useState(70);
  const [cached, setCached] = useState(0);
  const d = depthFor({
    rows: ROWS[rows],
    pageBytes: PAGES[pageSize],
    keyBytes,
    pointerBytes: 8,
    leafEntryBytes: keyBytes + 8,
    fill: fill / 100,
    cachedLevels: cached,
  });
  const ms = d.diskReads * 0.1;

  return (
    <SimulationFrame
      title="B-tree কত গভীর: row, page আর key-এর মাপ"
      instruction="Row-এর সংখ্যা, page-এর মাপ আর key-এর মাপ বদলাও। দেখো এক page-এ কয়টা child ধরে (branching factor), tree কয় level, আর উপরের কয়টা level memory-তে রাখলে এক খোঁজায় কয়টা disk read বাকি থাকে।"
      controls={
        <div className="space-y-3">
          <Choice
            label="Row-এর সংখ্যা"
            value={rows}
            onChange={setRows}
            options={[
              { value: '1000000', label: '10 লাখ' },
              { value: '10000000', label: '1 কোটি' },
              { value: '100000000', label: '10 কোটি' },
              { value: '1000000000', label: '100 কোটি' },
            ]}
          />
          <Choice
            label="Page-এর মাপ"
            value={pageSize}
            onChange={setPageSize}
            options={[
              { value: '4096', label: '4 KB' },
              { value: '8192', label: '8 KB' },
              { value: '16384', label: '16 KB' },
            ]}
          />
          <Slider label="Key-এর মাপ" value={keyBytes} min={4} max={128} step={4} unit="byte" onChange={setKeyBytes} />
          <Slider label="Page গড়ে কতটা ভরা" value={fill} min={50} max={100} step={5} unit="%" onChange={setFill} />
          <Slider label="উপরের কয় level memory-তে" value={cached} min={0} max={4} onChange={setCached} />
        </div>
      }
      simplifications={[
        'প্রতি entry = key + 8 byte ঠিকানা ধরা হয়েছে। আসল page-এ header আর প্রতি entry-তে কিছু বাড়তি byte থাকে, তাই branching factor একটু কম হয়।',
        'Disk read-এর সময় SSD-তে প্রায় 0.1 ms ধরা (M01-এর latency সিঁড়ি)। HDD-তে একই read প্রায় 10 ms।',
        'Binary search-এর হিসাব একটা সাজানো file-এর জন্য, যেখানে প্রতি ধাপে এক page পড়তে হয়।',
      ]}
    >
      <div className="space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Readout label="Branching factor (এক page-এ child)" value={d.branching.toLocaleString('en-US')} />
          <Readout label="Tree-এর level" value={String(d.levels)} />
          <Readout label="এক খোঁজায় disk read" value={String(d.diskReads)} tone={d.diskReads <= 1 ? 'ok' : d.diskReads <= 3 ? 'neutral' : 'warn'} />
          <Readout label="সাজানো file-এ binary search-এ read" value={String(d.binarySearchReads)} />
          <Readout label="পুরো index-এর মাপ" value={fmtBytes(d.indexBytes)} />
          <Readout label="Memory-তে রাখা উপরের level" value={cached === 0 ? '0 KB' : fmtBytes(d.cachedBytes)} />
        </div>
        <p className="text-sm" aria-live="polite">
          Leaf page {d.leafPages.toLocaleString('en-US')}টা, প্রতিটায় {d.leafEntries}টা entry। এক খোঁজা ≈ {d.diskReads}টা disk read ≈ {ms.toFixed(1)} ms (SSD)।
          {cached >= d.levels
            ? ' পুরো index memory-তে: কোনো disk read লাগে না, কিন্তু memory লাগে পুরো index-এর সমান।'
            : cached > 0
              ? ' উপরের level-গুলো ছোট, তাই অল্প memory দিয়েই বেশিরভাগ disk read বাদ যায়।'
              : ' উপরের level ছোট: সেগুলো cache-এ রাখলে কম memory-তে অনেক read বাঁচে।'}
        </p>
      </div>
    </SimulationFrame>
  );
}
