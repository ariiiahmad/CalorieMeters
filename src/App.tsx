import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { AddFood } from './components/AddFood';
import { History } from './components/History';
import { ProfileForm } from './components/ProfileForm';
import { loadProfile, saveProfile } from './lib/db';
import type { Profile } from './types';

type Tab = 'today' | 'add' | 'history' | 'profile';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Hari Ini', icon: '🏠' },
  { id: 'add', label: 'Tambah', icon: '📷' },
  { id: 'history', label: 'Riwayat', icon: '📊' },
  { id: 'profile', label: 'Profil', icon: '👤' },
];

export function App() {
  const [tab, setTab] = useState<Tab>('today');
  const [profile, setProfile] = useState<Profile>(loadProfile);
  const [version, setVersion] = useState(0); // naik setiap data berubah, memicu muat ulang

  const updateProfile = (p: Profile) => {
    saveProfile(p);
    setProfile(p);
  };

  return (
    <div className="app">
      <main>
        {tab === 'today' && <Dashboard profile={profile} version={version} onChanged={() => setVersion((v) => v + 1)} />}
        {tab === 'add' && (
          <AddFood
            onSaved={() => {
              setVersion((v) => v + 1);
              setTab('today');
            }}
          />
        )}
        {tab === 'history' && <History profile={profile} version={version} />}
        {tab === 'profile' && <ProfileForm profile={profile} onSave={updateProfile} />}
      </main>
      <nav>
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
