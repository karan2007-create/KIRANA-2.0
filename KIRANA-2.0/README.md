# 🛒 KIRANA 2.0 - Apna Kirana, Apno Ka Bharosa

**Kirana 2.0** ek digital platform hai jo local kirana (grocery) shops ko customers se jodta hai. Isme customers ghar baithe apne aas-paas ki dukaano se saman order kar sakte hain, shopkeepers apna business manage kar sakte hain, aur admin pure system ko control kar sakta hai.

---

## 🚀 Live Demo / Kaise Chalayein

1. Is repository ko clone karo ya download karo.
2. Kisi bhi code editor (VS Code) me `KIRANA-2.0` folder ko open karo.
3. `index.html` ko browser me open karo (ya Live Server extension use karo).
4. Demo credentials use karke login karo (neeche diye gaye hain).

---

## 🔐 Demo Credentials (Login ke liye)

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` |
| **Customer** | `rahul` | `123456` |
| **Shopkeeper** | `sharma` | `123456` |

---

## ✨ Features (Kya-Kya Hai)

### 👤 Customer Panel (`pages/customer/`)
- **Dashboard**: Aas-paas ki shops, categories, offers.
- **Shopping**: Shops -> Products -> Cart -> Checkout -> Payment.
- **Khata**: Dukaano ke saath udhaar (credit) ka hisaab.
- **Profile & Settings**: Address management, password change, notifications.
- **Support & Reviews**: Ticket raise karna aur dukaano ko review dena.

### 🏪 Shopkeeper Panel (`pages/shopkeeper/`)
- **Dashboard**: Sales, orders, aur revenue ka overview.
- **Inventory**: Products add/edit/delete karna, stock manage karna.
- **Khata**: Customers ka udhaar track karna.
- **Order Management**: Orders accept/reject aur deliver mark karna.
- **Shop Profile**: Dukaan ki details aur timing update karna.

### 🛡️ Admin Panel (`pages/admin/`)
- **Dashboard**: Platform-wide stats (Total shops, customers, pending approvals).
- **Approvals**: Naye shopkeeper applications ko approve/reject karna.
- **User Management**: Customers aur Shopkeepers ko block/suspend karna.
- **Reports**: Revenue, orders, aur shop performance ka analytics.
- **Support**: Customer aur shopkeeper ke tickets resolve karna.

---

## 📁 Folder Structure

```text
KIRANA-2.0/
│
├── index.html                # Landing Page (Entry point)
│
├── pages/
│   ├── auth/                 # Login, Register, OTP, Forgot Password
│   │   ├── login.html
│   │   ├── customer-register.html
│   │   ├── shopkeeper-register.html
│   │   ├── verify-otp.html
│   │   └── forgot-password.html
│   │
│   ├── customer/             # Customer ke saare pages
│   │   ├── dashboard.html, shops.html, cart.html, etc.
│   │
│   ├── shopkeeper/           # Shopkeeper ke saare pages
│   │   ├── dashboard.html, inventory.html, khata.html, etc.
│   │
│   └── admin/                # Admin ke saare pages
│       ├── dashboard.html, reports.html, support.html, etc.
│
├── global/
│   ├── global.css            # Saare pages ki common styling
│   └── global.js             # Common JS helpers (session, toast, etc.)
│
├── assets/
│   ├── logo/                 # Logo aur favicon
│   ├── images/               # General images, empty states
│   ├── products/             # Product photos
│   └── shops/                # Shop photos
│
└── README.md                 # Ye file