import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSummary } from '../api/analytics';
import StatsCards from '../components/StatsCards';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, saveProfile } = useAuth();
  const [summary, setSummary] = useState(null);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    target_roles: user?.target_roles || '',
    preferred_locations: user?.preferred_locations || '',
    tech_stack: user?.tech_stack || ''
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getSummary().then(setSummary).catch(() => setSummary(null));
  }, []);

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await saveProfile(profile);
      setMessage('Profile saved.');
    } catch {
      setMessage('Could not save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Your job search, organized.</h1>
        </div>
        <div className="heading-actions">
          <Link className="button primary" to="/applications">Applications</Link>
          <Link className="button ghost" to="/jobs">Jobs</Link>
        </div>
      </section>

      <StatsCards summary={summary} />

      <section className="split-layout">
        <form className="form-panel" onSubmit={handleSave}>
          <h2>Profile</h2>
          <div className="form-grid">
            <label>Name<input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
            <label>Target Roles<input value={profile.target_roles} onChange={(e) => setProfile({ ...profile, target_roles: e.target.value })} /></label>
            <label>Locations<input value={profile.preferred_locations} onChange={(e) => setProfile({ ...profile, preferred_locations: e.target.value })} /></label>
            <label>Tech Stack<input value={profile.tech_stack} onChange={(e) => setProfile({ ...profile, tech_stack: e.target.value })} /></label>
          </div>
          {message && <p className="muted">{message}</p>}
          <button className="button primary" disabled={saving}><Save size={16} />{saving ? 'Saving...' : 'Save Profile'}</button>
        </form>

        <div className="form-panel compact-panel">
          <h2>{user.email}</h2>
          <p className="muted">{user.is_admin ? 'Admin account' : 'Fresher account'}</p>
          <p className="notes">{profile.target_roles || 'Add your target roles to keep your search focused.'}</p>
          <p className="skills">{profile.tech_stack || 'Add the tools and languages you want recruiters to notice.'}</p>
        </div>
      </section>
    </main>
  );
}
