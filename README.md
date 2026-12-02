# Lentera Indonesia Website

Landing page perusahaan Lentera Indonesia yang menaungi 3 layanan: LSI (Statistics), LRA (Research Academy), dan LLC (Learning Center).

## 🚀 Tech Stack

- **Framework**: Astro 4.x + TypeScript
- **Styling**: Tailwind CSS v4
- **3D Visualization**: Three.js
- **Animations**: GSAP
- **State Management**: Nanostores (persistent dark mode)
- **Deployment Ready**: Vercel / Netlify

## 📦 Project Structure

```
lenteraindonesia/
├── src/
│   ├── components/        # Reusable components
│   │   ├── DarkModeToggle.astro
│   │   └── WhatsAppButton.astro
│   ├── layouts/           # Layout templates
│   │   └── BaseLayout.astro
│   ├── pages/             # Routes (index.astro = /)
│   ├── scripts/           # Client-side scripts
│   ├── stores/            # Nanostores (theme.ts)
│   ├── styles/            # Global CSS
│   └── utils/             # Utilities (whatsapp-routing.ts)
├── public/                # Static assets
│   ├── logo.png
│   └── banner.png
└── astro.config.mjs
```

## 🛠️ Development

### Prerequisites
- Node.js >= 18.x
- npm atau pnpm

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```
Server berjalan di `http://localhost:4321`

### Build Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Format Code
```bash
npm run format
```

## ✨ Features

### ✅ Implemented
- Dark mode toggle dengan persistent state (localStorage)
- Dynamic WhatsApp routing berdasarkan parameter `?ref=`
- Responsive design (mobile-first)
- Tailwind CSS dengan custom color palette (gold, obsidian, lsi, lra, llc)
- Typography setup (Inter, Plus Jakarta Sans)
- Component architecture
- Type-safe utilities (TypeScript)

### 🚧 To Be Migrated
- [ ] Three.js 3D hero scene
- [ ] Full hero section dengan interactive elements
- [ ] Service cards (LSI, LRA, LLC) dengan detail lengkap
- [ ] Tab filter system (all/lsi/lra/llc)
- [ ] Contact section dengan Google Maps
- [ ] Footer dengan alamat kantor
- [ ] GSAP scroll animations
- [ ] Mobile navigation drawer
- [ ] SEO meta tags lengkap
- [ ] Structured data (JSON-LD)

## 🎨 Design System

### Colors
- **Gold**: `#D5A72C` (brand primary)
- **Obsidian**: `#07090E` (dark background)
- **LSI**: `#0EA5E9` (cyan/sky blue)
- **LRA**: `#D5A72C` (gold, sama dengan brand)
- **LLC**: `#10B981` (emerald green)

### Typography
- **Heading**: Plus Jakarta Sans (bold, extrabold, black)
- **Body**: Inter (regular, medium, semibold)

### Responsive Breakpoints (Tailwind defaults)
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

## 📱 WhatsApp Routing

Dynamic routing marketing berdasarkan URL parameter:

```
/?ref=ilham  → 6282240900488
/?ref=rendi  → 6288905814308
/?ref=aldi   → 6285647011137
/?ref=tria   → 628892266275
(no ref)     → 628817117771 (default)
```

Implementasi di `src/utils/whatsapp-routing.ts`

## 🌙 Dark Mode

Persistent dark mode dengan Nanostores:
- Auto-detect system preference
- Simpan ke localStorage
- Class-based (`dark` class di `<html>`)
- Smooth transition

Implementasi di:
- `src/stores/theme.ts` (store logic)
- `src/components/DarkModeToggle.astro` (UI component)
- `src/layouts/BaseLayout.astro` (inline script prevent flash)

## 📄 License

Proprietary - Lentera Indonesia

## 👨‍💻 Development Notes

### Migration dari PHP ke Astro
Project ini hasil migration dari `index.php` (vanilla PHP + Tailwind CDN) ke Astro + TypeScript.

**Alasan pilih Astro:**
- Content-first (perfect untuk landing page)
- Zero JS overhead (ship HTML/CSS only untuk non-interactive parts)
- Island architecture (Three.js di-isolate, hydrate only when needed)
- SEO-friendly (static HTML generated)
- Tailwind CSS built-in support
- TypeScript native
- Fast build & dev server

### Maintenance
Untuk update dependencies:
```bash
npm update
```

Check outdated packages:
```bash
npm outdated
```
