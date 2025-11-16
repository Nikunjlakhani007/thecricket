# Cricket Player Auction Live App

A high-tech, real-time cricket player auction application built with React Native and Expo. Experience the excitement of live cricket auctions with professional-grade interface design and smooth animations.

... (original README content retained above) ...

## Running the local realtime mock server (development)

A simple WebSocket mock server is included at [`scripts/realtime-server.js`](scripts/realtime-server.js:1) to simulate bid and new-player events.

1. Start the mock server:

   - Node.js is required.
   - Run from project root:
     node scripts/realtime-server.js

2. Connect the app to the mock server:

   - By default the app uses a development host URL inside [`screens/AuctionScreen.js`](screens/AuctionScreen.js:1):
     const url = 'ws://192.168.1.2:4000';
   - Replace `192.168.1.2` with your machine's local IP address (find via `ipconfig` / `ifconfig`) so the device/emulator can reach your workstation.
   - Alternatively, set your own URL by editing the call to `Realtime.connectRealtime(...)` in [`screens/AuctionScreen.js`](screens/AuctionScreen.js:1) or by wiring a config.

3. Notes:
   - The mock server broadcasts a `bid` message every 3s and `new-player` messages every 30s.
   - You can run the app in simulator/emulator and enable "Realtime" toggle in Profile to connect.
   - If your device and dev machine are on different networks, consider using ngrok or a remote test server.
