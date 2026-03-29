# Amazon Clone E-Commerce Application

A fully functional, modern Amazon clone with a hybrid shopping cart, persistent wishlist, and full user authentication.

## ✨ Features

- **User Authentication**: Secure login/logout with a custom demo flow and persistent sessions.
- **Hybrid Shopping Cart**: Seamless integration of local backend products and external **Fake Store API** items. 
- **Persistent Wishlist**: Save items from both local and external sources, preserved via browser LocalStorage.
- **Dynamic Homepage**: Modern, responsive UI with categorized product sections and trending lists.
- **Checkout Process**: Feature-complete checkout flow with payment placeholder forms and order confirmation.
- **Persistent Orders**: Orders placed while the backend is offline are preserved in a local fallback array and automatically merged with your official PostgreSQL history.
- **Customer Reviews**: Detailed, Amazon-style product review sections with dynamic star ratings.
- **Real-Time Notification**: Order status and confirmation email simulation.

## 🚀 Tech Stack

- **Frontend**: Vite, React, Tailwind CSS, Lucide Icons.
- **Backend**: Encore (Go/TypeScript based backend framework).
- **Database**: PostgreSQL (managed via Encore's internal migrations).
- **External API**: [Fake Store API](https://fakestoreapi.com/) for additional product variety.

## 🛠️ Getting Started

### Prerequisites

- `Node.js` (for frontend and package management).
- `Encore CLI` (for backend development).
- `Git` (for version control).

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### 2. Backend Setup
```bash
cd backend
encore run
```
The backend server should start at `http://localhost:4000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend should start at `http://localhost:5173`.

## 📦 Deployment

This project is built to be easily deployable via the **Encore Cloud Platform** or as a Dockerized container.

- **Encore Cloud**: Simply connect your repository via the Encore dashboard for automatic CI/CD.
- **Self-Hosting**: Use `encore build docker` to generate a production-ready container image.

## 📝 License

This project is open-source and available under the MIT License.
