import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { applicationsApi } from '../api/applications';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { JOB_TYPE_OPTIONS, STATUS_OPTIONS } from '../constants/application';
import { fromInputDate, toInputDate } from '../utils/date';
import { URL_PATTERN } from '../utils/validation';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const TEXT_FIELDS = ['company', 'role', 'location', 'jobUrl', 'salary', 'notes'];

const emptyForm = () => ({
  company: '',
  role: '',
  status: 'applied',
  jobType: 'internship',
  location: '',
  jobUrl: '',
  salary: '',
  appliedDate: toInputDate(new Date()),
  followUpDate: '',
  notes: '',
});

const toFormValues = (app) => ({
  ...emptyForm(),
  ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, app[field] || ''])),
  status: app.status,
  jobType: app.jobType || 'internship',
  appliedDate: toInputDate(app.appliedDate),
  followUpDate: toInputDate(app.followUpDate),
});

// Form values -> API body: trim text, convert dates, send null to clear the follow-up date.
const toPayload = (values) => {
  const payload = {
    ...Object.fromEntries(TEXT_FIELDS.map((field) => [field, values[field].trim()])),
    status: values.status,
    jobType: values.jobType,
    followUpDate: values.followUpDate ? fromInputDate(values.followUpDate) : null,
  };
  if (values.appliedDate) payload.appliedDate = fromInputDate(values.appliedDate);
  return payload;
};

export default function ApplicationFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');

  const {
    register, handleSubmit, reset, setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: emptyForm() });

  useEffect(() => {
    if (!isEdit) {
      reset(emptyForm());
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    applicationsApi
      .get(id)
      .then((app) => !cancelled && reset(toFormValues(app)))
      .catch((error) => !cancelled && setLoadError(getErrorMessage(error)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, reset]);

  const onSubmit = async (values) => {
    try {
      const payload = toPayload(values);
      const saved = isEdit ? await applicationsApi.update(id, payload) : await applicationsApi.create(payload);
      toast.success(isEdit ? 'Application updated' : 'Application added');
      navigate(`/applications/${saved._id}`);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      fieldErrors.forEach(({ field, message }) => setError(field, { type: 'server', message }));
      toast.error(fieldErrors.length ? 'Please fix the highlighted fields' : getErrorMessage(error));
    }
  };

  if (loading) return <Loader />;
  if (loadError) {
    return (
      <div className="page">
        <ErrorMessage message={loadError} />
        <Link to="/applications">← Back to applications</Link>
      </div>
    );
  }

  const today = toInputDate(new Date());

  return (
    <div className="page page--narrow">
      <Link to={isEdit ? `/applications/${id}` : '/applications'} className="back-link">← Back</Link>
      <h1>{isEdit ? 'Edit application' : 'Add application'}</h1>

      <form className="card form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-grid">
          <FormField label="Company *" htmlFor="company" error={errors.company?.message}>
            <input
              id="company"
              {...register('company', {
                validate: (v) => v.trim().length > 0 || 'Company is required',
                maxLength: { value: 100, message: 'At most 100 characters' },
              })}
            />
          </FormField>

          <FormField label="Role *" htmlFor="role" error={errors.role?.message}>
            <input
              id="role"
              {...register('role', {
                validate: (v) => v.trim().length > 0 || 'Role is required',
                maxLength: { value: 100, message: 'At most 100 characters' },
              })}
            />
          </FormField>

          <FormField label="Status" htmlFor="status" error={errors.status?.message}>
            <select id="status" {...register('status')}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </FormField>

          <FormField label="Job type" htmlFor="jobType" error={errors.jobType?.message}>
            <select id="jobType" {...register('jobType')}>
              {JOB_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </FormField>

          <FormField label="Location" htmlFor="location" error={errors.location?.message}>
            <input
              id="location"
              placeholder="Bengaluru / Remote"
              {...register('location', { maxLength: { value: 100, message: 'At most 100 characters' } })}
            />
          </FormField>

          <FormField label="Stipend / salary" htmlFor="salary" error={errors.salary?.message}>
            <input
              id="salary"
              placeholder="₹25,000 / month"
              {...register('salary', { maxLength: { value: 50, message: 'At most 50 characters' } })}
            />
          </FormField>

          <FormField label="Applied on" htmlFor="appliedDate" error={errors.appliedDate?.message}>
            <input
              id="appliedDate"
              type="date"
              max={today}
              {...register('appliedDate', {
                validate: (v) => !v || v <= today || 'Applied date cannot be in the future',
              })}
            />
          </FormField>

          <FormField label="Follow up on" htmlFor="followUpDate" error={errors.followUpDate?.message} hint="Shows on your dashboard when it's due.">
            <input id="followUpDate" type="date" {...register('followUpDate')} />
          </FormField>
        </div>

        <FormField label="Job posting URL" htmlFor="jobUrl" error={errors.jobUrl?.message}>
          <input
            id="jobUrl"
            type="url"
            placeholder="https://…"
            {...register('jobUrl', {
              validate: (v) => !v.trim() || URL_PATTERN.test(v.trim()) || 'Enter a URL starting with http:// or https://',
            })}
          />
        </FormField>

        <FormField label="Notes" htmlFor="notes" error={errors.notes?.message}>
          <textarea
            id="notes"
            rows={5}
            placeholder="Referral, interviewer names, prep topics…"
            {...register('notes', { maxLength: { value: 2000, message: 'At most 2000 characters' } })}
          />
        </FormField>

        <div className="form__actions">
          <Link to={isEdit ? `/applications/${id}` : '/applications'} className="btn">Cancel</Link>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting || (isEdit && !isDirty)}>
            {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </div>
  );
}
