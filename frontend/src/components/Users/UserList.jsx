import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usersAPI } from '../../services/api';

const UserList = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    try {
      let response;
      if (user?.role === 'doctor') {
        response = await usersAPI.getPatients();
      } else {
        response = await usersAPI.getDoctors();
      }
      setUsers(response.data);
    } catch (error) {
      setError('Error fetching users');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const title = user?.role === 'doctor' ? 'Registered Patients' : 'Available Doctors';
  const emptyMessage = user?.role === 'doctor' 
    ? 'No patients registered yet.' 
    : 'No doctors available at the moment.';

  return (
    <div>
      <div className="card">
        <h2>
          {user?.role === 'doctor' ? '👥 ' : '👨‍⚕️ '}
          {title} ({users.length})
        </h2>
      </div>

      {users.length === 0 ? (
        <div className="card text-center">
          <h3>{emptyMessage}</h3>
          <p>Please check back later.</p>
        </div>
      ) : (
        <div>
          {users.map((userData) => (
            <div key={userData._id} className="user-card">
              <div className="user-header">
                <h3>
                  {userData.role === 'doctor' ? '👨‍⚕️ Dr. ' : '👤 '}
                  {userData.name}
                </h3>
                <span className={`user-role role-${userData.role}`}>
                  {userData.role}
                </span>
              </div>

              <div className="user-details">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                  <div>
                    <p><strong>📧 Email:</strong> {userData.email}</p>
                    <p><strong>📞 Phone:</strong> {userData.phone}</p>
                    <p><strong>⚧ Gender:</strong> {userData.gender}</p>
                  </div>
                  
                  <div>
                    {userData.role === 'doctor' && (
                      <p><strong>🏥 Specialization:</strong> {userData.specialization}</p>
                    )}
                    
                    {userData.role === 'patient' && userData.age && (
                      <p><strong>👶 Age:</strong> {userData.age} years</p>
                    )}
                    
                    <p style={{color: '#666', fontSize: '0.9em'}}>
                      <strong>📅 Joined:</strong> {new Date(userData.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Action buttons for patients viewing doctors */}
                {user?.role === 'patient' && userData.role === 'doctor' && (
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <a 
                      href="/book-appointment" 
                      className="btn btn-primary"
                      style={{ textDecoration: 'none' }}
                    >
                      📅 Book Appointment with Dr. {userData.name}
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary card */}
      <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
        <h3>📊 Summary</h3>
        <p>
          Total {user?.role === 'doctor' ? 'Patients' : 'Doctors'}: <strong>{users.length}</strong>
        </p>
        {user?.role === 'patient' && users.length > 0 && (
          <p>
            Available Specializations: <strong>
              {Array.from(new Set(users.map(doc => doc.specialization))).join(', ')}
            </strong>
          </p>
        )}
      </div>
    </div>
  );
};

export default UserList;