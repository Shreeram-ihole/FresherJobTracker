import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    target_roles: '',
    preferred_locations: '',
    tech_stack: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card wide-auth" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <div className="form-grid">
          <label>Name<input required value={form.name} onChange={(e) => update('name', e.target.value)} /></label>
          <label>Email<input type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} /></label>
          <label>Password<input type="password" minLength="8" required value={form.password} onChange={(e) => update('password', e.target.value)} /></label>
          <label>Target Roles<input value={form.target_roles} onChange={(e) => update('target_roles', e.target.value)} /></label>
          <label>Locations<input value={form.preferred_locations} onChange={(e) => update('preferred_locations', e.target.value)} /></label>
          <label>Tech Stack<input value={form.tech_stack} onChange={(e) => update('tech_stack', e.target.value)} /></label>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="button primary" disabled={loading}><UserPlus size={17} />{loading ? 'Creating...' : 'Signup'}</button>
        <p className="muted">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
