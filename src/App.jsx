
import { useState } from 'react'
import './App.css'


const books = [
  {
    id: 1,
    title: 'Atomic Habits',
    author: 'James Clear',
    price: 'Rp85.000',
    image: `${import.meta.env.BASE_URL}images/atomic-habits.jpg`,
    category: 'Pengembangan Diri',
    description:
      'Buku tentang cara membangun kebiasaan kecil yang dapat membawa perubahan besar dalam kehidupan.',
  },
  {
    id: 2,
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    price: 'Rp80.000',
    image: `${import.meta.env.BASE_URL}images/psychology-of-money.jpg`,
    category: 'Keuangan',
    description:
      'Pelajari bagaimana cara berpikir dan berperilaku terhadap uang untuk mencapai kehidupan finansial yang lebih baik.',
  },
  {
    id: 3,
    title: 'Laut Bercerita',
    author: 'Leila S. Chudori',
    price: 'Rp75.000',
    image: `${import.meta.env.BASE_URL}images/laut-bercerita.jpg`,
    category: 'Fiksi',
    description:
      'Novel yang menceritakan perjuangan, persahabatan, kehilangan, dan sejarah melalui kisah yang menyentuh.',
  },
  {
    id: 4,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    price: 'Rp95.000',
    image: `${import.meta.env.BASE_URL}images/clean-code.jpg`,
    category: 'Teknologi',
    description:
      'Panduan menulis kode program yang bersih, mudah dibaca, dan mudah dipelihara.',
  },
]


function getBookPrice(price) {
  return Number(String(price).replace(/[^\d]/g, ''))
}

function formatRupiah(number) {
  return `Rp${number.toLocaleString('id-ID')}`
}

function App() {
  const [activePage, setActivePage] = useState('home')
  const [wishlist, setWishlist] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBook, setSelectedBook] = useState(null)
  const [cart, setCart] = useState([])
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false)

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  })

  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bookmatch_orders') || '[]')
    } catch {
      return []
    }
  })

  const cartTotal = cart.reduce(
    (total, book) => total + getBookPrice(book.price),
    0
  )

  const filteredBooks = books.filter((book) => {
    const keyword = searchTerm.toLowerCase()

    return (
      book.title.toLowerCase().includes(keyword) ||
      book.author.toLowerCase().includes(keyword) ||
      book.category.toLowerCase().includes(keyword)
    )
  })

  function toggleWishlist(id) {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  function addToCart(book) {
    setCart((previous) => [...previous, book])
    setSelectedBook(null)
    setActivePage('cart')
  }

  function removeFromCart(index) {
    setCart((previous) => previous.filter((_, i) => i !== index))
  }

  function openCatalog() {
    setSelectedBook(null)
    setActivePage('catalog')
  }

  function handleCustomerChange(event) {
    const { name, value } = event.target

    setCustomer((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function saveOrders(updatedOrders) {
    setOrders(updatedOrders)
    localStorage.setItem(
      'bookmatch_orders',
      JSON.stringify(updatedOrders)
    )
  }

  function handleCheckout(event) {
    event.preventDefault()

    if (cart.length === 0) {
      alert('Keranjang kamu masih kosong!')
      return
    }

    const requiredFields = [
      customer.name,
      customer.phone,
      customer.address,
      customer.city,
      customer.postalCode,
    ]

    if (requiredFields.some((field) => !field.trim())) {
      alert('Mohon lengkapi semua data pengiriman!')
      return
    }

    const newOrder = {
      id: Date.now(),
      items: [...cart],
      total: cartTotal,
      customer: { ...customer },
      date: new Date().toLocaleString('id-ID'),
      paymentStatus: 'Berhasil',
      status: 'Diproses',
    }

    saveOrders([newOrder, ...orders])

    setCart([])
    setCustomer({
      name: '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
    })

    setShowPaymentSuccess(true)
  }

  function updateOrderStatus(orderId, newStatus) {
    const updatedOrders = orders.map((order) =>
      order.id === orderId
        ? { ...order, status: newStatus }
        : order
    )

    saveOrders(updatedOrders)
  }

  function openBook(book) {
    setSelectedBook(book)
    setActivePage('detail')
  }

  function renderBookCard(book) {
    const isFavorite = wishlist.includes(book.id)

    return (
      <article className="book-card" key={book.id}>
        <div
          className="book-cover"
          onClick={() => openBook(book)}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'Enter') openBook(book)
          }}
        >
          <img
            src={book.image}
            alt={`Sampul ${book.title}`}
            onError={(event) => {
              event.currentTarget.style.visibility = 'hidden'
            }}
          />
        </div>

        <button
          className={`wishlist-button ${isFavorite ? 'active' : ''}`}
          onClick={() => toggleWishlist(book.id)}
          aria-label="Tambah ke wishlist"
        >
          {isFavorite ? '♥' : '♡'}
        </button>

        <div className="book-info">
          <p className="book-category">{book.category}</p>
          <h3 onClick={() => openBook(book)}>{book.title}</h3>
          <p className="book-author">{book.author}</p>

          <div className="book-card-bottom">
            <strong>{book.price}</strong>
            <button onClick={() => addToCart(book)}>
              + Keranjang
            </button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="app">
      <header className="main-header">
        <div className="header-container">
          <button
            className="logo"
            onClick={() => {
              setSelectedBook(null)
              setActivePage('home')
            }}
          >
            <span className="logo-icon">B</span>
            <span>Book<span>Match</span></span>
          </button>

          <nav className="main-nav">
            <button
              className={activePage === 'home' ? 'nav-active' : ''}
              onClick={() => {
                setSelectedBook(null)
                setActivePage('home')
              }}
            >
              Beranda
            </button>

            <button
              className={activePage === 'catalog' ? 'nav-active' : ''}
              onClick={openCatalog}
            >
              Katalog
            </button>

            <button
              className={activePage === 'orders' ? 'nav-active' : ''}
              onClick={() => setActivePage('orders')}
            >
              Pesanan Saya
            </button>
          </nav>

          <div className="header-actions">
            <button
              className="header-icon"
              title="Wishlist"
              onClick={() => setActivePage('wishlist')}
            >
              ♡
              {wishlist.length > 0 && (
                <span className="icon-count">{wishlist.length}</span>
              )}
            </button>

            <button
              className="header-icon"
              title="Keranjang"
              onClick={() => setActivePage('cart')}
            >
              🛒
              {cart.length > 0 && (
                <span className="icon-count">{cart.length}</span>
              )}
            </button>

            <button
              className="header-icon profile-icon"
              title="Pesanan Saya"
              onClick={() => setActivePage('orders')}
            >
              ♙
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* BERANDA */}
        {activePage === 'home' && (
          <>
            <section className="hero-section">
              <div className="hero-content">
                <span className="eyebrow">SELAMAT DATANG DI BOOKMATCH</span>
                <h1>
                  Temukan Buku Favoritmu,
                  <span> Mulai Cerita Baru.</span>
                </h1>
                <p>
                  Jelajahi berbagai pilihan buku menarik untuk
                  menemani perjalanan belajar dan kehidupanmu.
                </p>

                <button
                  className="primary-button"
                  onClick={openCatalog}
                >
                  Jelajahi Katalog →
                </button>
              </div>

              <div className="hero-decoration">
                <div className="hero-book hero-book-one">BOOK<br />MATCH</div>
                <div className="hero-book hero-book-two">READ<br />MORE</div>
                <div className="hero-circle">B</div>
              </div>
            </section>

            <section className="content-section">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">PILIHAN UNTUKMU</span>
                  <h2>Buku Pilihan</h2>
                  <p>Temukan bacaan menarik yang mungkin kamu sukai.</p>
                </div>

                <button
                  className="text-button"
                  onClick={openCatalog}
                >
                  Lihat Semua →
                </button>
              </div>

              <div className="book-grid">
                {books.map(renderBookCard)}
              </div>
            </section>
          </>
        )}

        {/* KATALOG */}
        {activePage === 'catalog' && (
          <section className="content-section page-section">
            <div className="page-heading">
              <span className="eyebrow">TEMUKAN BACAAN FAVORITMU</span>
              <h1>Katalog Buku</h1>
              <p>Jelajahi koleksi buku yang tersedia di BookMatch.</p>
            </div>

            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Cari judul, penulis, atau kategori buku..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')}>✕</button>
              )}
            </div>

            {filteredBooks.length > 0 ? (
              <div className="book-grid">
                {filteredBooks.map(renderBookCard)}
              </div>
            ) : (
              <div className="empty-state">
                <h2>Buku Tidak Ditemukan</h2>
                <p>Coba gunakan kata pencarian yang berbeda.</p>
              </div>
            )}
          </section>
        )}

        {/* DETAIL BUKU */}
        {activePage === 'detail' && selectedBook && (
          <section className="content-section page-section">
            <button className="back-button" onClick={openCatalog}>
              ← Kembali ke Katalog
            </button>

            <div className="detail-layout">
              <div className="detail-cover">
                <img
                  src={selectedBook.image}
                  alt={`Sampul ${selectedBook.title}`}
                />
              </div>

              <div className="detail-information">
                <span className="eyebrow">{selectedBook.category}</span>
                <h1>{selectedBook.title}</h1>
                <p className="detail-author">
                  Oleh {selectedBook.author}
                </p>
                <h2 className="detail-price">{selectedBook.price}</h2>

                <p className="detail-description">
                  {selectedBook.description}
                </p>

                <div className="detail-buttons">
                  <button
                    className="primary-button"
                    onClick={() => addToCart(selectedBook)}
                  >
                    Tambahkan ke Keranjang
                  </button>

                  <button
                    className="secondary-button"
                    onClick={() => toggleWishlist(selectedBook.id)}
                  >
                    {wishlist.includes(selectedBook.id)
                      ? '♥ Tersimpan'
                      : '♡ Wishlist'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* WISHLIST */}
        {activePage === 'wishlist' && (
          <section className="content-section page-section">
            <div className="page-heading">
              <span className="eyebrow">BUKU FAVORIT</span>
              <h1>Wishlist Saya</h1>
              <p>Daftar buku yang kamu simpan.</p>
            </div>

            {wishlist.length > 0 ? (
              <div className="book-grid">
                {books
                  .filter((book) => wishlist.includes(book.id))
                  .map(renderBookCard)}
              </div>
            ) : (
              <div className="empty-state">
                <h2>Wishlist Masih Kosong</h2>
                <p>Simpan buku favoritmu agar mudah ditemukan.</p>
                <button className="primary-button" onClick={openCatalog}>
                  Cari Buku
                </button>
              </div>
            )}
          </section>
        )}

        {/* KERANJANG */}
        {activePage === 'cart' && (
          <section className="content-section page-section">
            <div className="page-heading">
              <span className="eyebrow">PESANAN KAMU</span>
              <h1>Keranjang Belanja</h1>
              <p>Periksa kembali buku pilihanmu sebelum checkout.</p>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <h2>Keranjang Kamu Kosong</h2>
                <p>Yuk, temukan buku menarik di katalog BookMatch.</p>
                <button className="primary-button" onClick={openCatalog}>
                  Mulai Belanja
                </button>
              </div>
            ) : (
              <div className="cart-layout">
                <div className="cart-items">
                  {cart.map((book, index) => (
                    <div className="cart-item" key={`${book.id}-${index}`}>
                      <div className="cart-book-cover">
  <img
    src={book.image}
    alt={book.title}
    onError={(event) => {
      console.log('Gambar gagal dimuat:', book.image)
      event.currentTarget.style.display = 'none'
    }}
  />
</div>

                      <div className="cart-item-info">
                        <h3>{book.title}</h3>
                        <p>{book.author}</p>
                        <strong>{book.price}</strong>
                      </div>

                      <button
                        className="remove-button"
                        onClick={() => removeFromCart(index)}
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>

                <aside className="cart-summary">
                  <h2>Ringkasan Belanja</h2>

                  <div className="summary-row">
                    <span>Jumlah Buku</span>
                    <span>{cart.length} buku</span>
                  </div>

                  <div className="summary-row">
                    <span>Subtotal</span>
                    <strong>{formatRupiah(cartTotal)}</strong>
                  </div>

                  <div className="summary-row">
                    <span>Ongkos Kirim</span>
                    <span>Gratis</span>
                  </div>

                  <div className="summary-total">
                    <span>Total</span>
                    <strong>{formatRupiah(cartTotal)}</strong>
                  </div>

                  <button
                    className="primary-button full-button"
                    onClick={() => setActivePage('checkout')}
                  >
                    Lanjut ke Checkout
                  </button>
                </aside>
              </div>
            )}
          </section>
        )}

        {/* CHECKOUT */}
        {activePage === 'checkout' && (
          <section className="content-section page-section">
            <div className="page-heading">
              <span className="eyebrow">LANGKAH TERAKHIR</span>
              <h1>Checkout</h1>
              <p>Lengkapi informasi pengiriman dan konfirmasi pesananmu.</p>
            </div>

            {cart.length === 0 ? (
              <div className="empty-state">
                <h2>Tidak Ada Barang untuk Checkout</h2>
                <button className="primary-button" onClick={openCatalog}>
                  Kembali Belanja
                </button>
              </div>
            ) : (
              <form className="checkout-layout" onSubmit={handleCheckout}>
                <div className="checkout-form">
                  <div className="form-card">
                    <h2>Informasi Pengiriman</h2>

                    <label>Nama Lengkap</label>
                    <input
                      name="name"
                      value={customer.name}
                      onChange={handleCustomerChange}
                      placeholder="Masukkan nama lengkap"
                      required
                    />

                    <label>Nomor Telepon</label>
                    <input
                      name="phone"
                      type="tel"
                      value={customer.phone}
                      onChange={handleCustomerChange}
                      placeholder="Contoh: 081234567890"
                      required
                    />

                    <label>Alamat Lengkap</label>
                    <textarea
                      name="address"
                      value={customer.address}
                      onChange={handleCustomerChange}
                      placeholder="Nama jalan, nomor rumah, dan detail alamat"
                      rows="3"
                      required
                    />

                    <div className="form-row">
                      <div>
                        <label>Kota</label>
                        <input
                          name="city"
                          value={customer.city}
                          onChange={handleCustomerChange}
                          placeholder="Nama kota"
                          required
                        />
                      </div>

                      <div>
                        <label>Kode Pos</label>
                        <input
                          name="postalCode"
                          value={customer.postalCode}
                          onChange={handleCustomerChange}
                          placeholder="Kode pos"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-card">
                    <h2>Metode Pembayaran</h2>

                    <div className="payment-method-selected">
                      <span className="payment-method-icon">✓</span>
                      <div>
                        <strong>Pembayaran Simulasi</strong>
                        <p>
                          Konfirmasi pembayaran untuk menyelesaikan checkout.
                        </p>
                      </div>
                    </div>

                    <p className="simulation-disclaimer">
                      Ini adalah pembayaran simulasi untuk demonstrasi
                      proyek BookMatch. Tidak ada uang sungguhan yang
                      ditransfer atau dipotong.
                    </p>
                  </div>
                </div>

                <aside className="cart-summary checkout-summary">
                  <h2>Ringkasan Pesanan</h2>

                  {cart.map((book, index) => (
                    <div className="summary-book" key={`${book.id}-${index}`}>
                      <span>{book.title}</span>
                      <strong>{book.price}</strong>
                    </div>
                  ))}

                  <div className="summary-row">
                    <span>Ongkos Kirim</span>
                    <span>Gratis</span>
                  </div>

                  <div className="summary-total">
                    <span>Total Pembayaran</span>
                    <strong>{formatRupiah(cartTotal)}</strong>
                  </div>

                  <button
                    type="submit"
                    className="primary-button full-button"
                  >
                    Konfirmasi Pembayaran
                  </button>
                </aside>
              </form>
            )}
          </section>
        )}

        {/* PESANAN SAYA */}
        {activePage === 'orders' && (
          <section className="content-section page-section">
            <div className="page-heading">
              <span className="eyebrow">RIWAYAT TRANSAKSI</span>
              <h1>Pesanan Saya</h1>
              <p>Pantau perkembangan pesanan buku kamu.</p>
            </div>

            {orders.length === 0 ? (
              <div className="empty-state">
                <h2>Belum Ada Pesanan</h2>
                <p>
                  Pesanan kamu akan muncul di sini setelah melakukan checkout.
                </p>
                <button className="primary-button" onClick={openCatalog}>
                  Mulai Belanja
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map((order) => {
                  const status = order.status || 'Diproses'
                  const statusIndex = {
                    Diproses: 1,
                    Dikirim: 2,
                    Selesai: 3,
                  }[status] ?? 1

                  return (
                    <article className="order-card" key={order.id}>
                      <div className="order-header">
                        <div>
                          <span className="order-label">Nomor Pesanan</span>
                          <h3>BM-{order.id}</h3>
                          <p className="order-date">{order.date}</p>
                        </div>

                        <span className={`order-status status-${status.toLowerCase()}`}>
                          {status === 'Diproses'
                            ? 'Sedang Diproses'
                            : status === 'Dikirim'
                              ? 'Sedang Dikirim'
                              : 'Pesanan Selesai'}
                        </span>
                      </div>

                      <div className="payment-status">
                        <span>Pembayaran:</span>
                        <strong>✓ {order.paymentStatus}</strong>
                      </div>

                      <div className="order-products">
                        {order.items.map((book, index) => (
                          <div
                            className="order-product"
                            key={`${book.id}-${index}`}
                          >
                            <div className="order-product-info">
                              <img src={book.image} alt={book.title} />
                              <div>
                                <strong>{book.title}</strong>
                                <p>{book.author}</p>
                              </div>
                            </div>
                            <strong>{book.price}</strong>
                          </div>
                        ))}
                      </div>

                      <div className="order-total">
                        <span>Total Pembayaran</span>
                        <strong>{formatRupiah(order.total)}</strong>
                      </div>

                      <div className="shipping-information">
                        <strong>Alamat Pengiriman</strong>
                        <p>{order.customer.name}</p>
                        <p>{order.customer.phone}</p>
                        <p>
                          {order.customer.address}, {order.customer.city},
                          {order.customer.postalCode}
                        </p>
                      </div>

                      <div className="order-progress">
                        {['Pembayaran', 'Diproses', 'Dikirim', 'Selesai'].map(
                          (step, index) => {
                            const completed = index <= statusIndex

                            return (
                              <div
                                className={`progress-step ${completed ? 'completed' : ''}`}
                                key={step}
                              >
                                <span>{completed ? '✓' : index + 1}</span>
                                <p>{step}</p>
                              </div>
                            )
                          }
                        )}
                      </div>

                      {status === 'Diproses' && (
                        <button
                          className="order-action-button"
                          onClick={() =>
                            updateOrderStatus(order.id, 'Dikirim')
                          }
                        >
                          Simulasikan Pesanan Dikirim
                        </button>
                      )}

                      {status === 'Dikirim' && (
                        <button
                          className="order-action-button"
                          onClick={() =>
                            updateOrderStatus(order.id, 'Selesai')
                          }
                        >
                          Pesanan Diterima
                        </button>
                      )}

                      {status === 'Selesai' && (
                        <div className="order-finished">
                          ✓ Pesanan Selesai. Terima kasih telah berbelanja
                          di BookMatch!
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="main-footer">
        <div className="footer-content">
          <div>
            <div className="logo footer-logo">
              <span className="logo-icon">B</span>
              <span>Book<span>Match</span></span>
            </div>
            <p>Temukan buku favoritmu, mulai cerita baru.</p>
          </div>

         
        </div>
      </footer>

      {/* POP-UP PEMBAYARAN BERHASIL */}
      {showPaymentSuccess && (
        <div className="payment-success-overlay">
          <div
            className="payment-success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-success-title"
          >
            <div className="success-icon">✓</div>

            <h2 id="payment-success-title">
              Pembayaran Berhasil!
            </h2>

            <p>
              Terima kasih telah berbelanja di BookMatch.
              Pesanan kamu berhasil dibuat dan akan segera diproses.
            </p>

            <div className="success-payment-info">
              <span>Status Pembayaran</span>
              <strong>✓ Berhasil</strong>
            </div>

            <button
              className="primary-button full-button"
              onClick={() => {
                setShowPaymentSuccess(false)
                setActivePage('orders')
              }}
            >
              Lihat Pesanan Saya
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
