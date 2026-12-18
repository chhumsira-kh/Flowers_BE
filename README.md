# FloraGo Backend

Node.js + Express + Sequelize + PostgreSQL backend starter for the FloraGo Telegram Mini App.

## 1. Requirements

- Node.js 20+
- PostgreSQL (Neon online via `DATABASE_URL`, or local PostgreSQL)
- Cloudinary account for image uploads
- A Telegram bot created with [@BotFather](https://t.me/BotFather)
- A public HTTPS URL for Telegram webhook delivery (localhost alone is not sufficient)

## 2. Install and configure

```bash
npm install
```

Copy `.env.example` to `.env` and fill in your Neon `DATABASE_URL`, Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`), a bot token, seller chat/user IDs, and long random secrets.

Run:

```bash
npm run dev
```

The server synchronizes Sequelize models on startup. For production, replace automatic `sync()` with Sequelize migrations.

## 2b. Deploy to Vercel

1. Push this repository to GitHub (or deploy with `npx vercel` / `npx vercel --prod`).
2. Add your `.env` variables (`DATABASE_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`, `FRONTEND_URL`, `JWT_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_SELLER_CHAT_ID`, `TELEGRAM_SELLER_USER_ID`, `TELEGRAM_WEBHOOK_SECRET`, `ADMIN_API_KEY`) in **Vercel Project Settings -> Environment Variables**.
   - `FRONTEND_URL` supports comma-separated origins (e.g. `https://your-frontend.vercel.app,http://localhost:5173`).
3. Ensure your Neon database tables exist by running `npm run db:sync` locally with your Neon `DATABASE_URL` in `.env`.
4. After deploying, register the Telegram webhook with your Vercel domain: `https://YOUR_VERCEL_DOMAIN/api/telegram/webhook`.

## 3. Telegram setup

1. Create your bot with @BotFather and copy its token into `TELEGRAM_BOT_TOKEN`.
2. Open the bot from your personal seller Telegram account and press **Start**.
3. Obtain your seller private `chat.id` and `from.id` from a temporary `getUpdates` response, then set `TELEGRAM_SELLER_CHAT_ID` and `TELEGRAM_SELLER_USER_ID`.
4. Deploy the API to an HTTPS host.
5. Register the webhook:

```bash
curl -X POST https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url":"https://YOUR_API_DOMAIN/api/telegram/webhook","secret_token":"YOUR_TELEGRAM_WEBHOOK_SECRET","allowed_updates":["message"]}'
```

The seller must reply using Telegram's **Reply** action on a FloraGo bot-forwarded order/message. The backend uses the replied-to Telegram message ID to locate the correct conversation.

## 4. Main endpoints

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/auth/telegram` | Telegram initData |
| GET | `/api/auth/me` | JWT |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | `x-admin-key` (JSON or `multipart/form-data` with `image`) |
| PUT | `/api/products/:id` | `x-admin-key` (JSON or `multipart/form-data` with `image`) |
| DELETE | `/api/products/:id` | `x-admin-key` |
| GET | `/api/categories` | Public |
| POST/PUT/DELETE | `/api/categories...` | `x-admin-key` (JSON or `multipart/form-data` with `image`) |
| POST | `/api/upload` | `x-admin-key` (`multipart/form-data` field `image` or `file`) |
| POST | `/api/orders/request` | JWT |
| PATCH | `/api/orders/:id/status` | JWT |
| GET | `/api/chat/conversations` | JWT |
| POST | `/api/chat/conversations` | JWT |
| GET | `/api/chat/conversations/:id/messages` | JWT |
| POST | `/api/chat/conversations/:id/messages` | JWT |
| POST | `/api/telegram/webhook` | Telegram webhook secret |

## 5. Customer order request

Send the current cart product IDs and quantities. The backend looks up authoritative product names and prices in PostgreSQL; it does not trust prices sent by the browser.

```http
POST /api/orders/request
Authorization: Bearer YOUR_JWT
Content-Type: application/json
```

```json
{
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 9, "quantity": 1 }
  ],
  "note": "Please deliver this afternoon."
}
```

The backend creates the order and conversation, sends the order summary to the seller, then forwards each available product image using Telegram `sendPhoto`.

## 6. Mini App authentication

After Telegram opens the Mini App, send the raw `Telegram.WebApp.initData` string to `POST /api/auth/telegram`:

```js
const response = await fetch(`${API_URL}/api/auth/telegram`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ initData: window.Telegram.WebApp.initData })
})
const result = await response.json()
// Store result.token securely for subsequent API calls.
```

Do not send `initDataUnsafe` as proof of identity. The backend validates the signed raw `initData`.

## 7. Customer chat polling

The Mini App can poll:

```http
GET /api/chat/conversations/CONVERSATION_UUID/messages?after_id=LAST_MESSAGE_ID
Authorization: Bearer YOUR_JWT
```

Use a short polling interval while the chat screen is open (for example, 3–5 seconds), and stop polling when the component is unmounted. Seller replies arrive through the Telegram webhook and are saved to the same conversation.

## 8. Important implementation notes

- This starter forwards customer text and order/product photos to the seller. Seller replies are saved for the customer Mini App to fetch; the bot does not DM customers.
- Seller replies must be Telegram replies to a bot-forwarded message. This keeps routing unambiguous. To offer a discount, reply `/discount 175` to the order message. The customer can type `ACCEPT` in the Mini App chat to accept the proposed total. Reply `/confirm` or `/cancel` to the order message to update its status.
- The seller's private chat ID and Telegram user ID must be configured separately.
- The seller must start the bot before the bot can send them messages.
- Configure a public HTTPS webhook URL. For local development, use a secure tunnel.
- The initial admin CRUD uses a shared API key for setup convenience. Replace it with proper admin Telegram/JWT role authorization before production.
- Add rate limiting, request validation, image upload/storage, migrations, logging, and backups before public launch.
- This project intentionally has no payment or checkout gateway. `POST /api/orders/request` creates an order request for negotiation.
