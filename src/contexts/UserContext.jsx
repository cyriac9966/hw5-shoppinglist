import React, { createContext, useContext, useMemo, useState } from "react";


const KNOWN_USERS = [
  { id: "u1", name: "Arya Stark", initials: "AS" },
  { id: "u2", name: "Daenerys Targaryen", initials: "DT" },
  { id: "u3", name: "Tyrion Lannister", initials: "TL" },
  { id: "u4", name: "Jon Snow", initials: "JS" },
  { id: "u5", name: "Sansa Stark", initials: "SS" },
];

const STORAGE_KEY = "shoppinglist.currentUserId";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [currentUserId, setCurrentUserId] = useState(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved || "u1";
  });

  const setUser = (nextId) => {
    setCurrentUserId(nextId);
    window.localStorage.setItem(STORAGE_KEY, nextId);
  };

  const currentUser = useMemo(
    () => KNOWN_USERS.find((u) => u.id === currentUserId) || null,
    [currentUserId]
  );

  const getUserById = (id) => KNOWN_USERS.find((u) => u.id === id) || null;
  const getUserNameById = (id) => getUserById(id)?.name || "Unknown";


  const value = {
    knownUsers: KNOWN_USERS,
    currentUserId,
    setCurrentUserId: setUser,
    currentUser,
    getUserById,
    getUserNameById,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within <UserProvider>.");
  return ctx;
}
