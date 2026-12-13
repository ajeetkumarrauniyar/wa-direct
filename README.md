# ⚡ WA Direct — WhatsApp Without Saving Contacts

> Open any WhatsApp chat instantly — no need to save the number in contacts first.

**🔗 Live Demo:** `https://ajeetkumarrauniyar.github.io/wa-direct/`

---

## 😤 Problem

Har baar kisi ko WhatsApp karna ho jiska number saved nahi hai to:

1. Pehle number contacts mein save karo
2. WhatsApp kholo, contact dhundo
3. Chat kholo, message karo

Ya phir browser mein `wa.me/91XXXXXXXXXX` manually type karo — har baar.

---

## ✅ Solution — WA Direct

Number aur customer ka naam daalo → **WhatsApp ready message ke saath khul jata hai.** Bas Send dabao.

Bas. Itna simple.

---

## ✨ Features

- 👤 **Customer name + message template** — naam apne aap message mein lag jata hai; naam khali ho to sirf chat khulti hai
- ✏️ **Editable message** — app mein **Edit** dabao, `{name}` ki jagah customer ka naam aata hai
- 📊 **Google Sheet mein save** (optional) — har customer ka naam, number, kitni baar aaya (Total Visits) aur har visit ki date-time; setup: [apps-script/README.md](apps-script/README.md)
- 📋 **Number kisi bhi format mein** — `+91 98765-43210`, `098765 43210`, ya Paste button
- 📱 **Mobile-first** — numeric keypad automatically open hota hai
- 🌍 **Country code selector** — India, UAE, UK, US + 15 more
- 🕐 **Recent customers** — last 8 naam aur numbers saved (sirf aapke device pe), ek click se reopen
- ⚡ **Instant open** — wa.me link auto-generate + WhatsApp direct launch
- 💾 **Zero install** — ek HTML file, koi dependency nahi
- 🏠 **Home screen add** — app jaisa feel, browser mein kuch type nahi karna

---

## 🚀 Use Kaise Karein

### Option 1 — Direct Browser
Live link kholo → bookmark karo → done!

### Option 2 — Home Screen App (Recommended)

**Android (Chrome):**
1. Link kholo Chrome mein
2. 3 dots menu → **"Add to Home screen"**
3. Home screen pe icon aa jayega ✅

**iPhone (Safari):**
1. Link kholo Safari mein
2. Share button → **"Add to Home Screen"**
3. Done! ✅

---

## 🛠️ Tech Stack

- Pure **HTML + CSS + JavaScript**
- Zero dependencies, zero frameworks
- `localStorage` for recent numbers history
- `wa.me` deep link API for WhatsApp launch

---

## 📁 Project Structure

```
wa-direct/
├── index.html    ← Poora tool isi ek file mein
├── apps-script/  ← Google Sheet ki script aur setup
└── README.md
```

---

## 🔧 Customize Karo

1. `index.html` download karo
2. Default message change karna ho to `DEFAULT_TEMPLATE` edit karo (`{name}` rehne do)
3. Default country change karni ho to `COUNTRIES` list mein apni country sabse upar rakho
4. GitHub pe upload → Pages enable → live!

---

## 📦 Releases

Har version alag se download ho sakta hai: [Releases](https://github.com/ajeetkumarrauniyar/wa-direct/releases)

- **Release 1** — original, sirf number
- **Release 2** — customer name + message template
- **Release 3** — Google Sheet mein save

---

## 📄 License

MIT — Free hai, use karo, share karo, modify karo.

---

<p align="center">Made with ❤️ for anyone tired of saving numbers just to send one WhatsApp message</p>
