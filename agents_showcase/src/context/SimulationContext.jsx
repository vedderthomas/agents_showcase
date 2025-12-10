import React, { createContext, useState, useContext, useCallback } from 'react';
import { mockCases, generateRandomCase } from '../data/mockCases';

const SimulationContext = createContext();

export const SimulationProvider = ({ children }) => {
    const [cases, setCases] = useState(mockCases);
    const [activeView, setActiveView] = useState('dashboard'); // dashboard, dossiers, analytics
    const [simulationSpeed, setSimulationSpeed] = useState(1); // 1x, 2x, etc.

    const addCase = useCallback((newCase) => {
        setCases(prev => [newCase, ...prev]);
    }, []);

    const triggerRandomCase = useCallback(() => {
        const newCase = generateRandomCase();
        addCase(newCase);
        return newCase;
    }, [addCase]);

    const updateCaseStatus = useCallback((id, status) => {
        setCases(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    }, []);

    return (
        <SimulationContext.Provider value={{
            cases,
            activeView,
            setActiveView,
            simulationSpeed,
            setSimulationSpeed,
            addCase,
            triggerRandomCase,
            updateCaseStatus
        }}>
            {children}
        </SimulationContext.Provider>
    );
};

export const useSimulation = () => useContext(SimulationContext);
