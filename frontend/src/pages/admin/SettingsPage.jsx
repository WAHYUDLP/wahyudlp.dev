import { useEffect, useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import api, { resolveMediaUrl } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const [form, setForm] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [accountForm, setAccountForm] = useState({
    username: '',
    email: '',
    current_password: '',
    new_password: '',
  });
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState('');
  const [accountErr, setAccountErr] = useState('');

  useEffect(() => {
    if (user) {
      setAccountForm((prev) => ({
        ...prev,
        username: user.username || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    api
      .get('/admin/settings')
      .then(({ data }) => {
        const s = data.data || {};
        setForm(s);
        setPhotoPreview(resolveMediaUrl(s.profile_photo_url || s.profile_photo));
      })
      .finally(() => setLoading(false));
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      const fd = new FormData();
      const textKeys = [
        'full_name',
        'short_name',
        'monogram',
        'headline',
        'subheadline',
        'bio',
        'availability_status',
        'education_institution',
        'education_degree',
        'education_period',
        'education_location',
        'education_badge',
        'education_coursework',
        'email',
        'github_url',
        'linkedin_url',
        'instagram_url',
        'cv_url',
      ];
      textKeys.forEach((k) => {
        if (form[k] !== undefined && form[k] !== null) {
          fd.append(k, String(form[k]));
        }
      });
      fd.append('is_available', form.is_available === '0' || form.is_available === false ? '0' : '1');

      if (photoFile) fd.append('profile_photo', photoFile);
      if (cvFile) fd.append('cv_file', cvFile);

      const { data } = await api.post('/admin/settings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(data.data || {});
      setPhotoFile(null);
      setCvFile(null);
      setNotice('Site settings updated successfully.');
      showSuccess('Site settings updated successfully.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showError(
        apiErrors
          ? Object.values(apiErrors).flat().join(' ')
          : err.response?.data?.message || 'Failed to update site settings.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    setAccountMsg('');
    setAccountErr('');
    try {
      const payload = {
        username: accountForm.username,
        email: accountForm.email,
      };
      if (accountForm.new_password.trim()) {
        payload.current_password = accountForm.current_password;
        payload.new_password = accountForm.new_password;
      }
      await api.put('/admin/account', payload);
      await refreshUser();
      setAccountForm((prev) => ({ ...prev, current_password: '', new_password: '' }));
      setAccountMsg('Admin credentials saved successfully.');
      showSuccess('Admin credentials saved successfully.');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      const msg = apiErrors
        ? Object.values(apiErrors).flat().join(' ')
        : err.response?.data?.message || 'Failed to update admin account.';
      setAccountErr(msg);
      showError(msg);
    } finally {
      setSavingAccount(false);
    }
  };

  if (loading) {
    return <p className="font-mono text-xs text-muted">Loading settings...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Site Settings</h1>
        <p className="mt-1 text-sm text-muted">Update your profile, headline, education, social links, and CV.</p>
      </div>

      {notice && (
        <div className="rounded-md border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-lg border border-line bg-surface p-6 space-y-4 dark:border-line-dark dark:bg-ink-surface">
          <h2 className="font-display text-base font-bold">Identity & Hero</h2>

          <div className="flex flex-wrap items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-md border border-line bg-zinc-100 dark:border-line-dark dark:bg-zinc-900">
              {photoPreview && <img src={photoPreview} alt="Profile" className="h-full w-full object-cover" />}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-3.5 py-2 text-xs font-semibold dark:border-line-dark dark:bg-ink">
              <Upload className="h-4 w-4" />
              Change Profile Photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setPhotoFile(f);
                    setPhotoPreview(URL.createObjectURL(f));
                  }
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Full Name</label>
              <input
                type="text"
                value={form.full_name || ''}
                onChange={(e) => setField('full_name', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Monogram</label>
              <input
                type="text"
                value={form.monogram || ''}
                onChange={(e) => setField('monogram', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Availability Label</label>
              <input
                type="text"
                value={form.availability_status || ''}
                onChange={(e) => setField('availability_status', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Hero Headline</label>
            <input
              type="text"
              value={form.headline || ''}
              onChange={(e) => setField('headline', e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Subheadline / Discipline</label>
            <input
              type="text"
              value={form.subheadline || ''}
              onChange={(e) => setField('subheadline', e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Bio</label>
            <textarea
              rows={3}
              value={form.bio || ''}
              onChange={(e) => setField('bio', e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
        </section>

        <section className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface">
          <h2 className="font-display text-base font-bold">Education</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Institution / University</label>
              <input
                type="text"
                value={form.education_institution || ''}
                onChange={(e) => setField('education_institution', e.target.value)}
                placeholder="Universitas Brawijaya"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Degree / Major</label>
              <input
                type="text"
                value={form.education_degree || ''}
                onChange={(e) => setField('education_degree', e.target.value)}
                placeholder="Bachelor of Informatics Engineering"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Study Period</label>
              <input
                type="text"
                value={form.education_period || ''}
                onChange={(e) => setField('education_period', e.target.value)}
                placeholder="2023 - Present"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Location</label>
              <input
                type="text"
                value={form.education_location || ''}
                onChange={(e) => setField('education_location', e.target.value)}
                placeholder="Malang, Indonesia"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Status Badge (e.g. 6th Semester / GPA)</label>
              <input
                type="text"
                value={form.education_badge || ''}
                onChange={(e) => setField('education_badge', e.target.value)}
                placeholder="6th Semester"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Key Coursework (comma-separated)</label>
              <input
                type="text"
                value={form.education_coursework || ''}
                onChange={(e) => setField('education_coursework', e.target.value)}
                placeholder="Software Engineering, Artificial Intelligence, Machine Learning..."
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-line bg-surface p-6 space-y-4 dark:border-line-dark dark:bg-ink-surface">
          <h2 className="font-display text-base font-bold">Links & CV</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <input
                type="email"
                value={form.email || ''}
                onChange={(e) => setField('email', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">CV External URL (Google Drive, etc.)</label>
              <input
                type="url"
                value={form.cv_url || ''}
                onChange={(e) => setField('cv_url', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">GitHub URL</label>
              <input
                type="url"
                value={form.github_url || ''}
                onChange={(e) => setField('github_url', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">LinkedIn URL</label>
              <input
                type="url"
                value={form.linkedin_url || ''}
                onChange={(e) => setField('linkedin_url', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Instagram URL</label>
              <input
                type="url"
                value={form.instagram_url || ''}
                onChange={(e) => setField('instagram_url', e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Or Upload CV PDF (max 10 MB)</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                className="w-full rounded-md border border-line bg-paper px-3 py-1.5 text-xs dark:border-line-dark dark:bg-ink"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Admin Account & Password Management */}
      <form
        onSubmit={handleAccountSubmit}
        className="space-y-4 rounded-lg border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-surface"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-accent" />
          <h2 className="font-display text-base font-bold">Admin Account & Security</h2>
        </div>
        <p className="text-xs text-muted">
          Update your Admin Panel login username, email, or password. Changes are saved directly to the database.
        </p>

        {accountErr && (
          <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {accountErr}
          </div>
        )}
        {accountMsg && (
          <div className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            {accountMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Admin Username *</label>
            <input
              type="text"
              required
              value={accountForm.username}
              onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Admin Email *</label>
            <input
              type="email"
              required
              value={accountForm.email}
              onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Current Password (required when changing password)</label>
            <input
              type="password"
              autoComplete="current-password"
              value={accountForm.current_password}
              onChange={(e) => setAccountForm({ ...accountForm, current_password: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">New Password (min. 8 characters)</label>
            <input
              type="password"
              autoComplete="new-password"
              value={accountForm.new_password}
              onChange={(e) => setAccountForm({ ...accountForm, new_password: e.target.value })}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm dark:border-line-dark dark:bg-ink"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingAccount}
            className="rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:opacity-90 disabled:opacity-60 dark:bg-paper dark:text-ink"
          >
            {savingAccount ? 'Saving...' : 'Save Admin Account'}
          </button>
        </div>
      </form>
    </div>
  );
}
