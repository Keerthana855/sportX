import { useEffect, useState } from 'react';
import AdminSidebar from '../../components/admin/Sidebar';
import Loader from '../../components/common/Loader';
import { toast } from 'react-toastify';
import { FiEdit2, FiTrash2, FiX, FiShield } from 'react-icons/fi';
import api from '../../api/axiosInstance';
import { useSelector } from 'react-redux';

export default function UserManagement() {
  const { user: currentUser } = useSelector((s) => s.auth);
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [page,     setPage]     = useState(1);
  const [pages,    setPages]    = useState(1);
  const [total,    setTotal]    = useState(0);
  const [keyword,  setKeyword]  = useState('');
  const [editing,  setEditing]  = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: 'customer', isActive: true });
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = () => {
    setLoading(true);
    api.get(`/admin/users?page=${page}&keyword=${keyword}&limit=15`)
      .then(({ data }) => {
        setUsers(data.users);
        setPages(data.pages);
        setTotal(data.total);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadUsers(); }, [page, keyword]);

  const openEdit = (user) => {
    setEditing(user);
    setEditForm({ name: user.name, email: user.email, role: user.role, isActive: user.isActive !== false });
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.put(`/admin/users/${editing._id}`, editForm);
      toast.success('User updated!');
      setEditing(null);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id, name) => {
    if (id === currentUser._id) { toast.error('Cannot delete your own account'); return; }
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User deleted');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handlePromote = async (user) => {
    if (!window.confirm(`Promote "${user.name}" to Admin?`)) return;
    try {
      await api.put(`/admin/users/${user._id}`, { role: 'admin' });
      toast.success(`${user.name} is now an admin!`);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Promote failed');
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div className="section-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>User Management</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{total} users total</p>
          </div>
        </div>

        {/* Search */}
        <input
          className="form-input"
          style={{ maxWidth: '350px', marginBottom: '1.5rem' }}
          placeholder="Search by name..."
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
        />

        {loading ? <Loader /> : (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: u.role === 'admin' ? 'linear-gradient(135deg,#facc15,#f59e0b)' : 'linear-gradient(135deg,var(--primary),var(--secondary))',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700, fontSize: '0.9rem', color: '#fff'
                          }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600 }}>{u.name}</span>
                          {u._id === currentUser._id && (
                            <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>You</span>
                          )}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                          {u.role === 'admin' ? '🔐 Admin' : '👤 Customer'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive !== false ? 'badge-success' : 'badge-error'}`}>
                          {u.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {new Date(u.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)} title="Edit">
                            <FiEdit2 size={13} />
                          </button>
                          {u.role === 'customer' && (
                            <button className="btn btn-secondary btn-sm" onClick={() => handlePromote(u)} title="Promote to Admin" style={{ color: '#facc15' }}>
                              <FiShield size={13} />
                            </button>
                          )}
                          {u._id !== currentUser._id && (
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id, u.name)} title="Delete">
                              <FiTrash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
          </div>
        )}

        {/* Edit Modal */}
        {editing && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div className="card" style={{ width: '100%', maxWidth: 440, padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontWeight: 700 }}>Edit User</h2>
                <button className="btn btn-icon" onClick={() => setEditing(null)}><FiX size={18} /></button>
              </div>
              <form onSubmit={handleUpdateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-input" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} style={{ accentColor: 'var(--primary)', width: 16, height: 16 }} />
                    <span style={{ fontWeight: 600 }}>Account Active</span>
                  </label>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
