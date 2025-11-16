import { createContext } from 'react';

// Centralized AuctionContext to avoid require cycles between App.js and screens
// Exposes auctionState, setAuctionState, userSettings, setUserSettings
export const AuctionContext = createContext(null);
