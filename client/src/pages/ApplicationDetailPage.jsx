import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { applicationsApi } from '../api/applications';
import { getErrorMessage } from '../api/client';
import useAsync from '../hooks/useAsync';
import { JOB_TYPE_LABELS, STATUS_LABELS, STATUS_OPTIONS } from '../constants/application';
import { formatDate, formatDateTime, relativeDay } from '../utils/date';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: app, loading, error, reload, setData } = useAsync(() => applicationsApi.get(id), [id]);
  const [savingStatus, setSavingStatus] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (loading && !app) return <Loader />;
  if (error) {
    return (
      <div className="page">
        <ErrorMessage message={error} onRetry={reload} />
        <Link to="/applications">← Back to applications</Link>
      </div>
    );
  }
  if (!app) return null;

  const handleStatusChange = async (event) => {
    const status = event.target.value;
    setSavingStatus(true);
    try {
      setData(await applicationsApi.update(id, { status }));
      toast.success(`Status changed to ${STATUS_LABELS[status]}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await applicationsApi.remove(id);
      toast.success('Application deleted');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  return (
    <div className="page">
      <Link to="/applications" className="back-link">← Back to applications</Link>

      <div className="page__header">
        <div>
          <h1>{app.company}</h1>
          <p className="muted">{app.role}{app.location ? ` · ${app.location}` : ''}</p>
        </div>
        <div className="page__actions">
          <Link to={`/applications/${app._id}/edit`} className="btn">Edit</Link>
          <button type="button" className="btn btn--danger" onClick={() => setConfirmOpen(true)}>Delete</button>
        </div>
      </div>

      <div className="detail-grid">
        <section className="card">
          <h2>Details</h2>
          <dl className="details">
            <dt>Status</dt>
            <dd className="status-control">
              <StatusBadge status={app.status} />
              <select aria-label="Change status" value={app.status} onChange={handleStatusChange} disabled={savingStatus}>
                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </dd>
            <dt>Job type</dt>
            <dd>{JOB_TYPE_LABELS[app.jobType] || '—'}</dd>
            <dt>Applied on</dt>
            <dd>{formatDate(app.appliedDate)}</dd>
            <dt>Follow up</dt>
            <dd>{app.followUpDate ? `${formatDate(app.followUpDate)} (${relativeDay(app.followUpDate)})` : '—'}</dd>
            <dt>Stipend / salary</dt>
            <dd>{app.salary || '—'}</dd>
            <dt>Job posting</dt>
            <dd>
              {app.jobUrl ? <a href={app.jobUrl} target="_blank" rel="noopener noreferrer">Open posting ↗</a> : '—'}
            </dd>
          </dl>
          <h3>Notes</h3>
          <p className="notes">{app.notes || <span className="muted">No notes yet.</span>}</p>
        </section>

        <section className="card">
          <h2>Status history</h2>
          <ol className="timeline">
            {(app.statusHistory || []).map((entry, index) => (
              <li key={`${entry.status}-${entry.changedAt}-${index}`}>
                <StatusBadge status={entry.status} />
                <span className="muted">{formatDateTime(entry.changedAt)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete application?"
        message={`This permanently deletes your ${app.role} application at ${app.company}.`}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
