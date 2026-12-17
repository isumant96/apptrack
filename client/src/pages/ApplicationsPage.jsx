import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { applicationsApi } from '../api/applications';
import { getErrorMessage } from '../api/client';
import useAsync from '../hooks/useAsync';
import useDebounce from '../hooks/useDebounce';
import { DEFAULT_SORT, PAGE_SIZE } from '../constants/application';
import { formatDate } from '../utils/date';
import FilterBar from '../components/FilterBar';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ApplicationsPage() {
  // Filters live in the URL, so they survive a reload and can be shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || DEFAULT_SORT;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput.trim(), 400);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const updateParams = useCallback(
    (changes, { resetPage = true } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(changes).forEach(([key, value]) => {
            if (value) next.set(key, String(value));
            else next.delete(key);
          });
          if (resetPage) next.delete('page');
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  useEffect(() => {
    if (debouncedSearch !== search) updateParams({ search: debouncedSearch });
  }, [debouncedSearch, search, updateParams]);

  const { data, loading, error, reload } = useAsync(
    () => applicationsApi.list({ status: status || undefined, search: search || undefined, sort, page, limit: PAGE_SIZE }),
    [status, search, sort, page]
  );

  const items = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = Boolean(status || search);

  const clearFilters = () => {
    setSearchInput('');
    updateParams({ status: '', search: '' });
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await applicationsApi.remove(toDelete._id);
      toast.success(`Deleted ${toDelete.company}`);
      setToDelete(null);
      // If that was the last item on this page, go back a page.
      if (items.length === 1 && page > 1) updateParams({ page: page - 1 }, { resetPage: false });
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  let content;
  if (loading && !data) {
    content = <Loader />;
  } else if (error) {
    content = <ErrorMessage message={error} onRetry={reload} />;
  } else if (items.length === 0) {
    content = hasFilters ? (
      <EmptyState
        title="No matching applications"
        message="Try a different search or status."
        action={<button type="button" className="btn" onClick={clearFilters}>Clear filters</button>}
      />
    ) : (
      <EmptyState
        title="No applications yet"
        message="Every application you add will show up here."
        action={<Link to="/applications/new" className="btn btn--primary">Add your first application</Link>}
      />
    );
  } else {
    content = (
      <>
        <div className={`card table-wrap${loading ? ' is-refreshing' : ''}`}>
          <table className="table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Status</th>
                <th>Applied</th>
                <th>Follow up</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {items.map((app) => (
                <tr key={app._id}>
                  <td><Link to={`/applications/${app._id}`}><strong>{app.company}</strong></Link></td>
                  <td>{app.role}</td>
                  <td><StatusBadge status={app.status} /></td>
                  <td>{formatDate(app.appliedDate)}</td>
                  <td>{formatDate(app.followUpDate)}</td>
                  <td className="table__actions">
                    <Link to={`/applications/${app._id}/edit`} className="btn btn--small">Edit</Link>
                    <button type="button" className="btn btn--small btn--danger-ghost" onClick={() => setToDelete(app)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {meta && (
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={(nextPage) => updateParams({ page: nextPage }, { resetPage: false })}
          />
        )}
      </>
    );
  }

  return (
    <div className="page">
      <div className="page__header">
        <h1>Applications</h1>
        <Link to="/applications/new" className="btn btn--primary">+ Add application</Link>
      </div>

      <FilterBar
        search={searchInput}
        onSearchChange={setSearchInput}
        status={status}
        onStatusChange={(value) => updateParams({ status: value })}
        sort={sort}
        onSortChange={(value) => updateParams({ sort: value === DEFAULT_SORT ? '' : value })}
      />

      {content}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete application?"
        message={toDelete ? `This permanently deletes your ${toDelete.role} application at ${toDelete.company}.` : ''}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
