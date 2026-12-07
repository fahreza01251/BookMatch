
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

const midtransClient = require("midtrans-client");

const app = express();
const PORT = 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
app.use(express.json());

// Pastikan Server Key tersedia
if (!process.env.MIDTRANS_SERVER_KEY) {
  console.error("MIDTRANS_SERVER_KEY belum terbaca dari file .env");
  process.exit(1);
}

// Konfigurasi Midtrans Sandbox
const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
});

// Daftar harga buku
// Harga ditentukan oleh backend agar tidak bisa diubah dari frontend.
const bookPrices = {
  "Atomic Habits": 500,
  "The Psychology of Money": 500,
  "Laut Bercerita": 500,
  "Clean Code": 500,
};

// Halaman utama backend
app.get("/", (req, res) => {
  res.json({
    message: "BookMatch Backend berjalan!",
    payment: "Midtrans Sandbox",
  });
});

// Membuat transaksi pembayaran
app.post("/create-transaction", async (req, res) => {
  try {
    const { customer, cart } = req.body;

    // Validasi keranjang
    if (!Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({
        message: "Keranjang belanja kosong.",
      });
    }

    // Validasi data pelanggan
    if (
      !customer ||
      !customer.name ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.postalCode
    ) {
      return res.status(400).json({
        message: "Data pelanggan belum lengkap.",
      });
    }

    // Siapkan item transaksi
    const items = cart.map((book) => {
      const price = bookPrices[book.title];

      if (!price) {
        throw new Error(`Buku tidak ditemukan: ${book.title}`);
      }

      return {
        id: String(book.id || book.title),
        price,
        quantity: 1,
        name: book.title,
      };
    });

    // Hitung total pembayaran dari harga backend
    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Parameter transaksi Midtrans
    const parameter = {
      transaction_details: {
        order_id: `BOOKMATCH-${Date.now()}`,
        gross_amount: total,
      },

      item_details: items,

      customer_details: {
        first_name: customer.name,
        phone: customer.phone,
        shipping_address: {
          first_name: customer.name,
          phone: customer.phone,
          address: customer.address,
          city: customer.city,
          postal_code: customer.postalCode,
          country_code: "IDN",
        },
      },
    };

    // Kirim transaksi ke Midtrans
    const transaction = await snap.createTransaction(parameter);

    // Kirim token dan URL pembayaran ke frontend
    return res.json({
      success: true,
      token: transaction.token,
      redirectUrl: transaction.redirect_url,
    });
  } catch (error) {
    console.error("Gagal membuat transaksi:", error);

    return res.status(500).json({
      success: false,
      message: "Gagal membuat transaksi.",
      error: error.message,
    });
  }
});

// Jalankan server
app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("BookMatch Backend berhasil aktif!");
  console.log(`URL: http://localhost:${PORT}`);
  console.log("Payment: Midtrans Sandbox");
  console.log("--------------------------------");
});
