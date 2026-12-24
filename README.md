# BooksExchange

[Live demo](https://booksexchange.vercel.app)

BooksExchange is a web application for exchanging physical books. Readers earn points when they pass a book on and can spend those points on a book from any other reader. That means two people can complete an exchange even if only one of them wants a book from the other.

Each physical copy has a **book passport** that records the cities it has visited, its previous readers, and the notes they left behind.

## How an exchange works

1. **List a book.** The app suggests a point value using Google Gemini. If Gemini is unavailable, it uses built-in valuation rules.
2. **Find a book.** Browse listings and use the interactive map to locate nearby community exchange stalls. Readers can also suggest new stalls.
3. **Arrange a handover.** Coordinate the time and place through real-time chat, with typing indicators and read receipts.
4. **Confirm the exchange.** Use a verification code to confirm the handover. If something goes wrong, either reader can open a dispute for review.

Readers can also purchase points through Stripe.

## Project structure

BooksExchange uses TypeScript and npm workspaces to manage three packages.

| Package | Purpose | Main technologies |
| --- | --- | --- |
| [Frontend](apps/frontend/src) | Reader and admin interfaces, maps, and chat | Next.js 16 App Router, React, Tailwind CSS, Leaflet, Zustand, TanStack Query |
| [Backend](apps/backend/src) | API, exchange logic, messaging, and data storage | Node.js, Express, Socket.IO, MongoDB, Mongoose |
| [Shared](packages/shared/src) | Common types for books, users, and exchanges | TypeScript |

## Local development

You'll need Node.js 22, npm, and either a running local MongoDB server or a MongoDB Atlas database. Run the following commands from the repository root.

### 1. Install dependencies and build the shared package

```sh
npm ci
npm run build:shared
```

### 2. Configure the application

Copy the environment templates to create your local configuration files.

```sh
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.local.example apps/frontend/.env.local
```

Set `JWT_SECRET` to a secure, randomly generated value in `apps/backend/.env`.

The default `MONGO_URI` connects to MongoDB on your machine. If you use Atlas, replace it with your connection string.

Keep service credentials in `apps/backend/.env`. Configure the services you plan to use.

| Feature | Service |
| --- | --- |
| Book covers and profile photos | Cloudinary |
| Point purchases | Stripe in test mode |
| Verification and password reset emails | Brevo or SMTP |
| AI-assisted book valuation | Google Gemini (optional) |

### 3. Start the development servers

Start the backend on port 4000 in one terminal.

```sh
npm run dev:backend
```

Open a second terminal and start the frontend.

```sh
npm run dev:frontend
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Run locally with Docker Compose

Create a `.env` file in the repository root. Set `JWT_SECRET` to a fresh signing key and add any service credentials you need. Start the frontend, backend, and MongoDB together.

```sh
docker compose up --build
```

## Production build

Run `npm run build` to compile the shared package, backend, and frontend in order.
