import { useEffect, useMemo, useState } from 'react';
import {
  changePassword,
  createEmployee,
  createDepartment,
  createLocation,
  customerProfilePictureUrl,
  deleteProfileImage,
  deleteCustomer,
  deleteDepartment,
  deleteLocation,
  getCustomers,
  getDepartments,
  getLocations,
  updateCustomer,
  updateDepartment,
  updateLocation,
  uploadProfileImage
} from '../api';
import { useAuth } from '../auth/AuthContext';
import { notifyError, notifyInfo, notifySuccess } from '../notifications/toast';
import type { CustomerDTO, DepartmentDTO, LocationDTO } from '../types/customer';

type SectionTab = 'customers' | 'departments' | 'locations';

export default function DashboardPage() {
  const { username, logout, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<SectionTab>('customers');

  const [customerList, setCustomerList] = useState<CustomerDTO[]>([]);
  const [departmentList, setDepartmentList] = useState<DepartmentDTO[]>([]);
  const [locationList, setLocationList] = useState<LocationDTO[]>([]);

  const [activeCustomer, setActiveCustomer] = useState<CustomerDTO | null>(null);
  const [activeDepartment, setActiveDepartment] = useState<DepartmentDTO | null>(null);
  const [activeLocation, setActiveLocation] = useState<LocationDTO | null>(null);

  const [search, setSearch] = useState('');
  const [filterDepartmentId, setFilterDepartmentId] = useState<number | undefined>(undefined);
  const [filterLocationId, setFilterLocationId] = useState<number | undefined>(undefined);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showRemoveImageModal, setShowRemoveImageModal] = useState(false);
  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showDepartmentDeleteModal, setShowDepartmentDeleteModal] = useState(false);
  const [showLocationDeleteModal, setShowLocationDeleteModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  const [departmentModalMode, setDepartmentModalMode] = useState<'create' | 'edit'>('create');
  const [locationModalMode, setLocationModalMode] = useState<'create' | 'edit'>('create');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadLookup = async () => {
    const [departments, locations] = await Promise.all([getDepartments(), getLocations()]);
    setDepartmentList(departments);
    setLocationList(locations);
  };

  const loadCustomers = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      setCustomerList(await getCustomers({ search, departmentId: filterDepartmentId, locationId: filterLocationId }));
    } catch (error) {
      const message = (error as Error).message;
      setErrorMessage(message);
      notifyError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const reloadAll = async () => {
    await loadLookup();
    await loadCustomers();
  };

  const resetFilters = async () => {
    setSearch('');
    setFilterDepartmentId(undefined);
    setFilterLocationId(undefined);
    setIsLoading(true);
    setErrorMessage(null);
    try {
      setCustomerList(await getCustomers());
    } catch (error) {
      const message = (error as Error).message;
      setErrorMessage(message);
      notifyError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // First load gets lookups and customers together.
    void reloadAll();
  }, []);

  useEffect(() => {
    // Small delay prevents a request on every key press while typing.
    const timeoutId = window.setTimeout(() => {
      if (activeTab === 'customers') {
        void loadCustomers();
      }
    }, 250);
    return () => window.clearTimeout(timeoutId);
  }, [search, filterDepartmentId, filterLocationId, activeTab]);

  const stats = useMemo(() => ({
    customers: customerList.length,
    departments: departmentList.length,
    locations: locationList.length
  }), [customerList.length, departmentList.length, locationList.length]);

  const loggedInEmployee = useMemo(
    () => customerList.find((customer) => customer.email.toLowerCase() === (username ?? '').toLowerCase()),
    [customerList, username]
  );

  const handleCreateCustomer: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;
    const formData = new FormData(event.currentTarget);
    try {
      await createEmployee({
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        password: String(formData.get('password') ?? ''),
        age: Number(formData.get('age') ?? 0),
        gender: String(formData.get('gender') ?? 'MALE') as 'MALE' | 'FEMALE',
        departmentId: formData.get('departmentId') ? Number(formData.get('departmentId')) : undefined,
        locationId: formData.get('locationId') ? Number(formData.get('locationId')) : undefined
      });
      setShowCreateModal(false);
      notifySuccess('Employee created successfully.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleUpdateCustomer: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!activeCustomer) return;
    const formData = new FormData(event.currentTarget);
    try {
      await updateCustomer(activeCustomer.id, {
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        age: Number(formData.get('age') ?? 0),
        gender: String(formData.get('gender') ?? 'MALE') as 'MALE' | 'FEMALE',
        departmentId: formData.get('departmentId') ? Number(formData.get('departmentId')) : undefined,
        locationId: formData.get('locationId') ? Number(formData.get('locationId')) : undefined
      });
      setShowEditModal(false);
      notifySuccess('Employee updated successfully.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!activeCustomer) return;
    try {
      const deletingOwnAccount = activeCustomer.email.toLowerCase() === (username ?? '').toLowerCase();
      await deleteCustomer(activeCustomer.id);
      setShowDeleteModal(false);
      // Deleting your own record should end the current session.
      if (deletingOwnAccount) {
        notifySuccess('Account deleted successfully.');
        logout();
        return;
      }
      notifyInfo('Employee deleted.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleUploadImage: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!activeCustomer) return;
    const formData = new FormData(event.currentTarget);
    const uploadedFile = formData.get('file');
    if (!(uploadedFile instanceof File)) return;
    try {
      await uploadProfileImage(activeCustomer.id, uploadedFile);
      setShowImageModal(false);
      notifySuccess('Profile image uploaded.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleDepartmentSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '');

    try {
      if (departmentModalMode === 'create') {
        await createDepartment(name);
      } else if (activeDepartment) {
        await updateDepartment(activeDepartment.id, name);
      }
      setShowDepartmentModal(false);
      notifySuccess('Department saved.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleLocationSubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '');

    try {
      if (locationModalMode === 'create') {
        await createLocation(name);
      } else if (activeLocation) {
        await updateLocation(activeLocation.id, name);
      }
      setShowLocationModal(false);
      notifySuccess('Location saved.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleDepartmentDelete: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!activeDepartment) return;
    const formData = new FormData(event.currentTarget);
    const reassignTo = formData.get('reassignTo') ? Number(formData.get('reassignTo')) : undefined;
    try {
      await deleteDepartment(activeDepartment.id, reassignTo);
      setShowDepartmentDeleteModal(false);
      notifyInfo('Department deleted.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleLocationDelete: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    if (!activeLocation) return;
    const formData = new FormData(event.currentTarget);
    const reassignTo = formData.get('reassignTo') ? Number(formData.get('reassignTo')) : undefined;
    try {
      await deleteLocation(activeLocation.id, reassignTo);
      setShowLocationDeleteModal(false);
      notifyInfo('Location deleted.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleChangePassword: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      await changePassword(String(formData.get('currentPassword') ?? ''), String(formData.get('newPassword') ?? ''));
      setShowChangePasswordModal(false);
      notifySuccess('Password changed successfully.');
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    logout();
  };

  const handleDeleteOwnAccount = async () => {
    if (!loggedInEmployee) {
      notifyError('Unable to identify your account.');
      return;
    }

    try {
      await deleteCustomer(loggedInEmployee.id);
      setShowDeleteAccountModal(false);
      notifySuccess('Account deleted successfully.');
      logout();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  const handleRemoveImage = async () => {
    if (!activeCustomer) return;
    try {
      await deleteProfileImage(activeCustomer.id);
      setShowRemoveImageModal(false);
      notifySuccess('Profile image removed.');
      await reloadAll();
    } catch (error) {
      notifyError((error as Error).message);
    }
  };

  return (
    <div className="container-fluid py-4">
      {isAdmin && (
        <div className="alert alert-warning border-0 shadow-sm fw-semibold">
          Admin Mode: You are signed in as the system administrator account. 
        </div>
      )}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Company Directory Database</h1>
          <small className="text-secondary">
            Logged in as {loggedInEmployee ? `${loggedInEmployee.name}, ${loggedInEmployee.email}` : username}
          </small>
        </div>
        <div className="d-flex gap-2">
          {!isAdmin && <button className="btn ui-danger" onClick={() => setShowDeleteAccountModal(true)}>Delete Account</button>}
          {!isAdmin && <button className="btn ui-primary" onClick={() => setShowChangePasswordModal(true)}>Change Password</button>}
          <button className="btn ui-neutral" onClick={() => setShowLogoutModal(true)}>Logout</button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <MetricCard label="Employees" value={stats.customers} />
        <MetricCard label="Departments" value={stats.departments} />
        <MetricCard label="Locations" value={stats.locations} />
      </div>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item"><button className={`nav-link ${activeTab === 'customers' ? 'active' : ''}`} onClick={() => setActiveTab('customers')}>Employees</button></li>
        <li className="nav-item"><button className={`nav-link ${activeTab === 'departments' ? 'active' : ''}`} onClick={() => setActiveTab('departments')}>Departments</button></li>
        <li className="nav-item"><button className={`nav-link ${activeTab === 'locations' ? 'active' : ''}`} onClick={() => setActiveTab('locations')}>Locations</button></li>
      </ul>

      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
      {isLoading && <div className="alert alert-info">Loading...</div>}

      {activeTab === 'customers' && (
        <>
          <div className="card shadow-sm border-0 mb-3">
            <div className="card-body d-flex flex-wrap gap-2 align-items-end">
              <div className="flex-grow-1">
                <label className="form-label">Search</label>
                <input className="form-control" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or email..." />
              </div>
              <div>
                <label className="form-label">Department</label>
                <select className="form-select" value={filterDepartmentId ?? ''} onChange={(event) => setFilterDepartmentId(event.target.value ? Number(event.target.value) : undefined)}>
                  <option value="">All</option>
                  {departmentList.map((department) => <option value={department.id} key={department.id}>{department.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Location</label>
                <select className="form-select" value={filterLocationId ?? ''} onChange={(event) => setFilterLocationId(event.target.value ? Number(event.target.value) : undefined)}>
                  <option value="">All</option>
                  {locationList.map((location) => <option value={location.id} key={location.id}>{location.name}</option>)}
                </select>
              </div>
              <button className="btn ui-primary" onClick={() => void loadCustomers()}>Apply</button>
              <button
                className="btn ui-neutral"
                onClick={() => void resetFilters()}
              >
                Reset
              </button>
              {isAdmin && <button className="btn ui-primary" onClick={() => setShowCreateModal(true)}>+ Add Employee</button>}
            </div>
          </div>

          <div className="row g-3">
            {customerList.map((customer) => (
              <div className="col-12 col-md-6 col-xl-4" key={customer.id}>
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={customer.profileImageId ? customerProfilePictureUrl(customer.id) : 'https://placehold.co/96x96'}
                        className="employee-avatar"
                        alt={customer.name}
                        width={64}
                        height={64}
                      />
                      <div>
                        <h2 className="h5 mb-1">{customer.name}</h2>
                        <div className="text-secondary small">{customer.email}</div>
                        <div className="text-secondary small">{customer.gender} | {customer.age}</div>
                        <div className="text-secondary small">{customer.departmentName ?? 'No Department'} · {customer.locationName ?? 'No Location'}</div>
                      </div>
                    </div>

                    <div className="d-flex gap-2 mt-3">
                      <button
                        className="btn btn-sm ui-primary"
                        disabled={!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase()}
                        onClick={() => { setActiveCustomer(customer); setShowEditModal(true); }}
                        title={!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase() ? 'You can only edit your own profile' : ''}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm ui-danger"
                        disabled={
                          (!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase())
                          || (isAdmin && customer.email.toLowerCase() === (username ?? '').toLowerCase())
                        }
                        onClick={() => { setActiveCustomer(customer); setShowDeleteModal(true); }}
                        title={
                          isAdmin && customer.email.toLowerCase() === (username ?? '').toLowerCase()
                            ? 'Admin users cannot delete their own account'
                            : (!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase()
                              ? 'You can only delete your own profile'
                              : '')
                        }
                      >
                        Delete
                      </button>
                      <button
                        className="btn btn-sm ui-neutral"
                        disabled={!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase()}
                        onClick={() => { setActiveCustomer(customer); setShowImageModal(true); }}
                        title={!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase() ? 'You can only update your own profile image' : ''}
                      >
                        Image
                      </button>
                      <button
                        className="btn btn-sm ui-danger"
                        disabled={
                          !customer.profileImageId ||
                          (!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase())
                        }
                        onClick={() => { setActiveCustomer(customer); setShowRemoveImageModal(true); }}
                        title={!customer.profileImageId
                          ? 'No profile image to remove'
                          : (!isAdmin && customer.email.toLowerCase() !== (username ?? '').toLowerCase()
                            ? 'You can only update your own profile image'
                            : '')
                        }
                      >
                        Remove image
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'departments' && (
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 mb-0">Departments</h2>
              {isAdmin && (
                <button className="btn ui-primary" onClick={() => { setDepartmentModalMode('create'); setActiveDepartment(null); setShowDepartmentModal(true); }}>
                  + Add Department
                </button>
              )}
            </div>
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employees</th>
                  {isAdmin && <th className="text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {departmentList.map((department) => (
                  <tr key={department.id}>
                    <td>{department.name}</td>
                    <td>{department.memberCount}</td>
                    {isAdmin && (
                      <td className="d-flex gap-2">
                        <button className="btn btn-sm ui-primary" onClick={() => { setDepartmentModalMode('edit'); setActiveDepartment(department); setShowDepartmentModal(true); }}>
                          Edit
                        </button>
                        <button className="btn btn-sm ui-danger" onClick={() => { setActiveDepartment(department); setShowDepartmentDeleteModal(true); }}>
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'locations' && (
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 mb-0">Locations</h2>
              {isAdmin && (
                <button className="btn ui-primary" onClick={() => { setLocationModalMode('create'); setActiveLocation(null); setShowLocationModal(true); }}>
                  + Add Location
                </button>
              )}
            </div>
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Employees</th>
                  {isAdmin && <th className="text-end">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {locationList.map((location) => (
                  <tr key={location.id}>
                    <td>{location.name}</td>
                    <td>{location.memberCount}</td>
                    {isAdmin && (
                      <td className="d-flex gap-2">
                        <button className="btn btn-sm ui-primary" onClick={() => { setLocationModalMode('edit'); setActiveLocation(location); setShowLocationModal(true); }}>
                          Edit
                        </button>
                        <button className="btn btn-sm ui-danger" onClick={() => { setActiveLocation(location); setShowLocationDeleteModal(true); }}>
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={showCreateModal} title="Create Employee" onClose={() => setShowCreateModal(false)}>
        <CustomerForm submitLabel="Create" onSubmit={handleCreateCustomer} includePassword departments={departmentList} locations={locationList} />
      </Modal>

      <Modal open={showEditModal} title="Update Employee" onClose={() => setShowEditModal(false)}>
        <CustomerForm submitLabel="Update" onSubmit={handleUpdateCustomer} initial={activeCustomer ?? undefined} includePassword={false} departments={departmentList} locations={locationList} />
      </Modal>

      <Modal open={showDeleteModal} title="Delete Employee" onClose={() => setShowDeleteModal(false)}>
        <p>Delete {activeCustomer?.name}?</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn ui-neutral" onClick={() => setShowDeleteModal(false)}>Cancel</button>
          <button className="btn ui-danger" onClick={() => void handleDeleteCustomer()}>Confirm delete</button>
        </div>
      </Modal>

      <Modal open={showImageModal} title="Upload Profile Image" onClose={() => setShowImageModal(false)}>
        <form onSubmit={handleUploadImage}>
          <div className="mb-3">
            <label className="form-label">JPG file</label>
            <input className="form-control" type="file" name="file" accept="image/jpeg,image/jpg" required />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button className="btn ui-neutral" type="button" onClick={() => setShowImageModal(false)}>Cancel</button>
            <button className="btn ui-primary" type="submit">Upload</button>
          </div>
        </form>
      </Modal>

      <Modal open={showRemoveImageModal} title="Remove Profile Image" onClose={() => setShowRemoveImageModal(false)}>
        <p>Remove profile image for {activeCustomer?.name}?</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn ui-neutral" type="button" onClick={() => setShowRemoveImageModal(false)}>Cancel</button>
          <button className="btn ui-danger" type="button" onClick={() => void handleRemoveImage()}>Remove image</button>
        </div>
      </Modal>

      <Modal open={showDepartmentModal} title={departmentModalMode === 'create' ? 'Create Department' : 'Update Department'} onClose={() => setShowDepartmentModal(false)}>
        <form onSubmit={handleDepartmentSubmit}>
          <div className="mb-3">
            <label className="form-label">Department name</label>
            <input className="form-control" name="name" defaultValue={activeDepartment?.name ?? ''} required />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn ui-neutral" onClick={() => setShowDepartmentModal(false)}>Cancel</button>
            <button type="submit" className="btn ui-primary">Save</button>
          </div>
        </form>
      </Modal>

      <Modal open={showLocationModal} title={locationModalMode === 'create' ? 'Create Location' : 'Update Location'} onClose={() => setShowLocationModal(false)}>
        <form onSubmit={handleLocationSubmit}>
          <div className="mb-3">
            <label className="form-label">Location name</label>
            <input className="form-control" name="name" defaultValue={activeLocation?.name ?? ''} required />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn ui-neutral" onClick={() => setShowLocationModal(false)}>Cancel</button>
            <button type="submit" className="btn ui-primary">Save</button>
          </div>
        </form>
      </Modal>

      <Modal open={showDepartmentDeleteModal} title="Delete Department" onClose={() => setShowDepartmentDeleteModal(false)}>
        <form onSubmit={handleDepartmentDelete}>
          <p>Delete {activeDepartment?.name}. If assigned employees exist, choose reassignment target.</p>
          <div className="mb-3">
            <label className="form-label">Reassign employees to (optional)</label>
            <select className="form-select" name="reassignTo" defaultValue="">
              <option value="">No reassignment</option>
              {departmentList.filter((department) => department.id !== activeDepartment?.id).map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn ui-neutral" onClick={() => setShowDepartmentDeleteModal(false)}>Cancel</button>
            <button type="submit" className="btn ui-danger">Confirm delete</button>
          </div>
        </form>
      </Modal>

      <Modal open={showLocationDeleteModal} title="Delete Location" onClose={() => setShowLocationDeleteModal(false)}>
        <form onSubmit={handleLocationDelete}>
          <p>Delete {activeLocation?.name}. If assigned employees exist, choose reassignment target.</p>
          <div className="mb-3">
            <label className="form-label">Reassign employees to (optional)</label>
            <select className="form-select" name="reassignTo" defaultValue="">
              <option value="">No reassignment</option>
              {locationList.filter((location) => location.id !== activeLocation?.id).map((location) => (
                <option key={location.id} value={location.id}>{location.name}</option>
              ))}
            </select>
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn ui-neutral" onClick={() => setShowLocationDeleteModal(false)}>Cancel</button>
            <button type="submit" className="btn ui-danger">Confirm delete</button>
          </div>
        </form>
      </Modal>

      <Modal open={showChangePasswordModal} title="Change Password" onClose={() => setShowChangePasswordModal(false)}>
        <form onSubmit={handleChangePassword}>
          <div className="mb-2"><label className="form-label">Current password</label><input className="form-control" name="currentPassword" type="password" required /></div>
          <div className="mb-3"><label className="form-label">New password</label><input className="form-control" name="newPassword" type="password" minLength={6} required /></div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn ui-neutral" onClick={() => setShowChangePasswordModal(false)}>Cancel</button>
            <button className="btn ui-primary" type="submit">Update password</button>
          </div>
        </form>
      </Modal>

      <Modal open={showLogoutModal} title="Confirm Logout" onClose={() => setShowLogoutModal(false)}>
        <p>Are you sure you want to log out?</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn ui-neutral" type="button" onClick={() => setShowLogoutModal(false)}>Cancel</button>
          <button className="btn ui-danger" type="button" onClick={handleLogoutConfirm}>Yes, logout</button>
        </div>
      </Modal>

      <Modal open={showDeleteAccountModal} title="Delete Account" onClose={() => setShowDeleteAccountModal(false)}>
        <p>Are you sure you want to permanently delete your account?</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn ui-neutral" type="button" onClick={() => setShowDeleteAccountModal(false)}>Cancel</button>
          <button className="btn ui-danger" type="button" onClick={() => void handleDeleteOwnAccount()}>Yes, delete account</button>
        </div>
      </Modal>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="col-12 col-md-4">
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <p className="text-secondary mb-1">{label}</p>
          <h2 className="h3 mb-0">{value}</h2>
        </div>
      </div>
    </div>
  );
}

function CustomerForm({
  submitLabel,
  onSubmit,
  initial,
  includePassword,
  departments,
  locations
}: {
  submitLabel: string;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  initial?: Partial<CustomerDTO>;
  includePassword: boolean;
  departments: DepartmentDTO[];
  locations: LocationDTO[];
}) {
  return (
    <form onSubmit={onSubmit}>
      <div className="mb-2"><label className="form-label">Name</label><input className="form-control" name="name" defaultValue={initial?.name ?? ''} required /></div>
      <div className="mb-2"><label className="form-label">Email</label><input className="form-control" name="email" type="email" defaultValue={initial?.email ?? ''} required /></div>
      {includePassword && <div className="mb-2"><label className="form-label">Password</label><input className="form-control" name="password" type="password" minLength={6} required /></div>}
      <div className="mb-2"><label className="form-label">Age</label><input className="form-control" name="age" type="number" min={1} max={120} defaultValue={initial?.age ?? 18} required /></div>
      <div className="mb-2">
        <label className="form-label">Gender</label>
        <select className="form-select" name="gender" defaultValue={initial?.gender ?? 'MALE'}>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
        </select>
      </div>
      <div className="mb-2">
        <label className="form-label">Department</label>
        <select className="form-select" name="departmentId" defaultValue={initial?.departmentId ?? ''}>
          <option value="">None</option>
          {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label">Location</label>
        <select className="form-select" name="locationId" defaultValue={initial?.locationId ?? ''}>
          <option value="">None</option>
          {locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}
        </select>
      </div>
      <div className="d-flex justify-content-end"><button className="btn ui-primary" type="submit">{submitLabel}</button></div>
    </form>
  );
}

function Modal({
  open,
  title,
  children,
  onClose
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        data-bs-backdrop="true"
        onClick={(event) => {
          // Click on the backdrop area closes the modal.
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose} />
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" onClick={onClose} />
    </>
  );
}
