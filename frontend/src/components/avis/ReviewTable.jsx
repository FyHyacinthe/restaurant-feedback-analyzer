import SentimentBadge from '../ui/SentimentBadge';
import AspectList from './AspectList';
import ReviewText from './ReviewText';
import { fmtDateTime } from '../../lib/format';

export default function ReviewTable({ items }) {
  return (
    <div className="hidden overflow-hidden rounded-lg border border-line bg-surface lg:block">
      <table className="w-full table-fixed text-left">
        <caption className="sr-only">Avis analysés</caption>
        <colgroup>
          <col className="w-44" />
          <col />
          <col className="w-40" />
          <col className="w-72" />
          <col className="w-20" />
        </colgroup>
        <thead className="border-b border-line bg-page text-sm text-muted">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">Date</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Avis</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Sentiment</th>
            <th scope="col" className="px-4 py-2.5 font-medium">Aspects</th>
            <th scope="col" className="px-4 py-2.5 text-right font-medium">Note</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((r) => (
            <tr key={r.id} className="align-top">
              <td className="px-4 py-3 text-sm tabular-nums text-muted">
                <time dateTime={r.created_at}>{fmtDateTime(r.created_at)}</time>
              </td>
              <td className="px-4 py-3">
                <ReviewText text={r.text} />
              </td>
              <td className="px-4 py-3">
                <SentimentBadge sentiment={r.sentiment} />
                <p className="mt-1 text-xs tabular-nums text-muted">
                  Confiance {Math.round(r.confidence * 100)}&nbsp;%
                </p>
              </td>
              <td className="px-4 py-3">
                <AspectList aspects={r.aspects} />
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {r.rating ? (
                  <>
                    {r.rating}
                    <span className="text-muted">/5</span>
                  </>
                ) : (
                  <span className="text-muted" aria-label="Pas de note">
                    —
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
