# EventSphere – Advanced Event Management System

Full-stack **Event Booking & Management Platform** built with the MERN stack, featuring smooth scroll-linked animations, role-based portals (`User`, `Organizer`, `Admin`), QR code e-tickets, PDF ticket downloads, Razorpay checkout (with built-in test/demo mode fallback), and real-time analytics.

## Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS, Framer Motion, Lenis Smooth Scroll, Lucide Icons, Axios, React Router DOM
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, QRCode, PDFKit, Nodemailer, Razorpay, Cloudinary
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/eventsphere`)

## Quick Start
1. Ensure MongoDB is running locally on port `27017`.
2. Start backend:
   ```bash
   cd server
   npm run seed   # seeds sample users, organizers, and curated events
   npm run dev
   ```
3. Start frontend:
   ```bash
   cd client
   npm run dev
   ```
4. Open `http://localhost:5173`.
