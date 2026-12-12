import { useState, useEffect } from 'react'
import {
  ShoppingBag, Gavel, Store, Mail, Lock, Eye, EyeOff, Search, Package, ClipboardList,
  IndianRupee, Plus, Upload, User, LogOut, CheckCircle2, XCircle, Truck, ShieldCheck,
  Boxes, Clock, Trash2, Phone, AlertTriangle, X, Minus, Check
} from 'lucide-react'
import { seedProducts, seedOrders, seedBids, STATUSES, CATEGORIES, emptyProfile } from './data'

const inr = (n) => '₹' + Number(n).toLocaleString('en-IN')
const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

function useStore(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const s = localStorage.getItem('velora_' + key)
      return s ? JSON.parse(s) : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem('velora_' + key, JSON.stringify(v)) } catch { /* storage full */ }
  }, [v, key])
  return [v, setV]
}

function resizeImage(file, max = 700) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = img.width * scale
        c.height = img.height * scale
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', 0.82))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

/* ---------- shared bits ---------- */
function Logo({ light }) {
  return (
    <div className={'logo' + (light ? ' light' : '')}>
      <span className="logo-mark"><ShoppingBag size={20} /></span>
      <span className="logo-word">Velora</span>
    </div>
  )
}

function Toast({ toast, onClose }) {
  if (!toast) return null
  const Icon = toast.type === 'error' ? AlertTriangle : CheckCircle2
  return (
    <div className={'toast ' + toast.type} role="alert">
      <Icon size={22} />
      <div>
        <strong>{toast.title}</strong>
        {toast.msg && <p>{toast.msg}</p>}
      </div>
      <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
    </div>
  )
}

const productPhotos = {
  'Wireless Headphones': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&auto=format&fit=crop&q=85',
  'Leather Handbag': 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&auto=format&fit=crop&q=85',
  'Smart Watch Series 5': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&auto=format&fit=crop&q=85',
  'Vintage Film Camera': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&auto=format&fit=crop&q=85',
  'Antique Wall Clock': 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=900&auto=format&fit=crop&q=85',
  'Running Shoes': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&auto=format&fit=crop&q=85',
  'Aviator Sunglasses': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900&auto=format&fit=crop&q=85',
  'Gold Plated Necklace': 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=900&auto=format&fit=crop&q=85',
  'Laptop Backpack': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&auto=format&fit=crop&q=85',
  'Table Lamp': 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&auto=format&fit=crop&q=85'
}
function Art({ item, className = '' }) {
  const [broken, setBroken] = useState(false)
  const photo = item.image || productPhotos[item.name]
  if (photo && !broken) return <div className={'art ' + className}><img src={photo} alt={item.name} onError={() => setBroken(true)} /></div>
  return <div className={`art ${item.tone || 'g1'} ${className}`}><span>{item.emoji || '🛍️'}</span></div>
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Tracker({ status }) {
  const idx = STATUSES.indexOf(status)
  return (
    <ol className="tracker">
      {STATUSES.map((s, i) => (
        <li key={s} className={i < idx ? 'done' : i === idx ? 'now' : ''}>
          <span className="dot">{i <= idx ? <Check size={12} /> : null}</span>
          <span className="lbl">{s}</span>
        </li>
      ))}
    </ol>
  )
}

function Empty({ icon: Icon, title, text }) {
  return (
    <div className="empty">
      <Icon size={36} />
      <h4>{title}</h4>
      <p>{text}</p>
    </div>
  )
}

/* ---------- login ---------- */
function Login({ onLogin, notify }) {
  const [register, setRegister] = useState(false)
  const [mode, setMode] = useState('buyer')
  const [show, setShow] = useState(false)
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (register && f.name.trim().length < 2) return notify('error', 'Enter your name', 'Your full name is required to create an account.')
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return notify('error', 'Invalid email address', 'Enter an email like name@example.com.')
    if (register) {
      const bad = phoneError(f.phone)
      if (bad) return notify('error', 'Invalid phone number', bad)
    }
    if (f.password.length < 6) return notify('error', 'Password too short', 'Use at least 6 characters.')
    onLogin({ ...f, mode })
  }

  return (
    <div className="login-page">
      <header className="login-top">
        <Logo />
        <span className="tagline">Discover. Bid. Buy.</span>
      </header>
      <main className="login-main">
        <section className="hero">
          <h1>Online Shopping <span className="amp">&amp;</span><br />Auction <em>Platform</em></h1>
          <p className="hero-sub">Shop your favourite products at a fixed price, or bid for the best deals.</p>
          <ul className="hero-points">
            <li><span><ShoppingBag size={18} /></span>Buy at a fixed price</li>
            <li><span><Gavel size={18} /></span>Join live auctions</li>
            <li><span><ShieldCheck size={18} /></span>Track every order</li>
          </ul>
          <div className="hero-art" aria-hidden="true">
            <div className="orb orb1">🛒</div>
            <div className="orb orb2">🔨</div>
            <div className="orb orb3">🎁</div>
            <div className="orb orb4">👜</div>
          </div>
        </section>

        <form className="login-card" onSubmit={submit} noValidate>
          <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
          <p className="muted">{register ? 'Join Velora in a minute.' : 'Log in to continue to Velora'}</p>

          {register && (
            <label className="field"><User size={18} />
              <input placeholder="Full name" value={f.name} onChange={set('name')} />
            </label>
          )}
          <label className="field"><Mail size={18} />
            <input type="email" placeholder="Email address" value={f.email} onChange={set('email')} autoComplete="email" />
          </label>
          {register && (
            <label className="field"><Phone size={18} />
              <input inputMode="numeric" placeholder="10-digit phone number" value={f.phone}
                onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })}
                onBlur={() => { const m = f.phone && phoneError(f.phone); if (m) notify('error', 'Invalid phone number', m) }} />
            </label>
          )}
          <label className="field"><Lock size={18} />
            <input type={show ? 'text' : 'password'} placeholder="Password" value={f.password} onChange={set('password')} autoComplete="current-password" />
            <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label="Show or hide password">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </label>

          <div className="divider"><span>Choose your account mode</span></div>
          <div className="modes">
            <button type="button" className={'mode' + (mode === 'buyer' ? ' on' : '')} onClick={() => setMode('buyer')}>
              <ShoppingBag size={28} /><strong>Buyer</strong><small>Shop, bid and track orders.</small>
            </button>
            <button type="button" className={'mode' + (mode === 'seller' ? ' on' : '')} onClick={() => setMode('seller')}>
              <Store size={28} /><strong>Seller</strong><small>List products and manage sales.</small>
            </button>
          </div>

          <button className="btn gold wide" type="submit">{register ? 'Create account' : 'Log in'} as {mode}</button>
          <p className="switch-line">
            {register ? 'Already have an account?' : 'New to Velora?'}{' '}
            <button type="button" className="link" onClick={() => setRegister(!register)}>{register ? 'Log in' : 'Create an account'}</button>
          </p>
        </form>
      </main>
    </div>
  )
}

function phoneError(p) {
  if (!p) return 'Enter your 10-digit phone number.'
  if (!/^\d+$/.test(p)) return 'Phone number can only contain digits.'
  if (p.length !== 10) return `Phone number must be exactly 10 digits. You entered ${p.length} digit${p.length === 1 ? '' : 's'}.`
  return ''
}

/* ---------- top bar ---------- */
function TopBar({ mode, setMode, page, setPage, profile, onLogout }) {
  const buyer = [['dashboard', 'Shop'], ['orders', 'My Orders'], ['bids', 'My Bids'], ['profile', 'My Profile']]
  const seller = [['dashboard', 'Dashboard'], ['listings', 'My Listings'], ['stock', 'Stock'], ['orders', 'Orders'], ['analytics', 'Analytics'], ['add', 'Add Product'], ['profile', 'My Profile']]
  const tabs = mode === 'buyer' ? buyer : seller
  return (
    <header className="topbar">
      <div className="topbar-row">
        <Logo light />
        <div className="topbar-right">
          <div className="switch" role="group" aria-label="Account mode">
            <button className={mode === 'buyer' ? 'on' : ''} onClick={() => setMode('buyer')}><ShoppingBag size={15} /> Buyer</button>
            <button className={mode === 'seller' ? 'on' : ''} onClick={() => setMode('seller')}><Store size={15} /> Seller</button>
          </div>
          <span className="who"><span className="avatar">{(profile.name || 'U')[0].toUpperCase()}</span><span className="who-name">{profile.name}</span></span>
          <button className="icon-btn light" onClick={onLogout} aria-label="Log out" title="Log out"><LogOut size={18} /></button>
        </div>
      </div>
      <nav className="tabs">
        {tabs.map(([k, l]) => (
          <button key={k} className={page === k ? 'on' : ''} onClick={() => setPage(k)}>{l}</button>
        ))}
      </nav>
    </header>
  )
}

/* ---------- buyer ---------- */
function BuyerHome({ products, orders, bids, profile, setPage, onBuy, onBid, setSelectedProduct }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [kind, setKind] = useState('all')
  const myOrders = orders.filter((o) => o.buyer === 'me')
  const list = products.filter((p) =>
    (cat === 'All' || p.category === cat) &&
    (kind === 'all' || p.type === kind) &&
    p.name.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <section className="banner">
        <div>
          <h1>Hello, {profile.name.split(' ')[0]}</h1>
          <p>Fresh deals and live auctions are waiting for you.</p>
        </div>
        <div className="banner-stats">
          <button onClick={() => setPage('orders')}><b>{myOrders.length}</b><span>My Orders</span></button>
          <button onClick={() => setPage('bids')}><b>{bids.length}</b><span>My Bids</span></button>
          <button onClick={() => setPage('profile')}><b className="ok"><CheckCircle2 size={22} /></b><span>Account Active</span></button>
        </div>
      </section>

      <div className="filters">
        <label className="search"><Search size={18} /><input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="chips">{CATEGORIES.map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
        <div className="chips">
          {[['all', 'All'], ['fixed', 'Buy now'], ['auction', 'Auctions']].map(([k, l]) => (
            <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{l}</button>
          ))}
        </div>
      </div>

      {list.length === 0 ? <Empty icon={Search} title="No products found" text="Try a different search or category." /> : (
        <div className="grid">
          {list.map((p) => (
            <article className="card product product-clickable" key={p.id} onClick={() => setSelectedProduct(p)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedProduct(p) }}>
              <div className="art-wrap">
                <Art item={p} />
                <span className={'badge ' + p.type}>{p.type === 'auction' ? 'Auction' : 'Fixed price'}</span>
              </div>
              <div className="card-body">
                <small className="muted">{p.category}</small>
                <h3>{p.name}</h3>
                {p.type === 'auction' ? (
                  <>
                    <div className="price">{inr(p.currentBid)} <small>current bid</small></div>
                    <div className="meta"><Clock size={14} /> {p.endsIn} · {p.bidCount} bids</div>
                    <button className="btn navy wide" onClick={(e) => { e.stopPropagation(); onBid(p) }}><Gavel size={16} /> Place bid</button>
                  </>
                ) : (
                  <>
                    <div className="price">{inr(p.price)}</div>
                    <div className="meta">{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</div>
                    <button className="btn gold wide" disabled={p.stock < 1} onClick={(e) => { e.stopPropagation(); onBuy(p) }}>{p.stock > 0 ? 'Buy now' : 'Unavailable'}</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function OrderCard({ o, buyerView, buyerName, onStatus }) {
  return (
    <article className="card order">
      <div className="order-top">
        <Art item={o} className="sm" />
        <div className="order-info">
          <h3>{o.name} <small>× {o.qty}</small></h3>
          <p className="muted">Order {o.id} · {o.date}</p>
          <p className="muted">{buyerView ? 'Delivery to you' : `Buyer: ${o.buyer === 'me' ? buyerName : o.buyer}`} · {o.payment}</p>
        </div>
        <div className="order-side">
          <div className="price">{inr(o.amount)}</div>
          <span className={'pill ' + (o.status === 'Delivered' ? 'good' : 'info')}>{o.status}</span>
        </div>
      </div>
      <Tracker status={o.status} />
      {onStatus && (
        <label className="status-edit">Update delivery status
          <select value={o.status} onChange={(e) => onStatus(o.id, e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      )}
    </article>
  )
}

function BuyerOrders({ orders, profile }) {
  const mine = orders.filter((o) => o.buyer === 'me')
  return (
    <>
      <PageTitle title="My Orders" sub="Track every purchase from order to doorstep." />
      {mine.length === 0 ? <Empty icon={Package} title="No orders yet" text="Buy something from the Shop page." /> :
        <div className="stack">{mine.map((o) => <OrderCard key={o.id} o={o} buyerView buyerName={profile.name} />)}</div>}
    </>
  )
}

function BuyerBids({ bids, products }) {
  const rows = bids.map((b) => ({ b, p: products.find((x) => x.id === b.productId) })).filter((r) => r.p)
  return (
    <>
      <PageTitle title="My Bids" sub="Your auction activity at a glance." />
      {rows.length === 0 ? <Empty icon={Gavel} title="No bids yet" text="Open the Shop page and place a bid on an auction item." /> : (
        <div className="stack">
          {rows.map(({ b, p }) => {
            const leading = b.amount >= p.currentBid
            return (
              <article className="card bid-row" key={b.id}>
                <Art item={p} className="sm" />
                <div className="order-info">
                  <h3>{p.name}</h3>
                  <p className="muted"><Clock size={13} /> {p.endsIn} · {p.bidCount} bids</p>
                </div>
                <div className="bid-nums"><small>Your bid</small><b>{inr(b.amount)}</b></div>
                <div className="bid-nums"><small>Highest bid</small><b>{inr(p.currentBid)}</b></div>
                <span className={'pill ' + (leading ? 'good' : 'warn')}>{leading ? 'Leading' : 'Outbid'}</span>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}

/* ---------- seller ---------- */
function SellerHome({ products, orders, setPage }) {
  const mine = products.filter((p) => p.seller === 'me')
  const received = orders.filter((o) => o.seller === 'me')
  const units = mine.reduce((s, p) => s + p.stock, 0)
  const inStock = mine.filter((p) => p.stock > 0).length
  const sales = received.reduce((s, o) => s + o.amount, 0)
  const tiles = [
    { k: 'listings', icon: Package, label: 'My Listings', value: mine.length, note: 'products listed' },
    { k: 'stock', icon: Boxes, label: 'Available Stock', value: units, note: `${inStock} in stock · ${mine.length - inStock} out of stock` },
    { k: 'orders', icon: ClipboardList, label: 'Orders Received', value: received.length, note: `${received.filter((o) => o.status !== 'Delivered').length} still in progress` },
    { k: 'orders', icon: IndianRupee, label: 'Sales Value', value: inr(sales), note: 'across all orders' },
  ]
  return (
    <>
      <section className="banner">
        <div><h1>Seller dashboard</h1><p>Manage your listings, stock and orders in one place.</p></div>
        <button className="btn gold" onClick={() => setPage('add')}><Plus size={18} /> Add product</button>
      </section>
      <div className="tiles">
        {tiles.map((t) => (
          <button key={t.label} className="card tile" onClick={() => setPage(t.k)}>
            <span className="tile-icon"><t.icon size={22} /></span>
            <b>{t.value}</b>
            <strong>{t.label}</strong>
            <small>{t.note}</small>
          </button>
        ))}
      </div>
      <h2 className="section-h">Latest orders</h2>
      <div className="card table-card">
        <table>
          <thead><tr><th>Order</th><th>Product</th><th>Buyer</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {received.slice(0, 4).map((o) => (
              <tr key={o.id}><td>{o.id}</td><td>{o.name}</td><td>{o.buyer}</td><td>{inr(o.amount)}</td>
                <td><span className={'pill ' + (o.status === 'Delivered' ? 'good' : 'info')}>{o.status}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}


function SellerAnalytics({ products, orders }) {
  const received = orders.filter((o) => o.seller === 'me')
  const sales = received.reduce((sum, o) => sum + o.amount, 0)
  const delivered = received.filter((o) => o.status === 'Delivered').length
  const pending = received.length - delivered
  const categories = ['Electronics', 'Fashion', 'Home', 'Collectibles', 'Sports']
  const categoryData = categories.map((name) => ({
    name, value: received.filter((o) => products.find((p) => p.id === o.productId)?.category === name).reduce((sum, o) => sum + o.amount, 0)
  }))
  const daily = ['06 Dec', '07 Dec', '08 Dec', '09 Dec', '10 Dec', '11 Dec']
  const dailyData = daily.map((day) => received.filter((o) => o.date?.startsWith(day.slice(0, 2))).reduce((sum, o) => sum + o.amount, 0))
  const maxCategory = Math.max(1, ...categoryData.map((x) => x.value))
  const maxDaily = Math.max(1, ...dailyData)
  const points = dailyData.map((v, i) => `${36 + i * 62},${124 - (v / maxDaily) * 92}`).join(' ')
  return <>
    <PageTitle title="Sales Analytics" sub="A clear view of your store performance and sales activity." />
    <div className="analytics-kpis">
      <div className="card analytics-kpi"><span>Total sales</span><b>{inr(sales)}</b><small>Across all received orders</small></div>
      <div className="card analytics-kpi"><span>Total orders</span><b>{received.length}</b><small>Orders placed in your store</small></div>
      <div className="card analytics-kpi"><span>Delivered</span><b>{delivered}</b><small>Successfully completed</small></div>
      <div className="card analytics-kpi"><span>In progress</span><b>{pending}</b><small>Orders being fulfilled</small></div>
    </div>
    <div className="analytics-grid">
      <section className="card chart-card">
        <div className="chart-heading"><div><h2>Sales trend</h2><p>Demo sales activity · INR</p></div><span className="chart-tag">6 days</span></div>
        <div className="line-chart"><svg viewBox="0 0 390 160" role="img" aria-label="Sales trend line chart">
          {[32,78,124].map(y => <line key={y} x1="30" y1={y} x2="370" y2={y} className="chart-gridline" />)}
          <polyline points={points} className="chart-area" /><polyline points={points} className="chart-line" />
          {dailyData.map((v,i) => <circle key={i} cx={36+i*62} cy={124-(v/maxDaily)*92} r="4" className="chart-dot"><title>{daily[i]}: {inr(v)}</title></circle>)}
        </svg><div className="chart-labels">{daily.map(day => <span key={day}>{day}</span>)}</div></div>
      </section>
      <section className="card chart-card">
        <div className="chart-heading"><div><h2>Sales by category</h2><p>Revenue split across product types</p></div></div>
        <div className="category-bars">{categoryData.map(item => <div className="category-bar" key={item.name}><div className="bar-label"><span>{item.name}</span><b>{inr(item.value)}</b></div><div className="bar-track"><span style={{width: `${item.value/maxCategory*100}%`}} /></div></div>)}</div>
      </section>
    </div>
    <section className="card chart-card analytics-orders"><div className="chart-heading"><div><h2>Order status</h2><p>Current fulfilment overview</p></div></div>
      <div className="status-visual"><div className="status-donut" style={{'--delivered': `${received.length ? delivered/received.length*100 : 0}%`}}><div><b>{received.length}</b><small>Orders</small></div></div>
        <div className="status-legend"><p><i className="legend-delivered" /> Delivered <b>{delivered}</b></p><p><i className="legend-pending" /> In progress <b>{pending}</b></p></div>
      </div>
    </section>
  </>
}

function Listings({ products, onDelete, setPage }) {
  const mine = products.filter((p) => p.seller === 'me')
  return (
    <>
      <PageTitle title="My Listings" sub={`${mine.length} products in your store`} action={<button className="btn gold" onClick={() => setPage('add')}><Plus size={18} /> Add product</button>} />
      {mine.length === 0 ? <Empty icon={Package} title="No listings yet" text="Add your first product to start selling." /> : (
        <div className="grid">
          {mine.map((p) => (
            <article className="card product" key={p.id}>
              <div className="art-wrap">
                <Art item={p} />
                <span className={'badge ' + p.type}>{p.type === 'auction' ? 'Auction' : 'Fixed price'}</span>
              </div>
              <div className="card-body">
                <small className="muted">{p.category}</small>
                <h3>{p.name}</h3>
                <div className="price">{inr(p.type === 'auction' ? p.currentBid : p.price)}</div>
                <div className="row-between">
                  <span className={'pill ' + (p.stock > 0 ? 'good' : 'bad')}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>
                  <button className="icon-btn danger" onClick={() => onDelete(p.id)} aria-label={`Delete ${p.name}`}><Trash2 size={17} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function StockPage({ products, onStock }) {
  const [f, setF] = useState('all')
  const mine = products.filter((p) => p.seller === 'me')
  const list = mine.filter((p) => f === 'all' || (f === 'in' ? p.stock > 0 : p.stock === 0))
  return (
    <>
      <PageTitle title="Available Stock" sub="See what is in stock and what needs restocking." />
      <div className="chips pad">
        {[['all', `All (${mine.length})`], ['in', `Available (${mine.filter((p) => p.stock > 0).length})`], ['out', `Out of stock (${mine.filter((p) => p.stock === 0).length})`]].map(([k, l]) => (
          <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>
        ))}
      </div>
      {list.length === 0 ? <Empty icon={Boxes} title="Nothing here" text="No products match this filter." /> : (
        <div className="stack">
          {list.map((p) => (
            <article className="card stock-row" key={p.id}>
              <Art item={p} className="sm" />
              <div className="order-info"><h3>{p.name}</h3><p className="muted">{p.category} · {inr(p.type === 'auction' ? p.currentBid : p.price)}</p></div>
              <span className={'pill big ' + (p.stock > 0 ? 'good' : 'bad')}>
                {p.stock > 0 ? <><CheckCircle2 size={15} /> Stock available</> : <><XCircle size={15} /> Out of stock</>}
              </span>
              <div className="stepper">
                <button onClick={() => onStock(p.id, -1)} disabled={p.stock < 1} aria-label="Decrease stock"><Minus size={15} /></button>
                <b>{p.stock}</b>
                <button onClick={() => onStock(p.id, 1)} aria-label="Increase stock"><Plus size={15} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function SellerOrders({ orders, onStatus }) {
  const received = orders.filter((o) => o.seller === 'me')
  const sales = received.reduce((s, o) => s + o.amount, 0)
  return (
    <>
      <PageTitle title="Orders Received" sub="Update delivery status and buyers see it instantly." />
      <div className="sum-row">
        <div className="card sum"><small>Orders</small><b>{received.length}</b></div>
        <div className="card sum"><small>Sales value</small><b>{inr(sales)}</b></div>
        <div className="card sum"><small>Delivered</small><b>{received.filter((o) => o.status === 'Delivered').length}</b></div>
      </div>
      {received.length === 0 ? <Empty icon={ClipboardList} title="No orders yet" text="Orders from buyers will appear here." /> :
        <div className="stack">{received.map((o) => <OrderCard key={o.id} o={o} onStatus={onStatus} />)}</div>}
    </>
  )
}

function AddProduct({ onAdd, notify, setPage }) {
  const blank = { name: '', category: 'Electronics', type: 'fixed', price: '', stock: '', image: '' }
  const [f, setF] = useState(blank)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const pick = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return notify('error', 'Not an image', 'Choose a JPG, PNG or WebP photo.')
    try { setF({ ...f, image: await resizeImage(file) }) }
    catch { notify('error', 'Could not read photo', 'Try a different image.') }
  }

  const submit = (e) => {
    e.preventDefault()
    if (f.name.trim().length < 2) return notify('error', 'Product name needed', 'Enter a name with at least 2 characters.')
    if (!(Number(f.price) > 0)) return notify('error', 'Enter a valid price', 'Price must be greater than zero.')
    if (!(Number.isInteger(Number(f.stock)) && Number(f.stock) >= 0) || f.stock === '') return notify('error', 'Enter stock quantity', 'Stock must be a whole number, 0 or more.')
    onAdd(f)
    setF(blank)
    setPage('listings')
  }

  return (
    <>
      <PageTitle title="Add Product" sub="Upload a photo and fill in the details." />
      <form className="card form-card" onSubmit={submit} noValidate>
        <label className="upload">
          {f.image ? <img src={f.image} alt="Product preview" /> : (
            <div className="upload-empty"><Upload size={34} /><strong>Upload product photo</strong><small>JPG, PNG or WebP</small></div>
          )}
          <input type="file" accept="image/*" onChange={pick} />
          {f.image && <span className="change">Change photo</span>}
        </label>
        <div className="form-fields">
          <label>Product name<input value={f.name} onChange={set('name')} placeholder="e.g. Bluetooth Speaker" /></label>
          <div className="two">
            <label>Category<select value={f.category} onChange={set('category')}>{CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}</select></label>
            <label>Sale type<select value={f.type} onChange={set('type')}><option value="fixed">Fixed price</option><option value="auction">Auction</option></select></label>
          </div>
          <div className="two">
            <label>{f.type === 'auction' ? 'Starting bid (₹)' : 'Price (₹)'}<input type="number" min="1" value={f.price} onChange={set('price')} placeholder="0" /></label>
            <label>Stock quantity<input type="number" min="0" value={f.stock} onChange={set('stock')} placeholder="0" /></label>
          </div>
          <button className="btn gold" type="submit"><Plus size={18} /> Add product</button>
        </div>
      </form>
    </>
  )
}

/* ---------- profile ---------- */
function Profile({ profile, onSave, notify, mode }) {
  const [f, setF] = useState(profile)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (f.name.trim().length < 2) return notify('error', 'Name needed', 'Enter your full name.')
    const bad = phoneError(f.phone)
    if (bad) return notify('error', 'Invalid phone number', bad)
    if (f.pincode && !/^\d{6}$/.test(f.pincode)) return notify('error', 'Invalid PIN code', 'PIN code must be exactly 6 digits.')
    onSave(f)
  }
  return (
    <>
      <PageTitle title="My Profile" sub="Keep your contact and delivery details up to date." />
      <div className="profile-grid">
        <div className="card profile-side">
          <span className="avatar big">{(f.name || 'U')[0].toUpperCase()}</span>
          <h3>{profile.name}</h3>
          <p className="muted">{profile.email}</p>
          <span className="pill good"><CheckCircle2 size={14} /> Account active</span>
          <span className="pill info">{mode === 'buyer' ? 'Buyer mode' : 'Seller mode'}</span>
        </div>
        <form className="card form-card col" onSubmit={submit} noValidate>
          <div className="form-fields">
            <div className="two">
              <label>Full name<input value={f.name} onChange={set('name')} /></label>
              <label>Email<input type="email" value={f.email} onChange={set('email')} /></label>
            </div>
            <label>Phone number
              <input inputMode="numeric" value={f.phone} placeholder="10-digit mobile number"
                onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })}
                onBlur={() => { const m = f.phone && phoneError(f.phone); if (m) notify('error', 'Invalid phone number', m) }} />
            </label>
            <label>Address<input value={f.address} onChange={set('address')} placeholder="House no., street, area" /></label>
            <div className="three">
              <label>City<input value={f.city} onChange={set('city')} /></label>
              <label>State<input value={f.state} onChange={set('state')} /></label>
              <label>PIN code<input inputMode="numeric" value={f.pincode} onChange={(e) => setF({ ...f, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} /></label>
            </div>
            <button className="btn gold" type="submit">Save changes</button>
          </div>
        </form>
      </div>
    </>
  )
}

function PageTitle({ title, sub, action }) {
  return (
    <div className="page-title">
      <div><h1>{title}</h1><p>{sub}</p></div>
      {action}
    </div>
  )
}

/* ---------- app ---------- */
export default function App() {
  const [session, setSession] = useStore('session', null)
  const [products, setProducts] = useStore('products', seedProducts)
  const [orders, setOrders] = useStore('orders', seedOrders)
  const [bids, setBids] = useStore('bids', seedBids)
  const [profile, setProfile] = useStore('profile', emptyProfile)
  const [page, setPage] = useState('dashboard')
  const [toast, setToast] = useState(null)
  const [buying, setBuying] = useState(null)
  const [bidding, setBidding] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [qty, setQty] = useState(1)
  const [pay, setPay] = useState('Paid')
  const [bidAmt, setBidAmt] = useState('')

  const notify = (type, title, msg) => setToast({ type, title, msg })
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4500)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => { window.scrollTo(0, 0) }, [page, session && session.mode])

  const login = ({ name, email, phone, mode }) => {
    setProfile({ ...profile, name: name || profile.name || email.split('@')[0], email, phone: phone || profile.phone })
    setSession({ mode })
    setPage('dashboard')
  }
  const logout = () => { setSession(null); setPage('dashboard') }
  const switchMode = (m) => { setSession({ mode: m }); setPage('dashboard'); notify('ok', `Switched to ${m} mode`) }

  const openBuy = (p) => { setQty(1); setPay('Paid'); setBuying(p) }
  const confirmBuy = () => {
    const p = buying
    const id = 'VL-' + (3000 + orders.length + 1)
    setProducts(products.map((x) => (x.id === p.id ? { ...x, stock: x.stock - qty } : x)))
    setOrders([{ id, productId: p.id, name: p.name, emoji: p.emoji, tone: p.tone, image: p.image, buyer: 'me', seller: p.seller, qty, amount: p.price * qty, status: 'Order Placed', payment: pay === 'Paid' ? 'Paid' : 'Cash on Delivery', date: today() }, ...orders])
    setBuying(null)
    notify('ok', 'Order placed', `${p.name} × ${qty} — track it under My Orders.`)
  }

  const openBid = (p) => { setBidAmt(String(p.currentBid + 500)); setBidding(p) }
  const confirmBid = () => {
    const p = bidding
    const amt = Number(bidAmt)
    if (!(amt > p.currentBid)) return notify('error', 'Bid too low', `Your bid must be higher than ${inr(p.currentBid)}.`)
    setProducts(products.map((x) => (x.id === p.id ? { ...x, currentBid: amt, bidCount: x.bidCount + 1 } : x)))
    const existing = bids.find((b) => b.productId === p.id)
    setBids(existing ? bids.map((b) => (b.productId === p.id ? { ...b, amount: amt } : b)) : [{ id: Date.now(), productId: p.id, amount: amt }, ...bids])
    setBidding(null)
    notify('ok', 'Bid placed', `You are leading on ${p.name} at ${inr(amt)}.`)
  }

  const addProduct = (f) => {
    const price = Number(f.price)
    const emojiByCat = { Electronics: '🔌', Fashion: '👗', Home: '🏠', Collectibles: '🏺', Sports: '⚽' }
    const base = { id: Date.now(), name: f.name.trim(), category: f.category, type: f.type, price, stock: Number(f.stock), image: f.image, emoji: emojiByCat[f.category], tone: 'g' + (1 + (products.length % 6)), seller: 'me' }
    setProducts([f.type === 'auction' ? { ...base, currentBid: price, bidCount: 0, endsIn: '7 days left' } : base, ...products])
    notify('ok', 'Product added', `${f.name.trim()} is now in My Listings.`)
  }
  const deleteProduct = (id) => { setProducts(products.filter((p) => p.id !== id)); notify('ok', 'Product removed') }
  const changeStock = (id, d) => setProducts(products.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + d) } : p)))
  const setStatus = (id, status) => { setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o))); notify('ok', 'Delivery status updated', `${id} is now ${status}.`) }
  const saveProfile = (f) => { setProfile(f); notify('ok', 'Profile saved') }

  if (!session) return <><Login onLogin={login} notify={notify} /><Toast toast={toast} onClose={() => setToast(null)} /></>

  const mode = session.mode
  let view
  if (page === 'profile') view = <Profile key={mode} profile={profile} onSave={saveProfile} notify={notify} mode={mode} />
  else if (mode === 'buyer') {
    if (page === 'orders') view = <BuyerOrders orders={orders} profile={profile} />
    else if (page === 'bids') view = <BuyerBids bids={bids} products={products} />
    else view = <BuyerHome products={products} orders={orders} bids={bids} profile={profile} setPage={setPage} onBuy={openBuy} onBid={openBid} setSelectedProduct={setSelectedProduct} />
  } else {
    if (page === 'listings') view = <Listings products={products} onDelete={deleteProduct} setPage={setPage} />
    else if (page === 'stock') view = <StockPage products={products} onStock={changeStock} />
    else if (page === 'orders') view = <SellerOrders orders={orders} onStatus={setStatus} />
    else if (page === 'analytics') view = <SellerAnalytics products={products} orders={orders} />
    else if (page === 'add') view = <AddProduct onAdd={addProduct} notify={notify} setPage={setPage} />
    else view = <SellerHome products={products} orders={orders} setPage={setPage} />
  }

  return (
    <div className="shell">
      <TopBar mode={mode} setMode={switchMode} page={page} setPage={setPage} profile={profile} onLogout={logout} />
      <main className="content">{view}</main>

      {selectedProduct && (
        <Modal title="Product details" onClose={() => setSelectedProduct(null)}>
          <div className="product-detail-image"><Art item={selectedProduct} /></div>
          <div className="product-detail-copy"><span className="pill info">{selectedProduct.category}</span><h3>{selectedProduct.name}</h3><p className="muted">{selectedProduct.type === 'auction' ? 'Join the auction and place your best bid.' : 'Quality pick from the Velora marketplace.'}</p><b className="price">{inr(selectedProduct.type === 'auction' ? selectedProduct.currentBid : selectedProduct.price)}</b></div>
          {selectedProduct.type === 'auction' ? <button className="btn navy wide" onClick={() => { const product = selectedProduct; setSelectedProduct(null); openBid(product) }}><Gavel size={16} /> Place bid</button> : <button className="btn gold wide" disabled={selectedProduct.stock < 1} onClick={() => { const product = selectedProduct; setSelectedProduct(null); openBuy(product) }}>{selectedProduct.stock > 0 ? 'Buy now' : 'Unavailable'}</button>}
        </Modal>
      )}
      {buying && (
        <Modal title="Confirm your order" onClose={() => setBuying(null)}>
          <div className="modal-prod"><Art item={buying} className="sm" /><div><h4>{buying.name}</h4><p className="price">{inr(buying.price)}</p></div></div>
          <div className="row-between"><span>Quantity</span>
            <div className="stepper">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Fewer"><Minus size={15} /></button><b>{qty}</b>
              <button onClick={() => setQty(Math.min(buying.stock, qty + 1))} aria-label="More"><Plus size={15} /></button>
            </div>
          </div>
          <div className="modal-pay">
            <label><input type="radio" checked={pay === 'Paid'} onChange={() => setPay('Paid')} /> Pay online (demo)</label>
            <label><input type="radio" checked={pay === 'COD'} onChange={() => setPay('COD')} /> Cash on delivery</label>
          </div>
          <div className="row-between total"><span>Total</span><b>{inr(buying.price * qty)}</b></div>
          <button className="btn gold wide" onClick={confirmBuy}>Place order</button>
        </Modal>
      )}

      {bidding && (
        <Modal title="Place your bid" onClose={() => setBidding(null)}>
          <div className="modal-prod"><Art item={bidding} className="sm" /><div><h4>{bidding.name}</h4><p className="muted">Current bid {inr(bidding.currentBid)} · {bidding.endsIn}</p></div></div>
          <label className="bid-field">Your bid (₹)
            <input type="number" value={bidAmt} onChange={(e) => setBidAmt(e.target.value)} />
          </label>
          <button className="btn navy wide" onClick={confirmBid}><Gavel size={16} /> Place bid</button>
        </Modal>
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
