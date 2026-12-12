export const STATUSES = ['Order Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered']
export const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Collectibles', 'Sports']

// seller: 'me' = the logged-in seller's own products
export const seedProducts = [
  { id: 1, name: 'Wireless Headphones', category: 'Electronics', type: 'fixed', price: 4999, stock: 25, emoji: '🎧', tone: 'g1', seller: 'me' },
  { id: 2, name: 'Leather Handbag', category: 'Fashion', type: 'fixed', price: 3499, stock: 12, emoji: '👜', tone: 'g2', seller: 'me' },
  { id: 3, name: 'Smart Watch Series 5', category: 'Electronics', type: 'fixed', price: 7999, stock: 0, emoji: '⌚', tone: 'g3', seller: 'me' },
  { id: 4, name: 'Vintage Film Camera', category: 'Collectibles', type: 'auction', price: 12500, currentBid: 12500, bidCount: 7, endsIn: '2 days left', stock: 1, emoji: '📷', tone: 'g4', seller: 'me' },
  { id: 5, name: 'Antique Wall Clock', category: 'Collectibles', type: 'auction', price: 6200, currentBid: 6200, bidCount: 4, endsIn: '5 hours left', stock: 1, emoji: '🕰️', tone: 'g5', seller: 'me' },
  { id: 6, name: 'Running Shoes', category: 'Sports', type: 'fixed', price: 2999, stock: 40, emoji: '👟', tone: 'g6', seller: 'me' },
  { id: 7, name: 'Aviator Sunglasses', category: 'Fashion', type: 'fixed', price: 1899, stock: 18, emoji: '🕶️', tone: 'g2', seller: 'other' },
  { id: 8, name: 'Gold Plated Necklace', category: 'Fashion', type: 'auction', price: 45000, currentBid: 45000, bidCount: 11, endsIn: '1 day left', stock: 1, emoji: '📿', tone: 'g4', seller: 'other' },
  { id: 9, name: 'Laptop Backpack', category: 'Fashion', type: 'fixed', price: 2199, stock: 30, emoji: '🎒', tone: 'g1', seller: 'other' },
  { id: 10, name: 'Table Lamp', category: 'Home', type: 'fixed', price: 1499, stock: 9, emoji: '💡', tone: 'g5', seller: 'other' },
]

// buyer 'me' = logged-in buyer. seller 'me' = logged-in seller.
export const seedOrders = [
  { id: 'VL-1001', productId: 1, name: 'Wireless Headphones', emoji: '🎧', tone: 'g1', buyer: 'Rahul Sharma', seller: 'me', qty: 1, amount: 4999, status: 'Shipped', payment: 'Paid', date: '08 Dec 2026' },
  { id: 'VL-1002', productId: 2, name: 'Leather Handbag', emoji: '👜', tone: 'g2', buyer: 'Priya Nair', seller: 'me', qty: 2, amount: 6998, status: 'Out for Delivery', payment: 'Paid', date: '09 Dec 2026' },
  { id: 'VL-1003', productId: 6, name: 'Running Shoes', emoji: '👟', tone: 'g6', buyer: 'Arjun Reddy', seller: 'me', qty: 1, amount: 2999, status: 'Order Placed', payment: 'Cash on Delivery', date: '10 Dec 2026' },
  { id: 'VL-1004', productId: 3, name: 'Smart Watch Series 5', emoji: '⌚', tone: 'g3', buyer: 'Sneha Iyer', seller: 'me', qty: 1, amount: 7999, status: 'Delivered', payment: 'Paid', date: '02 Dec 2026' },
  { id: 'VL-1005', productId: 1, name: 'Wireless Headphones', emoji: '🎧', tone: 'g1', buyer: 'Karan Mehta', seller: 'me', qty: 3, amount: 14997, status: 'Packed', payment: 'Paid', date: '10 Dec 2026' },
  { id: 'VL-2001', productId: 7, name: 'Aviator Sunglasses', emoji: '🕶️', tone: 'g2', buyer: 'me', seller: 'other', qty: 1, amount: 1899, status: 'Shipped', payment: 'Paid', date: '07 Dec 2026' },
  { id: 'VL-2002', productId: 9, name: 'Laptop Backpack', emoji: '🎒', tone: 'g1', buyer: 'me', seller: 'other', qty: 1, amount: 2199, status: 'Delivered', payment: 'Paid', date: '01 Dec 2026' },
  { id: 'VL-2003', productId: 10, name: 'Table Lamp', emoji: '💡', tone: 'g5', buyer: 'me', seller: 'other', qty: 2, amount: 2998, status: 'Packed', payment: 'Cash on Delivery', date: '10 Dec 2026' },
]

export const seedBids = [
  { id: 1, productId: 8, amount: 45000 },
  { id: 2, productId: 4, amount: 12000 },
  { id: 3, productId: 5, amount: 6200 },
]

export const emptyProfile = { name: '', email: '', phone: '', address: '', city: '', state: '', pincode: '' }
