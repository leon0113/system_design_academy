export interface TradeoffRow {
  option: string;
  benefits: string;
  costs: string;
  chooseWhen: string;
}

/** Trade-off table: options, benefits, costs, when to choose. Scrolls sideways on small screens. */
export function TradeoffTable({ rows, caption }: { rows: TradeoffRow[]; caption?: string }) {
  return (
    <div className="wide overflow-x-auto rounded-lg border border-line" role="region" aria-label={caption ?? 'Trade-off table'} tabIndex={0}>
      <table className="!m-0 min-w-[40rem] !border-0">
        {caption && <caption className="px-3 py-2 text-left text-sm text-muted">{caption}</caption>}
        <thead>
          <tr>
            <th scope="col">Option</th>
            <th scope="col">সুবিধা</th>
            <th scope="col">খরচ</th>
            <th scope="col">কখন বেছে নেবে</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.option}>
              <th scope="row" className="whitespace-nowrap">{row.option}</th>
              <td>{row.benefits}</td>
              <td>{row.costs}</td>
              <td>{row.chooseWhen}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
