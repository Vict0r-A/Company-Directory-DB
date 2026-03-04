import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api';
import { notifyError, notifySuccess } from '../notifications/toast';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // Reset token comes from the email link query string.
  const token = useMemo(() => searchParams.get('token') ?? '', [searchParams]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const newPassword = String(formData.get('newPassword') ?? '');
    const confirmPassword = String(formData.get('confirmPassword') ?? '');

    if (newPassword !== confirmPassword) {
      notifyError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(token, newPassword);
      notifySuccess('Password reset complete. You can now sign in.');
      navigate('/');
    } catch (error) {
      notifyError((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-4">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              <h1 className="h4 mb-3">Reset Password</h1>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">New password</label>
                  <input className="form-control" name="newPassword" minLength={6} type="password" required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirm new password</label>
                  <input className="form-control" name="confirmPassword" minLength={6} type="password" required />
                </div>
                <button className="btn ui-primary w-100" disabled={submitting || !token} type="submit">
                  {submitting ? 'Updating...' : 'Reset Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
