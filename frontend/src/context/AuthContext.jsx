import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { bookingService } from '../services/bookingService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('autoverse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('autoverse_token'));
  const [loading, setLoading] = useState(false);
  const [favouriteIds, setFavouriteIds] = useState(() => {
    try {
      const saved = localStorage.getItem('autoverse_favs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const syncServerFavourites = useCallback(async () => {
    try {
      const favs = await bookingService.getFavourites();
      const ids = Array.isArray(favs) ? favs.map((f) => f.carId || f.car?.id).filter(Boolean) : [];
      setFavouriteIds(ids);
      localStorage.setItem('autoverse_favs', JSON.stringify(ids));
    } catch {
      // Keep local fallback when API is unreachable
    }
  }, []);

  const persistAuth = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextUser && nextToken) {
      localStorage.setItem('autoverse_user', JSON.stringify(nextUser));
      localStorage.setItem('autoverse_token', nextToken);
    } else {
      localStorage.removeItem('autoverse_user');
      localStorage.removeItem('autoverse_token');
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    Promise.all([authService.getMe(), bookingService.getFavourites().catch(() => null)])
      .then(([profile, favs]) => {
        setUser(profile);
        localStorage.setItem('autoverse_user', JSON.stringify(profile));
        if (Array.isArray(favs)) {
          const ids = favs.map((f) => f.carId || f.car?.id).filter(Boolean);
          setFavouriteIds(ids);
          localStorage.setItem('autoverse_favs', JSON.stringify(ids));
        }
      })
      .catch((err) => {
        // Sign out if the server rejects the session; keep it if we're only offline.
        if (err.response?.status === 401) persistAuth(null, null);
      })
      .finally(() => setLoading(false));
  }, [token, persistAuth]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    persistAuth(res.user, res.token);
    await syncServerFavourites();
    return res;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    persistAuth(res.user, res.token);
    setFavouriteIds([]);
    localStorage.setItem('autoverse_favs', JSON.stringify([]));
    return res;
  };

  const logout = () => {
    persistAuth(null, null);
    setFavouriteIds([]);
    localStorage.removeItem('autoverse_favs');
  };

  const refreshUser = async () => {
    if (!token) return null;
    const profile = await authService.getMe();
    setUser(profile);
    localStorage.setItem('autoverse_user', JSON.stringify(profile));
    return profile;
  };

  const toggleFavourite = async (carId) => {
    setFavouriteIds((prev) => {
      const next = prev.includes(carId) ? prev.filter((id) => id !== carId) : [...prev, carId];
      localStorage.setItem('autoverse_favs', JSON.stringify(next));
      return next;
    });
    if (token) {
      try {
        await bookingService.toggleFavourite(carId);
      } catch {
        // local state already updated
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        favouriteIds,
        login,
        register,
        logout,
        refreshUser,
        toggleFavourite
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
