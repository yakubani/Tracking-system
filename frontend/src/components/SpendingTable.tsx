import { formatDate, formatNairaEstimate, formatUsdc } from '../lib/format';
import type { ExpenseRecord, MilestoneItem } from '../lib/seedData';
import { EmptyState } from './EmptyState';
import { TxLink } from './TxLink';

export interface SpendingTableProps {
  milestones: MilestoneItem[];
  expenses: ExpenseRecord[];
  onReceiptClick?: (expense: ExpenseRecord) => void;
}

export function SpendingTable({ milestones, expenses, onReceiptClick }: SpendingTableProps) {
  if (expenses.length === 0) {
    return (
      <section className="card stack-md" aria-labelledby="receipts-title">
        <h2 id="receipts-title" className="type-section-title">
          Receipts
        </h2>
        <EmptyState
          title="No receipts uploaded yet"
          description="Expenses and supplier receipts appear here as soon as the NGO documents withdrawn milestone funds."
        />
      </section>
    );
  }

  const grouped = milestones
    .map((milestone) => ({
      milestone,
      items: expenses.filter((e) => e.milestoneIndex === milestone.index),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <section className="card stack-md" aria-labelledby="receipts-title">
      <h2 id="receipts-title" className="type-section-title">
        Receipts
      </h2>

      <div className="stack-lg">
        {grouped.map(({ milestone, items }) => (
          <div key={milestone.index} className="stack-sm">
            <h3 className="type-card-title">
              Milestone {milestone.index + 1}: {milestone.title}
            </h3>

            <div className="tt-table-wrap">
              <table className="tt-table">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Date</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Receipt</th>
                    <th scope="col">Chain record</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((expense) => (
                    <tr key={expense.id}>
                      <td>
                        <div className="stack-xs">
                          <span>{expense.item}</span>
                          <span className="type-small">{expense.expenseType}</span>
                        </div>
                      </td>
                      <td>{formatDate(expense.date)}</td>
                      <td>
                        <div className="stack-xs">
                          <strong>{formatUsdc(expense.amount)}</strong>
                          <span className="type-small">
                            {formatNairaEstimate(expense.amount, { includeAbout: false })}
                          </span>
                        </div>
                      </td>
                      <td>
                        <a
                          href={expense.receiptUrl}
                          className="tt-txlink tt-txlink--compact"
                          onClick={(event) => {
                            if (expense.receiptUrl.startsWith('#')) {
                              event.preventDefault();
                              onReceiptClick?.(expense);
                            }
                          }}
                        >
                          Receipt
                        </a>
                      </td>
                      <td>
                        <TxLink txHash={expense.txHash} label="Chain record" compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
