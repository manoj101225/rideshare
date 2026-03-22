# 🌿 TiRideshare

A full-featured ride-hailing web app with **Customer** and **Rider** flows, live map tracking, fare calculation, and trip management — built with React.

---

## 🚀 How to Run in VSCode

### Step 1 — Open the folder
```
File → Open Folder → select the `tirideshare` folder
```

### Step 2 — Open the terminal in VSCode
```
Terminal → New Terminal   (or press Ctrl + `)
```

### Step 3 — Install dependencies
```bash
npm install
```
> This takes 1–2 minutes the first time.

### Step 4 — Start the app
```bash
npm start
```

The app will open automatically at **http://localhost:3000**

---

## 🔑 How to Login

The app accepts **any Gmail address** — no pre-set accounts needed.

| Field    | Value                                  |
|----------|----------------------------------------|
| Name     | Your name (e.g. Arjun Sharma)          |
| Email    | Any Gmail (e.g. yourname@gmail.com)    |
| Password | Any password (minimum 4 characters)    |

Choose **Customer** or **Rider** tab and sign in.

---

## ✨ Features

### 👤 Customer
- Select pickup & drop from 10 Hyderabad locations
- 4 ride types: Mini 🚗, Sedan 🚙, SUV 🚐, Auto 🛺
- Real distance-based fare calculation
- Live animated map showing driver location
- Phases: Searching → Matched → Arriving → On Trip → Done
- Trip history

### 🚗 Rider
- Go Online / Go Offline toggle
- Automatic trip requests appear every few seconds
- Accept or Decline trips
- Live map animation (to pickup, then to destination)
- Earnings tracker, trip counter, rating display
- Trip history

---

## 🗂 Project Structure

```
tirideshare/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── AuthScreen.jsx   ← Login page
│   │   ├── Navbar.jsx       ← Top navigation bar
│   │   ├── MapView.jsx      ← SVG map with live pins
│   │   ├── CustomerApp.jsx  ← Customer booking flow
│   │   └── RiderApp.jsx     ← Rider dashboard
│   ├── data.js              ← Locations, ride types, helpers
│   ├── App.js               ← Root component
│   ├── index.js             ← Entry point
│   └── index.css            ← Global styles
├── package.json
└── README.md
```

---

## 🛠 Requirements

- **Node.js** v16 or higher — [Download here](https://nodejs.org)
- **npm** (comes with Node.js)

Check your version:
```bash
node --version
npm --version
```

---

## 🎨 Design

- **Color theme:** Green & White (classic, professional)
- **Fonts:** Playfair Display (headings) + Outfit (body)
- **Map:** Custom SVG with Hyderabad coordinates, animated vehicle marker
