/**
 * utils/auctionActions
 * Atomic helpers to perform single, consistent updates to the auction state.
 *
 * These functions accept the AuctionContext setAuctionState wrapper and perform
 * a single functional update so concurrent events (local bids, incoming realtime
 * messages) don't cause stale-closure issues.
 *
 * Functions:
 *  - placeUserBid(setAuctionState, playerId, amount)
 *  - applyIncomingBid(setAuctionState, playerId, amount, bidder)
 *  - startAuction(setAuctionState, player)
 *
 * @module utils/auctionActions
 */
// Atomic auction state helper actions
//
// Usage:
//   import auctionActions from ['utils/auctionActions.js'](utils/auctionActions.js:1);
//   auctionActions.placeUserBid(setAuctionState, playerId, amount);

export function placeUserBid(setAuctionState, playerId, amount) {
  try {
    setAuctionState((prev) => {
      const players = prev.players.map((p) =>
        p.id === playerId ? { ...p, currentPrice: amount } : p,
      );

      const currentPlayer =
        prev.currentPlayer && prev.currentPlayer.id === playerId
          ? { ...prev.currentPlayer, currentPrice: amount }
          : prev.currentPlayer;

      const playerName =
        (currentPlayer && currentPlayer.name) ||
        (players.find((p) => p.id === playerId) || {}).name ||
        '';

      const bid = {
        id: Date.now(),
        player: playerName,
        amount,
        bidder: 'You',
        timestamp: new Date().toLocaleTimeString(),
      };

      const bidHistory = [bid, ...prev.bidHistory].slice(0, 10);

      return {
        ...prev,
        players,
        currentPlayer,
        highestBidder: 'You',
        bidHistory,
      };
    });
    return true;
  } catch (e) {
    console.warn('auctionActions.placeUserBid failed', e);
    return false;
  }
}

export function applyIncomingBid(setAuctionState, playerId, amount, bidder = 'Other') {
  try {
    setAuctionState((prev) => {
      const players = prev.players.map((p) =>
        p.id === playerId ? { ...p, currentPrice: amount } : p,
      );

      const currentPlayer =
        prev.currentPlayer && prev.currentPlayer.id === playerId
          ? { ...prev.currentPlayer, currentPrice: amount }
          : prev.currentPlayer;

      const playerName =
        (currentPlayer && currentPlayer.name) ||
        (players.find((p) => p.id === playerId) || {}).name ||
        '';

      const bid = {
        id: Date.now(),
        player: playerName,
        amount,
        bidder,
        timestamp: new Date().toLocaleTimeString(),
      };

      const bidHistory = [bid, ...prev.bidHistory].slice(0, 10);

      return {
        ...prev,
        players,
        currentPlayer,
        highestBidder: bidder,
        bidHistory,
      };
    });
    return true;
  } catch (e) {
    console.warn('auctionActions.applyIncomingBid failed', e);
    return false;
  }
}

export function startAuction(setAuctionState, player) {
  try {
    setAuctionState((prev) => {
      const players = prev.players.map((p) =>
        p.id === player.id ? { ...p, status: 'Auctioning', currentPrice: player.basePrice } : p,
      );

      const currentPlayer = { ...player, currentPrice: player.basePrice };

      return {
        ...prev,
        players,
        currentPlayer,
        isActive: true,
        timeRemaining: 30,
        bidHistory: [],
        highestBidder: null,
      };
    });
    return true;
  } catch (e) {
    console.warn('auctionActions.startAuction failed', e);
    return false;
  }
}

export default { placeUserBid, applyIncomingBid, startAuction };
