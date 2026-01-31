# Backend (Express)

This backend uses Express, MongoDB, and JWT auth stored as HTTP-only cookies.

## Setup

1. Create a `.env` file with the following variables:

```
MONGO_URI=mongodb://127.0.0.1:27017/esarbank
JWT_SECRET=your-secret
PORT=5000
FRONTEND_URL=http://localhost:3000
```

2. Install dependencies and run:

```powershell
cd backend
npm install
npm run dev
```

By default the backend will run on `http://localhost:5000` and CORS will allow `FRONTEND_URL`.
