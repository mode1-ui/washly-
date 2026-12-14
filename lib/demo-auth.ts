export function isDemoMode(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
  return !url || url.includes('your-project-id');
}

export interface DemoUser {
  id: string;
  nama: string;
  email: string;
  role: 'siswa' | 'laundry' | 'admin';
  kelas_asrama?: string;
  no_hp?: string;
}

const DEMO_USER_KEY = 'washly_demo_user';
const DEMO_ACCOUNTS_KEY = 'washly_demo_accounts';

export function demoRegister(user: Omit<DemoUser, 'id'>): DemoUser {
  const newUser: DemoUser = { ...user, id: `demo-${Date.now()}` };
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(newUser));
    const accounts = JSON.parse(
      localStorage.getItem(DEMO_ACCOUNTS_KEY) ?? '{}'
    ) as Record<string, DemoUser>;
    accounts[newUser.email.toLowerCase()] = newUser;
    localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
    document.cookie = `washly_demo_role=${newUser.role}; path=/`;
  }
  return newUser;
}

export function demoLogin(
  email: string,
  preferredRole?: 'siswa' | 'laundry' | 'admin'
): DemoUser {
  if (typeof window !== 'undefined') {
    const accounts = JSON.parse(
      localStorage.getItem(DEMO_ACCOUNTS_KEY) ?? '{}'
    ) as Record<string, DemoUser>;
    const saved = accounts[email.trim().toLowerCase()];
    if (saved) {
      const role = preferredRole ?? saved.role;
      const updated = { ...saved, role };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated));
      document.cookie = `washly_demo_role=${role}; path=/`;
      return updated;
    }

    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoUser;
      if (parsed.email.toLowerCase() === email.trim().toLowerCase()) {
        const role = preferredRole ?? parsed.role;
        const updated = { ...parsed, role };
        localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated));
        document.cookie = `washly_demo_role=${role}; path=/`;
        return updated;
      }
    }
  }
  const fallback: DemoUser = {
    id: 'demo-user-1',
    nama: email.split('@')[0] || (preferredRole === 'laundry' ? 'Pihak Laundry' : 'Siswa Demo'),
    email,
    role: preferredRole ?? 'siswa',
  };
  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(fallback));
    document.cookie = `washly_demo_role=${fallback.role}; path=/`;
  }
  return fallback;
}

export function demoLogout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(DEMO_USER_KEY);
    document.cookie = 'washly_demo_role=; path=/; max-age=0';
  }
}
