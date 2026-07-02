import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  user: {
    email: string;
    role: 'Attendee' | 'Organizer' | 'Admin';
    name: string;
    avatar: string;
  } | null;
  signOut: () => Promise<void>;
  signIn: (email: string, role?: 'Attendee' | 'Organizer' | 'Admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContextType['user']>(null);

  const signIn = async (email: string, role: 'Attendee' | 'Organizer' | 'Admin' = 'Attendee') => {
    let name = 'Alex Johnson';
    let avatar = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80';
    if (role === 'Organizer') {
      name = 'Sofia Rivera';
      avatar = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60';
    } else if (role === 'Admin') {
      name = 'Admin Director';
      avatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=60';
    }
    setUser({ email, role, name, avatar });
  };

  const signOut = async () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, signOut, signIn }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

