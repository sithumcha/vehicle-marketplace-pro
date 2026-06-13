import React, { createContext, useState, useContext, useEffect } from 'react';

const ComparisonContext = createContext(null);

export const ComparisonProvider = ({ children }) => {
  const [comparisonList, setComparisonList] = useState([]);

  // Load from session/local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem('comparisonList');
    if (stored) {
      try {
        setComparisonList(JSON.parse(stored));
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  // Update storage whenever list changes
  const saveList = (newList) => {
    setComparisonList(newList);
    localStorage.setItem('comparisonList', JSON.stringify(newList));
  };

  const addToComparison = (vehicle) => {
    // Check if already in list
    if (comparisonList.some(item => item._id === vehicle._id)) {
      return { success: false, message: 'Vehicle already added to comparison' };
    }

    // Limit comparison to 3 vehicles side by side
    if (comparisonList.length >= 3) {
      return { success: false, message: 'You can compare a maximum of 3 vehicles at once' };
    }

    const updated = [...comparisonList, vehicle];
    saveList(updated);
    return { success: true, message: 'Vehicle added to comparison' };
  };

  const removeFromComparison = (vehicleId) => {
    const updated = comparisonList.filter(item => item._id !== vehicleId);
    saveList(updated);
  };

  const isInComparison = (vehicleId) => {
    return comparisonList.some(item => item._id === vehicleId);
  };

  const clearComparison = () => {
    saveList([]);
  };

  return (
    <ComparisonContext.Provider value={{
      comparisonList,
      addToComparison,
      removeFromComparison,
      isInComparison,
      clearComparison
    }}>
      {children}
    </ComparisonContext.Provider>
  );
};

export const useComparison = () => useContext(ComparisonContext);
export default ComparisonContext;
