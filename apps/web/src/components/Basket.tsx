import { useId, useState } from 'react'
import { usePageI18n } from '../i18n/usePageI18n'
import { formatPrice } from '../lib/format'
import { Badge } from './Badge'
import { SourceDate } from './Price'

export interface BasketTotal {
  key: string
  retailer: string
  format: string
  totalPara: number
  complete: boolean
  /** Number of basket items this format does not sell. */
  missing: number
  /** Oldest price list date used in this total. */
  listDate: string
}

export interface BasketSummaryProps {
  totals: BasketTotal[]
  headingLevel?: 2 | 3
  today?: Date
}

/**
 * Complete baskets are ranked by total. Partial baskets are listed separately and never
 * share a ranking with complete ones: their totals are not comparable.
 */
export function BasketSummary({ totals, headingLevel = 2, today }: BasketSummaryProps) {
  const { t } = usePageI18n()
  const completeId = useId()
  const partialId = useId()
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  const complete = totals.filter((total) => total.complete).sort((a, b) => a.totalPara - b.totalPara)
  const partial = totals
    .filter((total) => !total.complete)
    .sort((a, b) => a.missing - b.missing || a.totalPara - b.totalPara)
  return (
    <div className="flex flex-col gap-8">
      {complete.length > 0 && (
        <section aria-labelledby={completeId}>
          <Heading id={completeId} className="mb-3 font-display text-2xl">{t('basketComplete')}</Heading>
          <TotalsList totals={complete} cheapest={complete[0].totalPara} today={today} />
        </section>
      )}
      {partial.length > 0 && (
        <details className="rounded-lg border border-line bg-paper-raised">
          <summary className="min-h-11 cursor-pointer p-4">
            <Heading id={partialId} className="inline font-display text-xl">{t('basketPartial')}</Heading>
            <span className="text-ink-muted"> ({partial.length})</span>
          </summary>
          <section aria-labelledby={partialId} className="px-4 pb-4">
            <p className="mb-3 text-sm text-ink-soft">{t('basketPartialNote')}</p>
            <TotalsList totals={partial} today={today} />
          </section>
        </details>
      )}
    </div>
  )
}

const VISIBLE = 5

/** Compact ranked rows: format first (what shoppers know), legal name and price-list date below. */
function TotalsList({ totals, cheapest, today }: { totals: BasketTotal[]; cheapest?: number; today?: Date }) {
  const { t, tp } = usePageI18n()
  const [all, setAll] = useState(false)
  const listId = useId()
  return (
    <>
      <ol id={listId} className="divide-y divide-line rounded-lg border border-line bg-white">
        {totals.map((total, index) => (
          <li key={total.key} hidden={!all && index >= VISIBLE}
            className={`grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1 px-4 py-3 sm:grid-cols-[1.75rem_minmax(0,1fr)_auto] ${
              total.totalPara === cheapest ? 'bg-brand-subtle' : ''}`}>
            <span aria-hidden="true" className="pt-0.5 font-display text-lg font-semibold text-ink-muted tabular-nums">
              {total.complete ? `${index + 1}.` : ''}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="font-semibold leading-snug">{total.format}</span>
              <span className="truncate text-sm text-ink-muted">{total.retailer}</span>
              <span className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                {total.totalPara === cheapest && <Badge variant="cheapest" />}
                {!total.complete && <Badge variant="partial">{tp('missing', total.missing)}</Badge>}
                <SourceDate date={total.listDate} today={today} />
              </span>
            </div>
            <span className="col-start-2 sm:col-start-auto sm:text-right">
              <span className="sr-only">{t('colTotal')}: </span>
              <strong className={`block font-display font-semibold tabular-nums ${total.complete ? 'text-xl' : 'text-lg text-ink-soft'}`}>
                {formatPrice(total.totalPara)}
              </strong>
              {cheapest !== undefined && total.totalPara > cheapest && (
                <span className="text-sm text-ink-muted tabular-nums">{t('basketDiff', { amount: formatPrice(total.totalPara - cheapest) })}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
      {totals.length > VISIBLE && (
        <button type="button" aria-expanded={all} aria-controls={listId} onClick={() => setAll(!all)}
          className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">
          {all ? t('basketShowLess') : t('basketShowAll', { n: totals.length })}
        </button>
      )}
    </>
  )
}
