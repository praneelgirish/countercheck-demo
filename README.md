# ✓ CounterCheck

**Know the right counter before you go.**

CounterCheck helps families with a certificate question in **Bengaluru Urban district** decide whom to contact before travelling. It guides users in **English** or **ಕನ್ನಡ (Kannada)** through voice, typing, or quick-reply buttons—with zero install steps, zero external dependencies, and no personal data stored on the server.

> **Demo Video:** Add your YouTube link here once uploaded → `https://youtu.be/<your-video-id>`

---

## What It Supports

| Certificate Type | Covered Requests |
| --- | --- |
| **Birth** | Extra copies, detail corrections, adding a missing child's name |
| **Death** | Extra copies, detail corrections |
| **Income** | Where to ask about applications (does not determine eligibility) |
| **Caste** | Where to ask about applications (does not determine eligibility) |
| **Residence** | Where to ask about applications (does not determine eligibility) |
| **Agricultural Family Member** | Where to ask about applications (does not determine eligibility) |

---

## Key Features

- **Bilingual Experience (English & ಕನ್ನಡ):** Switch languages at any time from the header.
- **Multiple Input Modes:** Use **microphone** speech input, **type** your question, tap **quick-reply choices**, or click **Try a sample**.
- **Guided Office Routing:** Asks clarifying questions (e.g., missing child's name vs. spelling error, rural vs. urban Bengaluru Urban, or uncertain registration area) and routes to the right office.
- **Follow-up Questions & One-Click Copy:** Ask follow-ups such as *"Can I go on my own?"*, verify the official district source link, and copy the guidance card in one click.
- **Privacy-First by Design:** Typed replies and captions stay in browser memory only and are cleared when the call ends or the page is left.
- **Zero Dependencies:** Runs directly on Node.js LTS with no `npm install`, database, or API key required.

---

## Quick Start

### 1. Run with Node.js (Recommended)
Requires a current patched **Node.js LTS** installation.

```sh
node server.mjs
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080) in Chrome. The local server binds only to loopback (`127.0.0.1`) by default.

### 2. Run with Docker Compose
With Docker Desktop running:

```sh
docker compose up --build
```

Compose also publishes only to loopback.

### 3. Build a Standalone HTML Preview
Generate a self-contained HTML preview (for demo interaction without running the Node server):

```sh
node scripts/build-preview.mjs CounterCheck-Preview.html
```

---

## Try a Walkthrough

1. Select **English** or **ಕನ್ನಡ**, then click **Use microphone** (grant permission if prompted) or **Start call** to type/tap.
2. Click **Try a sample**, or say/type: *"I need to fix the birth certificate."*
3. Clarify that the child's name is missing, confirm it, and choose **Rural area in Bengaluru Urban district** (repeat with a spelling error to see the alternate route).
4. Ask *"Can I go on my own?"* to see what to confirm with the office, then click **Copy** on the guidance card.
5. Start over and try *"I need one more copy"* and select **I’m not sure** for the registration area to see the fallback guidance.

> **Note:** Use fictional requests and leave out real names, certificate numbers, and personal details. Browser, device, permissions, network, and language support affect live microphone speech recognition.

---

## Private Reviewer Mode & Deployment

To protect a review instance with a single read-only `reviewer` login, generate a salted `scrypt` password hash **outside the repository**:

```powershell
$reviewFile = Join-Path $env:USERPROFILE 'countercheck-review.password'
node scripts/create-review-password.mjs "$reviewFile"
$env:COUNTERCHECK_PASSWORD_FILE = $reviewFile
node server.mjs
```

- Rotate the password by generating a fresh hash file and restarting the server.
- For non-loopback access from another device, configure HTTPS/TLS:
  - `COUNTERCHECK_TLS_CERT_FILE` and `COUNTERCHECK_TLS_KEY_FILE`
  - `COUNTERCHECK_PUBLIC_HOST` (valid DNS name)
  - `COUNTERCHECK_HOST` (bind address) and optional `PORT`
- Store all credential/TLS files outside the repository and Docker build context, and only expose non-loopback private instances over HTTPS. See [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) for details.

---

## Verification

Run the built-in test suites, Docker config check, and preview build:

```sh
node --test test/conversation.test.mjs test/security.test.mjs
docker compose config
node scripts/build-preview.mjs CounterCheck-Preview.html
```

---

## Project Structure

```text
CounterCheck/
├── server.mjs                      # CLI entrypoint & env/TLS startup validation
├── src/                            # HTTP server, auth, rate limiting, and routing
├── web/                            # Frontend UI (index.html, app.mjs, conversation.mjs, guidance.json, strings.mjs)
├── scripts/
│   ├── build-preview.mjs           # Generates standalone HTML preview
│   └── create-review-password.mjs  # Generates salted scrypt reviewer password hash
├── test/
│   ├── conversation.test.mjs       # Conversation flow & routing tests
│   └── security.test.mjs           # Server & security control tests
├── Dockerfile
├── docker-compose.yml
└── SECURITY_AUDIT.md
```

---

## Official Reference

Office guidance is recorded in [web/guidance.json](./web/guidance.json), referencing the [Bengaluru Urban district birth certificate page](https://bengaluruurban.nic.in/en/service/birth-certificate/). CounterCheck asks users to confirm branch, fees, documents, and attendance with the relevant office before visiting.
