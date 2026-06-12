# OrderCam Testing Guide

## Before You Start

### Start the backend
```
cd backend
npm run dev
```
You should see:
```
Firebase Admin initialized
OrderCam API running on http://localhost:3000
MongoDB connected
```

### Start the frontend
```
cd frontend
ionic serve
```
Open the app at **http://localhost:8100**

---

## Reset Everything (Fresh Start)

Run these two commands from the `backend` folder whenever you want to wipe all data and start over:

```
node reset-db.js
node seed-admin.js
```

- `reset-db.js` — deletes all MongoDB data AND all Firebase Auth accounts
- `seed-admin.js` — creates the admin account (must run AFTER reset-db.js)

---

## Accounts to Create

You need **3 accounts** for full testing. Create them in this order:

### Account 1 — Admin (already created by seed-admin.js)
| Field | Value |
|-------|-------|
| Email | admin@ordercam.com |
| Password | Admin1234! |

No registration needed — this was created by the seed script.

### Account 2 — Business Owner
1. Go to **http://localhost:8100**
2. Tap **Register**
3. Fill in:
   - First Name: `Restaurant`
   - Last Name: `Owner`
   - Email: `owner@test.com`
   - Password: `Test1234!`
4. Select role: **Business**
5. Tap **Sign Up**
6. You will be taken to **Business Setup** — fill in:
   - Business Name: `Test Restaurant`
   - Category: `African`
   - City: `Yaounde`
   - Address: `123 Test Street` (optional)
7. Tap **Create Business**
8. You will land on the **Business Dashboard**

> **Important**: The business is not visible to customers yet. An admin must approve it first (Step 3 below).

### Account 3 — Customer
1. Log out of the business account
2. Tap **Register**
3. Fill in:
   - First Name: `Test`
   - Last Name: `Customer`
   - Email: `customer@test.com`
   - Password: `Test1234!`
4. Leave role as **Customer** (default)
5. Tap **Sign Up**
6. You will land on the **Home** page

---

## Step 1 — Admin: Approve the Business

1. Log out of customer account
2. Log in as **admin@ordercam.com** / `Admin1234!`
3. You will be redirected to the **Admin Dashboard**
4. Tap **Businesses**
5. Find `Test Restaurant` — tap the **checkmark (✓) button** to approve it
6. You should see a green "Business approved" toast

> Until the business is approved, it won't appear on the home page and customers cannot place orders.

---

## Step 2 — Business Owner: Add Meals

1. Log out of admin
2. Log in as **owner@test.com** / `Test1234!`
3. You land on the **Business Dashboard**
4. Tap **Menu**
5. Tap the **+ Add Meal** button
6. Fill in:
   - Name: `Jollof Rice`
   - Price: `2500`
   - Category: `African`
   - Description: `Classic West African rice dish` (optional)
7. Tap **Save**
8. Add a second meal:
   - Name: `Grilled Chicken`
   - Price: `3500`
   - Category: `Chicken`
9. You should now see 2 meals in the menu list

---

## Step 3 — Customer: Browse and Place an Order

1. Log out of business account
2. Log in as **customer@test.com** / `Test1234!`
3. You land on the **Home** page — you should see **Test Restaurant** in the list
4. Tap on **Test Restaurant**
5. You see the business detail page with meals
6. Tap **Add to Cart** on `Jollof Rice`
7. Tap **Add to Cart** on `Grilled Chicken`
8. Tap the **cart icon** at the top right
9. On the Cart page:
   - Delivery Address: `456 Customer Street`
   - Note: `Extra spicy please` (optional)
10. Tap **Place Order**
11. You will be taken to the **Order Tracking** page — status shows **Order placed**

---

## Step 4 — Customer: Pay for the Order

1. From the Order Tracking page, tap **Pay**
2. On the Payment page:
   - Select method: **MTN MoMo** or **Orange Money**
   - Phone: `237670000000`
3. Tap **Pay Now**
4. Payment is created with status **Processing** (this is a sandbox — no real money moved)
5. Go back to the tracking page

---

## Step 5 — Business Owner: Process the Order

1. Log out of customer
2. Log in as **owner@test.com** / `Test1234!`
3. Tap **Orders** on the dashboard
4. You should see the order from the customer
5. Tap on the order
6. Tap **Confirm** → status becomes **Confirmed**
7. Tap **Preparing** → status becomes **Preparing**
8. Tap **Ready** → status becomes **Ready**
9. Tap **Delivered** → status becomes **Delivered**

---

## Step 6 — Business Owner: Confirm Payment

1. From the Business Dashboard, tap **Payments**
2. You will see the payment from the customer (status: **Processing**)
3. Tap **Confirm Payment**
4. Status becomes **Paid**

---

## Step 7 — Customer: Leave a Review

> A review can only be submitted after the order status is **Delivered**.

1. Log out of business account
2. Log in as **customer@test.com** / `Test1234!`
3. Go to **Profile** → scroll down to **Recent Orders**
4. Tap the delivered order — you will be taken to the Order Tracking page
5. Tap **Leave a Review**
6. Select a star rating (1–5)
7. Write a comment: `Great food, fast delivery!`
8. Tap **Submit**
9. Go back to **Test Restaurant** on the home page — tap **Reviews** to see your review

---

## Step 8 — Admin: Check Analytics

1. Log out of customer
2. Log in as **admin@ordercam.com** / `Admin1234!`
3. The Admin Dashboard shows:
   - Total users
   - Total approved businesses
   - Pending businesses
   - Total orders
   - Total revenue
4. Tap **Users** to see all registered accounts
5. Tap **Businesses** to manage approvals

---

## Quick Reference

| Role | Email | Password | Landing Page |
|------|-------|----------|-------------|
| Admin | admin@ordercam.com | Admin1234! | /admin-dashboard |
| Business | owner@test.com | Test1234! | /biz-dashboard |
| Customer | customer@test.com | Test1234! | /home |

### Order Status Flow
```
pending → confirmed → preparing → ready → delivered
```
Only the business owner can advance the status. The customer can cancel only while status is `pending` or `confirmed`.

### Payment Status Flow
```
processing → paid
```
Payment starts as `processing` when initiated by the customer.
The business owner confirms it manually from the Payments page.

### Important Rules
- A business **must be approved** by admin before customers can see or order from it
- Reviews can **only be written after** the order is marked **delivered**
- You can only add meals from **one business at a time** to your cart
- The payment system is a **sandbox** — no real transactions occur

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "An account with this email already exists" | Run `node reset-db.js` then `node seed-admin.js` in the backend folder |
| "Failed to create business" | Log out, log back in as the business account, then retry |
| Business not showing on home page | Admin has not approved it yet — log in as admin and approve |
| "Order must be delivered before you can leave a review" | Business owner must mark the order as Delivered first |
| Frontend won't build (TypeScript error) | Make sure you have the latest code — the profile.page.ts fix is already applied |
| Login goes to wrong page | Already fixed — admin goes to admin-dashboard, business goes to biz-dashboard |
