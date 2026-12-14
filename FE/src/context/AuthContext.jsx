import React, { createContext, useContext, useState, useCallback } from 'react';
import { dataService } from '../services/dataService';

const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    xp: raw.xp !== undefined ? raw.xp : 100,
    completedStories: Array.isArray(raw.completedStories) ? raw.completedStories : [],
    usedFreeRetreatStories: Array.isArray(raw.usedFreeRetreatStories) ? raw.usedFreeRetreatStories : []
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? normalizeUser(JSON.parse(saved)) : null;
    } catch {
      return null;
    }
  });

  const persistUser = useCallback((u) => {
    const normalized = normalizeUser(u);
    if (normalized) {
      localStorage.setItem('user', JSON.stringify(normalized));
    } else {
      localStorage.removeItem('user');
    }
    setUser(normalized);
    return normalized;
  }, []);

  const login = useCallback(
    async (email, password) => {
      const res = await dataService.login(email, password);
      if (res.success && res.user) {
        return { success: true, user: persistUser(res.user) };
      }
      return res;
    },
    [persistUser]
  );

  const quickLogin = useCallback(
    async (preset) => {
      if (preset === 'admin') {
        const res = await dataService.login('admin@gmail.com', 'admin123');
        if (res && res.success && res.user) {
          return { success: true, user: persistUser(res.user) };
        }
        return {
          success: true,
          user: persistUser({
            id: 'usr_admin_1',
            name: 'System Admin',
            email: 'admin@gmail.com',
            role: 'Admin',
            xp: 999,
            completedStories: ['story_lost_kingdom', 'story_neon_nexus'],
            usedFreeRetreatStories: []
          })
        };
      }

      const res = await dataService.login('testreader@example.com', 'password123');
      if (res && res.success && res.user) {
        return { success: true, user: persistUser(res.user) };
      }
      return {
        success: true,
        user: persistUser({
          id: 'usr_reader_demo',
          name: 'Alex Vance',
          email: 'demo@explorer.ai',
          role: 'Reader',
          xp: 150,
          completedStories: ['story_lost_kingdom'],
          usedFreeRetreatStories: []
        })
      };
    },
    [persistUser]
  );

  const register = useCallback(
    async (name, email, password) => {
      const res = await dataService.register(name, email, password, 'Reader');
      if (res.success && res.user) {
        return { success: true, user: persistUser(res.user) };
      }
      return res;
    },
    [persistUser]
  );

  const updateUser = useCallback(
    (updater) => {
      setUser((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const normalized = normalizeUser(next);
        if (normalized) {
          localStorage.setItem('user', JSON.stringify(normalized));
          dataService.syncProgress(
            normalized.id,
            normalized.xp,
            normalized.completedStories,
            normalized.usedFreeRetreatStories
          );
        }
        return normalized;
      });
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, quickLogin, register, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
