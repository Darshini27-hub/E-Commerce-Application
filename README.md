# ShopEase - E-Commerce Application

A MERN stack online store where customers browse products, add them to the cart, apply coupons, place orders and review what they received. The admin manages categories, products, stock, orders, coupons and customers from a separate admin panel.

## Live Links
- Frontend: https://e-commerce-application-xi-eight.vercel.app
- Backend: https://e-commerce-application-0rtq.onrender.com

## Tech Stack
React (Vite), Tailwind CSS, Axios, Context API, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt

## Features
- Register, login, forgot password, change password, role-based access (guest, customer, admin)
- Search, filter (category, brand, price, in stock), sort and pagination on products
- Cart saved in the database, with warnings when a product is out of stock or inactive
- Checkout with Cash on Delivery or mock online payment, and coupons
- Order tracking with a status timeline, and cancel while pending or confirmed
- Reviews and ratings, allowed only after the product is delivered
- Admin manages categories, products, stock, orders, coupons and customers (block or unblock)
- Admin and customer dashboards, responsive UI

## Run Locally
Backend:
cd server
npm install
Create server/.env (see .env.example), then:
npm run seed
npm run dev

Frontend:
cd client
npm install
Create client/.env with VITE_API_URL=http://localhost:5000/api, then:
npm run dev


## Sample Logins
- Admin: admin@shop.com / Admin@123
- Customer: rahul@shop.com / Customer@123
- Customer: anitha@shop.com / Customer@123

## Sample Coupons
- WELCOME10: 10% off, minimum order Rs. 500, maximum discount Rs. 200
- FLAT100: Rs. 100 off, minimum order Rs. 999
- OLD50: expired, for testing

## Assumptions
- The API path is /api.
- Tax is 5%, shipping is Rs. 50 and free when the amount is Rs. 500 or more.
- A customer can use one coupon only once. Cancelling the order makes the coupon usable again.
- Mock online payment always succeeds unless "Simulate a failed payment" is ticked.
- Products use image URLs or images from the images folder.
- Forgot password has no email service, so the reset link is shown on the page and printed in the server console.
- Validation is done inside each controller.
- Not included: email verification, product variants and image upload.

## Deployment
Database on MongoDB Atlas, backend on Render, frontend on Vercel.
