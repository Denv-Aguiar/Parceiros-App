import React, { createContext, useContext, useState } from "react";

const AddonContext = createContext(null);

export function AddonProvider({ children }) {
  const [groups, setGroups] = useState([
    {
      id: "1",
      name: "Molhos",
      required: false,
      limit: null,
      items: [
        { id: "a", name: "Ketchup", price: 0 },
        { id: "b", name: "Maionese", price: 0 },
      ],
    },
  ]);

  function addGroup(group) {
    setGroups((prev) => [...prev, group]);
  }

  function updateGroup(groupId, newData) {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...newData } : g))
    );
  }

  function deleteGroup(groupId) {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  }

  return (
    <AddonContext.Provider
      value={{
        groups,
        setGroups,
        addGroup,
        updateGroup,
        deleteGroup,
      }}
    >
      {children}
    </AddonContext.Provider>
  );
}

export function useAddons() {
  return useContext(AddonContext);
}

export default AddonProvider;
