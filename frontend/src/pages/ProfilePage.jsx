import { useEffect, useState } from 'react';
import { User, MapPin, Lock, Trash2, Plus } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMPTY_ADDR = {
  fullName: '',
  phone: '',
  pincode: '',
  locality: '',
  streetAddress: '',
  city: '',
  state: '',
  landmark: '',
  addressType: 'HOME',
  defaultAddress: false,
};

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || '', phone: user?.phone || '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [addresses, setAddresses] = useState([]);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);
  const [showAddrForm, setShowAddrForm] = useState(false);

  useEffect(() => {
    api.get('/addresses').then((res) => setAddresses(res.data)).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/me', profileForm);
      updateUser(data);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    try {
      await api.put('/users/me/password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password changed successfully!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', addrForm);
      setAddresses((prev) => [data, ...prev]);
      setAddrForm(EMPTY_ADDR);
      setShowAddrForm(false);
      showToast('Address added!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const deleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address deleted', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
          <User size={14} style={{ marginRight: 5 }} /> Profile Info
        </button>
        <button type="button" className={`tab-btn ${tab === 'addresses' ? 'active' : ''}`} onClick={() => setTab('addresses')}>
          <MapPin size={14} style={{ marginRight: 5 }} /> Saved Addresses ({addresses.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>
          <Lock size={14} style={{ marginRight: 5 }} /> Password & Security
        </button>
      </div>

      {tab === 'profile' && (
        <section className="section-card" style={{ padding: 24, maxWidth: 580 }}>
          <h2 className="section-title" style={{ marginBottom: 16 }}>Personal Information</h2>
          <form onSubmit={saveProfile}>
            <div className="form-field">
              <label className="form-label">Full Name</label>
              <input className="form-input" required value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} />
            </div>
            <div className="form-field">
              <label className="form-label">Email Address (Verified)</label>
              <input className="form-input" disabled value={user?.email || ''} style={{ background: '#f3f4f6' }} />
            </div>
            <div className="form-field">
              <label className="form-label">Mobile Number</label>
              <input className="form-input" maxLength={10} value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value.replace(/\D/g, '') })} />
            </div>
            <div className="form-field">
              <label className="form-label">Account Role</label>
              <input className="form-input" disabled value={user?.role || 'USER'} style={{ background: '#f3f4f6' }} />
            </div>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        </section>
      )}

      {tab === 'addresses' && (
        <section className="section-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 className="section-title">Manage Addresses</h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAddrForm((v) => !v)}>
              <Plus size={14} /> Add New Address
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={addAddress} style={{ background: '#f8fafc', padding: 16, borderRadius: 6, marginBottom: 16, border: '1px solid #e5e7eb' }}>
              <div className="grid-2">
                <div className="form-field"><label className="form-label">Full Name</label><input className="form-input" required value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} /></div>
                <div className="form-field"><label className="form-label">Phone</label><input className="form-input" required maxLength={10} value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value.replace(/\D/g, '') })} /></div>
                <div className="form-field"><label className="form-label">Pincode</label><input className="form-input" required maxLength={6} value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, '') })} /></div>
                <div className="form-field"><label className="form-label">Locality</label><input className="form-input" required value={addrForm.locality} onChange={(e) => setAddrForm({ ...addrForm, locality: e.target.value })} /></div>
              </div>
              <div className="form-field"><label className="form-label">Street Address</label><input className="form-input" required value={addrForm.streetAddress} onChange={(e) => setAddrForm({ ...addrForm, streetAddress: e.target.value })} /></div>
              <div className="grid-2">
                <div className="form-field"><label className="form-label">City</label><input className="form-input" required value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} /></div>
                <div className="form-field"><label className="form-label">State</label><input className="form-input" required value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} /></div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Save Address</button>
            </form>
          )}

          {addresses.map((a) => (
            <div key={a.id} className="address-option" style={{ justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13.5 }}>
                <strong>{a.fullName}</strong>{' '}
                <span style={{ background: '#eceff3', fontSize: 10.5, fontWeight: 700, padding: '1px 6px', borderRadius: 3 }}>{a.addressType}</span>{' '}
                <strong>{a.phone}</strong>
                <div style={{ color: '#4b5563', marginTop: 4 }}>
                  {a.streetAddress}, {a.locality}, {a.city}, {a.state} - <strong>{a.pincode}</strong>
                </div>
              </div>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteAddress(a.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </section>
      )}

      {tab === 'security' && (
        <section className="section-card" style={{ padding: 24, maxWidth: 540 }}>
          <h2 className="section-title" style={{ marginBottom: 16 }}>Change Password</h2>
          <form onSubmit={changePassword}>
            <div className="form-field">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" required value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} />
            </div>
            <div className="form-field">
              <label className="form-label">New Password (8+ chars, upper, lower, number & special)</label>
              <input type="password" className="form-input" required value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} />
            </div>
            <div className="form-field">
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="form-input" required value={pwdForm.confirmPassword} onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        </section>
      )}
    </div>
  );
}
