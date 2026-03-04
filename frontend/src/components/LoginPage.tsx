import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { forgotPassword, getDepartments, getLocations, registerCustomer } from '../api';
import { useAuth } from '../auth/AuthContext';
import { notifyError, notifySuccess } from '../notifications/toast';
import type { DepartmentDTO, LocationDTO } from '../types/customer';

export default function LoginPage() {
  const { login, setSessionFromToken, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departments, setDepartments] = useState<DepartmentDTO[]>([]);
  const [locations, setLocations] = useState<LocationDTO[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const loadLookup = async () => {
      try {
        setDepartments(await getDepartments());
        setLocations(await getLocations());
      } catch {
        // Ignore lookup errors here because login can still work without them.
      }
    };
    void loadLookup();
  }, []);

  const handleLoginSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    setIsSubmitting(true);
    try {
      await login({
        username: String(formData.get('username') ?? ''),
        password: String(formData.get('password') ?? '')
      });
      notifySuccess('Signed in successfully.');
      navigate('/dashboard');
    } catch (error) {
      notifyError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);
    try {
      const registrationToken = await registerCustomer({
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
        age: Number(formData.get('age') ?? 0),
        gender: String(formData.get('gender') ?? 'MALE') as 'MALE' | 'FEMALE',
        departmentId: formData.get('departmentId') ? Number(formData.get('departmentId')) : undefined,
        locationId: formData.get('locationId') ? Number(formData.get('locationId')) : undefined
      });
      setSessionFromToken(registrationToken);
      notifySuccess('Account created successfully.');
      navigate('/dashboard');
    } catch (error) {
      notifyError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setIsSubmitting(true);
    try {
      await forgotPassword(String(formData.get('email') ?? ''));
      notifySuccess('If your email exists, a reset link has been sent.');
      setIsForgotModalOpen(false);
    } catch (error) {
      notifyError((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeAuthModals = () => {
    setIsSignupModalOpen(false);
    setIsForgotModalOpen(false);
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <div className="card shadow border-0">
            <div className="card-body p-4">
              <h1 className="h3 mb-3">Company Directory Login</h1>
              

              <form onSubmit={handleLoginSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input className="form-control" name="username" type="email" placeholder='youremail@gmail.com' required />
                </div>
                <div className="mb-2">
                  <label className="form-label">Password</label>
                  <input className="form-control" name="password" type="password" required />
                </div>
                <button className="btn ui-primary w-100" disabled={isSubmitting} type="submit">
                  {isSubmitting ? 'Signing in...' : 'Sign in'}
                </button>
              </form>

             
              <button
                type="button"
                className="btn ui-primary w-100 mt-3"
                onClick={() => setIsSignupModalOpen(true)}
              >
                Create account
              </button>
               <button type="button" className="btn btn-link p-0 mt-2" onClick={() => setIsForgotModalOpen(true)}>
                Forgot password?
              </button>

            </div>
          </div>
        </div>
      </div>

      <div
        className={`modal fade ${isSignupModalOpen ? 'show d-block' : ''}`}
        tabIndex={-1}
        role="dialog"
        data-bs-backdrop="true"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setIsSignupModalOpen(false);
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Register new account</h5>
              <button type="button" className="btn-close" onClick={() => setIsSignupModalOpen(false)} />
            </div>
            <form onSubmit={handleSignupSubmit}>
              <div className="modal-body">
                <div className="mb-2"><label className="form-label">Full name</label><input className="form-control" name="name" required /></div>
                <div className="mb-2"><label className="form-label">Email</label><input className="form-control" name="email" type="email" required /></div>
                <div className="mb-2"><label className="form-label">Password</label><input className="form-control" name="password" type="password" minLength={6} required /></div>
                <div className="mb-2"><label className="form-label">Age</label><input className="form-control" name="age" type="number" min={1} max={120} required /></div>
                <div className="mb-2"><label className="form-label">Gender</label><select className="form-select" name="gender" defaultValue="MALE"><option value="MALE">Male</option><option value="FEMALE">Female</option></select></div>
                <div className="mb-2">
                  <label className="form-label">Department</label>
                  <select className="form-select" name="departmentId" defaultValue="">
                    <option value="">None</option>
                    {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Location</label>
                  <select className="form-select" name="locationId" defaultValue="">
                    <option value="">None</option>
                    {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn ui-neutral" onClick={() => setIsSignupModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn ui-primary" disabled={isSubmitting}>Register</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div
        className={`modal fade ${isForgotModalOpen ? 'show d-block' : ''}`}
        tabIndex={-1}
        role="dialog"
        data-bs-backdrop="true"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setIsForgotModalOpen(false);
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Forgot Password</h5>
              <button type="button" className="btn-close" onClick={() => setIsForgotModalOpen(false)} />
            </div>
            <form onSubmit={handleForgotSubmit}>
              <div className="modal-body">
                <label className="form-label">Email address</label>
                <input className="form-control" type="email" name="email" required />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn ui-neutral" onClick={() => setIsForgotModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn ui-primary" disabled={isSubmitting}>Send reset link</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {(isSignupModalOpen || isForgotModalOpen) && <div className="modal-backdrop fade show" onClick={closeAuthModals} />}
    </div>
  );
}
