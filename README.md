# Expense Tracker App

A modern and intuitive **Expense & Budget Management** mobile application built with **Expo (React Native) + TypeScript** and backed by **Firebase Cloud Firestore**.  
This app helps users manage their **expenses, incomes, wallets, and budgets** with real-time synchronization, charts, currency conversion, dark mode, and more.

---

## ✨ Features

| Category                   | Features                                                |
| -------------------------- | ------------------------------------------------------- |
| 🔐 **Authentication**      | Firebase Auth (Email/Password), Persistent Login        |
| 👤 **Profile**             | Profile management + Image upload (Cloudinary)          |
| 👛 **Wallets**             | Multi-wallet support, Create/Update/Delete wallets      |
| 💸 **Transactions**        | Create, update, delete transactions with categories     |
| 📊 **Statistics**          | Bar + Pie charts, Weekly/Monthly/Yearly summaries       |
| 🏦 **Budgeting**           | Create budgets, track usage, status indicators + alerts |
| 🌎 **Currency Conversion** | Real-time conversion using a free REST API              |
| 📍 **Location Tagging**    | Attaches transaction location (Expo Location)           |
| 🌙 **Themes**              | Dark / Light mode via Theme Context                     |
| 🔍 **Search**              | Global search for categories & transactions             |
| 🖼️ **File Uploads**        | Upload receipts / profile pictures (Cloudinary)         |

> **Note:** Push notifications require development builds (not Expo Go) due to Expo SDK limitations.  
> (See: https://expo.fyi/dev-client)

---

## 🏗️ Tech Stack

- **Expo + React Native**
- **TypeScript**
- **Firebase Cloud Firestore**
- **Expo Router**
- **Expo Image Picker**
- **React Native Gifted Charts**
- **Cloudinary Image Upload**
- **Axios (Currency API)**

---

## 📁 Project Structure Overview

```plaintext
app/
 ├─ (auth)/              # Login, Register, Welcome
 ├─ (tabs)/              # Home, Wallets, Budgets, Statistics, Profile
 ├─ (modals)/            # Add/Edit Transaction, Wallet, Profile, Category, etc.
 └─ _layout.tsx

components/              # Reusable UI Components
contexts/                # Auth, Currency, Theme Contexts
services/                # Firebase CRUD + REST API calls
hooks/                   # Currency conversion + Data retrieval hooks
utils/                   # Formatting, Chart Helpers, Theme Helpers
config/firebase.ts       # Firebase Setup

🔥 Firebase Setup

Create a Firebase project → Enable Authentication + Firestore →
Update the Firebase config in:

config/firebase.ts

🚀 Running the App
npm install
npx expo start --tunnel


To use file uploads + notifications, switch to a development build:

npx expo prebuild
npx expo run:android

🎯 Roadmap

Cloud Backup & Export CSV

Custom Categories with Icons

AI-powered Auto Categorization (Future Improvement)
```
