import React, { useState } from 'react';
import { useUserSettings } from '../../hooks/useUserSettings';
import { UpdateUserData } from '../../types';
import './custom-card.css';

interface UserSettingsFormProps {
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

export const UserSettingsForm: React.FC<UserSettingsFormProps> = ({
  onSuccess,
  onError,
}) => {
  const { user, loading, error, updateSettings } = useUserSettings();
  const [formData, setFormData] = useState<UpdateUserData>({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    emergencyContact: '',
  });
  const [isEditing, setIsEditing] = useState(false);

  // Initialize form data when user data is loaded
  React.useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        emergencyContact: user.emergencyContact || '',
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await updateSettings(formData);
      setIsEditing(false);
      onSuccess?.('User settings updated successfully!');
    } catch (err: any) {
      onError?.(err.message || 'Failed to update user settings');
    }
  };

  const handleCancel = () => {
    // Reset form to original user data
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        emergencyContact: user.emergencyContact || '',
      });
    }
    setIsEditing(false);
  };

  if (loading && !user) {
    return (
      <div className="custom-card">
        <div className="card-content">
          <div className="loading-spinner">Loading...</div>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="custom-card">
        <div className="card-content">
          <div className="error-message">
            <h3>Error Loading User Settings</h3>
            <p>{error}</p>
            <button 
              className="btn btn-primary" 
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="custom-card">
        <div className="card-content">
          <div className="empty-state">
            <h3>No User Data Available</h3>
            <p>Please log in to view your user settings.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="custom-card">
      <div className="card-header">
        <h2>User Profile Settings</h2>
        <div className="header-actions">
          {!isEditing ? (
            <button
              className="btn btn-primary"
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </button>
          ) : (
            <div className="edit-actions">
              <button
                className="btn btn-outline"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                className="btn btn-success"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="card-content">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="firstName">First Name *</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name *</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                disabled={!isEditing}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="form-input"
                placeholder="Enter phone number"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="form-textarea"
                placeholder="Enter your address"
                rows={3}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="emergencyContact">Emergency Contact</label>
              <input
                type="text"
                id="emergencyContact"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="form-input"
                placeholder="Emergency contact person and number"
              />
            </div>
          </div>

          {isEditing && (
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </form>

        {/* Read-only information */}
        {!isEditing && (
          <div className="readonly-info">
            <div className="info-grid">
              <div className="info-item">
                <label>Email:</label>
                <span>{user.email}</span>
              </div>
              <div className="info-item">
                <label>Role:</label>
                <span className={`role-badge ${user.role}`}>
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </span>
              </div>
              <div className="info-item">
                <label>Member Since:</label>
                <span>{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="info-item">
                <label>Last Updated:</label>
                <span>{new Date(user.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserSettingsForm;
