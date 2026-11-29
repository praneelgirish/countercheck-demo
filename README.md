# ✓ CounterCheck

**Know the right counter before you go.**

CounterCheck helps families with a certificate question in **Bengaluru Urban district** decide whom to contact before travelling. It guides users in **English** or **ಕನ್ನಡ (Kannada)** through voice, typing, or quick-reply buttons—running 100% in the browser with no backend, no account, and no personal data stored.

- **Live Working Demo:** [https://praneelgirish.github.io/countercheck-demo/](https://praneelgirish.github.io/countercheck-demo/)
- **Demo Video (YouTube):** `https://youtu.be/<your-video-id>` *(replace with your Unlisted YouTube link)*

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

---

## Try the Live Demo

1. Open [https://praneelgirish.github.io/countercheck-demo/](https://praneelgirish.github.io/countercheck-demo/) in Chrome.
2. Select **English** or **ಕನ್ನಡ**, then click **Use microphone** (grant permission if prompted) or **Start call** to type/tap.
3. Click **Try a sample**, or say/type: *"I need to fix the birth certificate."*
4. Clarify that the child's name is missing, confirm it, and choose **Rural area in Bengaluru Urban district** (repeat with a spelling error to see the alternate route).
5. Ask *"Can I go on my own?"* to see what to confirm with the office, then click **Copy** on the guidance card.
6. Start over and try *"I need one more copy"* and select **I’m not sure** for the registration area to see the fallback guidance.

> **Note:** Use fictional requests and leave out real names, certificate numbers, and personal details. Browser, device, permissions, network, and language support affect live microphone speech recognition.

---

## Run Locally

Because this repository hosts the static browser app, you can serve it locally with any static HTTP server:

```sh
npx serve .
```

Or with Python:

```sh
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## Repository Contents

```text
countercheck-demo/
├── index.html          # Main CounterCheck UI
├── style.css           # Responsive styling
├── app.mjs             # UI state, speech, and interaction controller
├── conversation.mjs    # Guided triage & follow-up conversation engine
├── guidance.json       # Bengaluru Urban office routing data
├── speech.mjs          # Web Speech API voice input/output helpers
├── strings.mjs         # Bilingual English & ಕನ್ನಡ copy
└── README.md
```

---

## Official Reference

Office guidance is recorded in [guidance.json](./guidance.json), referencing the [Bengaluru Urban district birth certificate page](https://bengaluruurban.nic.in/en/service/birth-certificate/). CounterCheck asks users to confirm branch, fees, documents, and attendance with the relevant office before visiting.
