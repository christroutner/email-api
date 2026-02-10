# email-api

A simple Express.js REST API for sending contact form emails via Gmail. Built using [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) patterns.

## Overview

This app provides a single REST API endpoint (`POST /contact/email`) that accepts contact form submissions and sends them as emails through Gmail using [Nodemailer](https://nodemailer.com/). It is designed as a drop-in backend replacement for the contact form on [FullStack.cash](https://fullstack.cash).

## Requirements

- Node.js v18+
- A Gmail account with [2-Step Verification](https://support.google.com/accounts/answer/185839) enabled
- A Gmail [App Password](https://support.google.com/accounts/answer/185833)

## Setup

### 1. Install Dependencies

```bash
cd email-api
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and fill in your Gmail credentials:

```bash
cp example.env .env
```

Edit `.env` with your values:

```
PORT=3000
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-char-app-password
```

| Variable | Description |
|----------|-------------|
| `PORT` | Port the server listens on. Defaults to `3000`. |
| `GMAIL_USER` | The Gmail address used to send emails. |
| `GMAIL_APP_PASSWORD` | A 16-character App Password generated from your Google Account. |

#### How to Generate a Gmail App Password

1. Go to your [Google Account](https://myaccount.google.com/).
2. Navigate to **Security** > **2-Step Verification** (must be enabled).
3. At the bottom of the 2-Step Verification page, select **App passwords**.
4. Create a new app password (name it anything, e.g. "email-api").
5. Copy the 16-character password into your `.env` file as `GMAIL_APP_PASSWORD`.

### 3. Start the Server

```bash
npm start
```

You should see:

```
Loading config for this environment: development
Nodemailer adapter started.
Use Cases have been started.
Server started on port 3000
```

## API

### `POST /contact/email`

Send a contact form email.

**Request Body:**

```json
{
  "obj": {
    "name": "John Doe",
    "email": "john@example.com",
    "formMessage": "Hello, I have a question about your project.",
    "subject": "Contact form from FullStack.cash",
    "emailList": ["recipient@gmail.com"],
    "payloadTitle": "placeholder"
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | No | Sender's name |
| `email` | string | Yes | Sender's email address (must be valid format) |
| `formMessage` | string | Yes | The message body |
| `subject` | string | Yes | Email subject line |
| `emailList` | string[] | Yes | Array of recipient email addresses (at least one) |
| `payloadTitle` | string | No | Optional payload title |

**Success Response (200):**

```json
{
  "success": true
}
```

**Error Response (422):**

```json
{
  "success": false,
  "message": "Property 'email' must be a string!"
}
```

### `GET /health`

Health check endpoint.

```json
{
  "status": "ok",
  "service": "email-api",
  "version": "1.0.0"
}
```

### `GET /`

Returns service info and available endpoints.

## Project Structure

This project follows the [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) pattern. Code is organized into four layers:

```
email-api/
  index.js                          # Entry point
  bin/
    server.js                       # Express server setup and middleware
  src/
    entities/
      contact.js                    # Contact domain model with validation
    use-cases/
      index.js                      # Use cases aggregator
      send-email.js                 # Business logic for sending email
    adapters/
      index.js                      # Adapters aggregator
      nodemailer.js                 # Nodemailer/Gmail transport adapter
      wlogger.js                    # Winston logging adapter
    controllers/
      index.js                      # Controllers aggregator
      rest-api/
        index.js                    # REST controllers aggregator
        contact/
          index.js                  # Express router for /contact
          controller.js             # Request/response handling
    config/
      index.js                      # Config loader
      env/
        common.js                   # Shared config (port, Gmail vars, etc.)
        development.js              # Development overrides
        production.js               # Production overrides
```

- **Entities** - Domain models and validation. No dependencies on other layers.
- **Use Cases** - Business logic. Depends on Entities and Adapters.
- **Adapters** - External service integrations (Gmail via Nodemailer, logging). Outputs.
- **Controllers** - REST API routes and request handling. Inputs. Depends on Use Cases and Adapters.

Dependencies flow inward: Controllers > Adapters > Use Cases > Entities. [Dependency injection](https://en.wikipedia.org/wiki/Dependency_injection) is used throughout.

## Important Notes

- **Gmail rewrites the From header.** Regardless of what sender email is passed in the contact form, Gmail will show the email as coming from your `GMAIL_USER` address. The original sender's email is included in the email body.
- **Gmail sending limits.** Gmail allows approximately 500 emails per day for regular accounts. This API is intended for low-volume contact form usage, not bulk email.
- **CORS is enabled** for all origins (`*`), so the API can be called from any frontend domain.
- **Logs** are written to the `logs/` directory with daily rotation (1 MB max, 5 days retention).

## Environment

Set `NODE_ENV` to control the environment:

```bash
NODE_ENV=production npm start
```

## License

MIT
