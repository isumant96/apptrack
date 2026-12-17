import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { STATUS_OPTIONS } from '../constants/application';
import { formatDate, relativeDay } from '../utils/date';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

function FollowUpList({ title, items, emptyText, tone }) {
  return (
    <section className="card">
      <h2>{title} <span className="count">{items.length}</span></h2>
      {items.length === 0 ? (
        <p className="muted">{emptyText}</p>
      ) : (
        <ul className="follow-ups">
          {items.map((item) => (
            <li key={item._id}>
              <Link to={`/applications/${item._id}`}>
                <strong>{item.company}</strong> <span className="muted">· {item.role}</span>
              </Link>
              <span className={`follow-ups__when follow-ups__when--${tone}`} title={formatDate(item.followUpDate)}>
                {relativeDay(item.followUpDate)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    const [stats, followUps] = await Promise.all([applicationsApi.stats(), applicationsApi.followUps()]);
    return { stats, followUps };
  }, []);

  if (loading && !data) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const { stats, followUps } = data;
  const { byStatus, total, responseRate } = stats;
  const active = byStatus.applied + byStatus.oa + byStatus.interview;

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1>Hi, {user?.name?.split(' ')[0]}</h1>
          <p className="muted">Here’s where your applications stand.</p>
        </div>
        <Link to="/applications/new" className="btn btn--primary">+ Add application</Link>
      </div>

      {total === 0 ? (
        <EmptyState
          title="No applications yet"
          message="Add your first application to see your stats and follow-ups here."
          action={<Link to="/applications/new" className="btn btn--primary">Add your first application</Link>}
        />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard label="Total applications" value={total} />
            <StatCard label="In progress" value={active} hint="Applied, assessment or interview" />
            <StatCard label="Offers" value={byStatus.offer} />
            <StatCard label="Response rate" value={`${responseRate}%`} hint="Got any reply (excludes withdrawn)" />
          </div>

          <section className="card">
            <h2>By status</h2>
            <ul className="breakdown">
              {STATUS_OPTIONS.map(({ value }) => {
                const count = byStatus[value];
                const percent = Math.round((count / total) * 100);
                return (
                  <li key={value}>
                    <StatusBadge status={value} />
                    <div className="breakdown__bar" aria-hidden="true">
                      <span className={`breakdown__fill badge--${value}`} style={{ width: `${percent}%` }} />
                    </div>
                    <span className="breakdown__count">{count}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="two-col">
            <FollowUpList title="Overdue follow-ups" items={followUps.overdue} tone="overdue" emptyText="Nothing overdue. Nice!" />
            <FollowUpList title="Next 7 days" items={followUps.upcoming} tone="upcoming" emptyText="No follow-ups due this week." />
          </div>
        </>
      )}
    </div>
  );
}
