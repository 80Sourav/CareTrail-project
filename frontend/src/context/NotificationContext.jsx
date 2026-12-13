import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
const NotificationContext = createContext();
export function NotificationProvider({ children }) {
  const [notice, setNotice] = useState(null);
  const addNotification = useCallback((message, type = 'info') => setNotice({ message, type }), []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      {notice && (
        <div className="notice" role={notice.type === 'error' ? 'alert' : 'status'}>
          {notice.message}
          <button type="button" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}
    </NotificationContext.Provider>
  );
}
export const useNotification = () => useContext(NotificationContext);
