import auctionActions from '../utils/auctionActions';

describe('auctionActions', () => {
  let state;

  const makeSetter = () => {
    return (updater) => {
      if (typeof updater === 'function') {
        state = updater(state);
      } else {
        state = updater;
      }
    };
  };

  beforeEach(() => {
    state = {
      currentPlayer: null,
      timeRemaining: 30,
      highestBidder: null,
      bidHistory: [],
      isActive: false,
      players: [
        { id: '1', name: 'Player 1', basePrice: 50, currentPrice: 0, status: 'Available' },
        { id: '2', name: 'Player 2', basePrice: 80, currentPrice: 0, status: 'Available' },
      ],
      teams: [],
    };
  });

  test('placeUserBid updates player currentPrice, currentPlayer and bidHistory', () => {
    const set = makeSetter();
    const ok = auctionActions.placeUserBid(set, '1', 120);
    expect(ok).toBe(true);
    expect(state.players.find((p) => p.id === '1').currentPrice).toBe(120);
    // since currentPlayer was null, it should remain null
    expect(state.currentPlayer).toBeNull();
    expect(state.highestBidder).toBe('You');
    expect(state.bidHistory.length).toBe(1);
    expect(state.bidHistory[0].amount).toBe(120);
  });

  test('applyIncomingBid updates correctly and sets highestBidder', () => {
    // set a currentPlayer to simulate active auction
    state.currentPlayer = {
      id: '2',
      name: 'Player 2',
      basePrice: 80,
      currentPrice: 80,
      status: 'Auctioning',
    };
    const set = makeSetter();
    const ok = auctionActions.applyIncomingBid(set, '2', 150, 'OtherBidder');
    expect(ok).toBe(true);
    expect(state.players.find((p) => p.id === '2').currentPrice).toBe(150);
    expect(state.currentPlayer.currentPrice).toBe(150);
    expect(state.highestBidder).toBe('OtherBidder');
    expect(state.bidHistory[0].bidder).toBe('OtherBidder');
  });

  test('startAuction marks player Auctioning and sets currentPlayer', () => {
    const player = { id: '1', name: 'Player 1', basePrice: 50 };
    const set = makeSetter();
    const ok = auctionActions.startAuction(set, player);
    expect(ok).toBe(true);
    expect(state.isActive).toBe(true);
    expect(state.currentPlayer.id).toBe('1');
    expect(state.currentPlayer.currentPrice).toBe(50);
    expect(state.players.find((p) => p.id === '1').status).toBe('Auctioning');
    expect(state.bidHistory.length).toBe(0);
  });
});
