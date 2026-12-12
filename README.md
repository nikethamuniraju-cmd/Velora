# Velora — Discover. Bid. Buy.

Online Shopping & Auction Platform (React + Vite front-end prototype).

## Run on macOS with VS Code
1. Install Node.js LTS from https://nodejs.org
2. Open this folder in VS Code (File → Open Folder…)
3. Terminal → New Terminal
4. `npm install`
5. `npm run dev`
6. Open http://localhost:5173

## What is included
- Login (email + password) with Buyer / Seller selection, and an Account Mode switch in the top-right corner
- Registration with phone validation: exactly 10 digits, otherwise an error pop-up shows the digit count
- Buyer: shop with search/filters, Buy now, place bids, My Orders with delivery tracking, My Bids (Leading / Outbid), Profile
- Seller: dashboard tiles, Stock page, Orders with tracking, Add Product with photo upload, and Sales Analytics with demo line, category and order-status charts
- Realistic product photography for demo catalogue items; click a product card to open its details
- Buying an item reduces stock and creates an order that the seller sees

## Prototype limitations
Front-end demo only: no real backend, authentication, payments, real-time bidding or courier integration.
Data is stored in the browser's localStorage. To reset the demo, clear site data for localhost:5173.
