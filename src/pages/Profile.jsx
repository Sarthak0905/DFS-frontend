import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/axios';
import { HiOutlineUser, HiOutlineMail, HiOutlineOfficeBuilding, HiOutlineShieldCheck, HiOutlineClock, HiOutlineKey } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateProfile, refreshProfile } = useAuth();

  const [editData, setEditData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    organizationName: user?.organizationName || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [editLoading, setEditLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await updateProfile(editData);
      toast.success('Profile updated successfully');
      refreshProfile();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setEditLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setPwdLoading(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div>
      <div className="page-header">
        <h1>Profile</h1>
        <p>Manage your account and security settings</p>
      </div>

      {/* Profile Header */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-info">
            <h2>{user?.firstName} {user?.lastName}</h2>
            <p style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <HiOutlineMail /> {user?.email}
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)', flexWrap: 'wrap' }}>
              <span className="badge badge--type" style={{ textTransform: 'capitalize' }}>
                <HiOutlineShieldCheck /> {user?.role?.replace('_', ' ') || 'Investigator'}
              </span>
              {user?.isVerified && (
                <span className="badge badge--verified">Verified</span>
              )}
            </div>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-4)',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: 'var(--space-5)',
        }}>
          <div className="detail-field">
            <div className="detail-field__label"><HiOutlineOfficeBuilding style={{ verticalAlign: 'middle' }} /> Organization</div>
            <div className="detail-field__value">{user?.organizationName || 'Not specified'}</div>
          </div>
          <div className="detail-field">
            <div className="detail-field__label"><HiOutlineClock style={{ verticalAlign: 'middle' }} /> Last Login</div>
            <div className="detail-field__value">
              {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'N/A'}
            </div>
          </div>
          <div className="detail-field">
            <div className="detail-field__label"><HiOutlineUser style={{ verticalAlign: 'middle' }} /> Member Since</div>
            <div className="detail-field__value">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        {/* Edit Profile */}
        <div className="glass-card">
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
            <HiOutlineUser style={{ verticalAlign: 'middle', marginRight: 'var(--space-2)' }} />
            Edit Profile
          </h3>

          <form onSubmit={handleUpdateProfile} id="edit-profile-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="profile-firstName">First Name</label>
                <input
                  type="text"
                  id="profile-firstName"
                  name="firstName"
                  className="form-input"
                  value={editData.firstName}
                  onChange={handleEditChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="profile-lastName">Last Name</label>
                <input
                  type="text"
                  id="profile-lastName"
                  name="lastName"
                  className="form-input"
                  value={editData.lastName}
                  onChange={handleEditChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-org">Organization</label>
              <input
                type="text"
                id="profile-org"
                name="organizationName"
                className="form-input"
                value={editData.organizationName}
                onChange={handleEditChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={editLoading}
              style={{ width: '100%' }}
              id="save-profile-btn"
            >
              {editLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="glass-card">
          <h3 style={{ fontSize: 'var(--fs-md)', fontWeight: 600, marginBottom: 'var(--space-5)', color: 'var(--text-primary)' }}>
            <HiOutlineKey style={{ verticalAlign: 'middle', marginRight: 'var(--space-2)' }} />
            Change Password
          </h3>

          <form onSubmit={handleChangePassword} id="change-password-form">
            <div className="form-group">
              <label className="form-label" htmlFor="pwd-current">Current Password</label>
              <input
                type="password"
                id="pwd-current"
                name="currentPassword"
                className="form-input"
                placeholder="Enter current password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pwd-new">New Password</label>
              <input
                type="password"
                id="pwd-new"
                name="newPassword"
                className="form-input"
                placeholder="Minimum 8 characters"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={8}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pwd-confirm">Confirm New Password</label>
              <input
                type="password"
                id="pwd-confirm"
                name="confirmPassword"
                className="form-input"
                placeholder="Re-enter new password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
              {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
                <span className="form-error">Passwords do not match</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-danger"
              disabled={pwdLoading}
              style={{ width: '100%' }}
              id="change-password-btn"
            >
              {pwdLoading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
