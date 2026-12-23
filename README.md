# Chiranjeev Kumar — AI & Full-Stack Engineer Portfolio

[![Live Site](https://img.shields.io/badge/Live-Vercel-000?style=flat&logo=vercel)](https://chiranjeev-ai-engineer.vercel.app)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin)](https://linkedin.com/in/chiranjeev-kumar-07071997)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=flat&logo=github)](https://github.com/chiranjeevbitm)
[![Kaggle](https://img.shields.io/badge/Kaggle-Top%200.5%25-20BEFF?style=flat&logo=kaggle)](https://kaggle.com/chiranjeevbit)

> **Data Science Consultant @ Deloitte** | Production GenAI Specialist | NVIDIA Certified | Dual Master's in AI/ML

---

## About

A modern, responsive portfolio website built with **React + TypeScript + Vite** showcasing my expertise in Production Generative AI, Agentic Systems, and Multi-Agent Architectures. The site features a glassmorphism design language, animated typing effect code blocks, and comprehensive project showcases.

**Live URL:** [https://chiranjeev-ai-engineer.vercel.app](https://chiranjeev-ai-engineer.vercel.app)

---

## Features

### Sections
- **Home** — Animated hero with typewriter code block, LinkedIn stats grid, badges (NVIDIA Certified, Available for Consulting)
- **Experience** — Professional journey timeline (TCS → Soroco → Tredence → Deloitte) with sidebar for Education, Certifications, and Articles
- **Skills** — Categorized skills matrix with progress bars, categorized certifications wall (6 groups), awards, and digital presence metrics
- **Projects** — Filterable one-line project rows with pop-up details, live demos and GitHub repos
- **Footer** — Social links with hover stats, "Last updated" badge, scroll-to-top button

### Three views: Minimal, 3D and Normal
- **Switch** in the navbar (saved in the browser). three.js is loaded only by the views that use it.
- **Minimal:** one quiet page with all the work, and a 3D scene of me at my desk in front of the office.
- **3D:** the full page beside a turntable that shows a realistic model for whatever you are reading (server racks, a supermarket bay, a whiteboard, an AI chip and more). At the top and bottom I am at my desk.
- **Work rows:** in every view, projects are one-line rows. A row opens a pop-up with what it is, how it works, and its links.
- **Live work:** a button in the navbar lists the live GitHub Pages and the latest public repositories.

### The 3D figure
- `src/three/desk/` holds the desk scene. `gestures.ts` lists the fourteen gestures and their order; `developerRig.ts` plays them. Recorded motion covers thinking, stretching and looking around; typing, the trackpad, the coffee and the wave are solved live so the hands meet the objects.
- The other models are built in code in `src/three/Dioramas*.tsx` and lit by a studio HDRI. Only the one on screen is animated.
- Visitors who ask for reduced motion get a still picture. Resolution drops by itself on slower devices.
- Sources and licenses: `public/models/ASSETS.txt` and `public/models/developer.LICENSE.txt`. The face in `src/assets/models/developer.glb` is my own likeness; please don't reuse it.

### UI/UX
- 🌗 Dark/Light mode with smooth theme transitions
- 📱 Fully responsive (mobile-first with clamp() fluid typography)
- 🎯 Touch-optimized (44px minimum tap targets)
- ♿ Accessibility (prefers-reduced-motion support, semantic HTML)
- ✨ Smooth scroll animations with Framer Motion
- 🔝 Floating scroll-to-top button
- 📄 PDF resume download modal

### Technical
- **Framework:** React 19 + TypeScript
- **3D:** three.js + React Three Fiber + drei
- **Build:** Vite 8
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Fonts:** Inter + JetBrains Mono
- **Hosting:** Vercel
- **Theming:** CSS custom properties with class-based dark mode

---

## Project Structure

```
src/
├── components/
│   ├── AIStatusBar.tsx        # Live AI status indicator
│   ├── AnimatedBlobs.tsx      # Background blob animation
│   ├── CodeBlock.tsx          # Typing animation code block
│   ├── Footer.tsx             # Social links, last updated badge
│   ├── Layout.tsx             # Root layout with navbar + resume modal
│   ├── MagneticButton.tsx     # Magnetic hover effect button
│   ├── Navbar.tsx             # Fixed navbar with hamburger menu
│   ├── PageTransition.tsx     # Page transition wrapper
│   ├── ResumeModal.tsx        # PDF resume viewer
│   ├── ScrollToTop.tsx        # Floating ^ scroll-to-top button
│   └── ThemeToggle.tsx        # Dark/light mode toggle
├── context/
│   └── ThemeContext.tsx        # Theme state management
├── data/
│   └── projects.ts            # Projects, GitHub repos, certifications data
├── pages/
│   ├── PortfolioScroll.tsx     # Main scroll container
│   ├── HomeSection.tsx         # Hero + About + Stats
│   ├── ExperienceSection.tsx   # Timeline + sidebar
│   ├── SkillsSection.tsx       # Skills + Certifications + Awards
│   └── ProjectsSection.tsx     # Project rows + GitHub repos
├── App.tsx                    # Router setup
├── index.css                  # Global styles, CSS variables
└── main.tsx                   # Entry point
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/chiranjeevbitm/chiranjeev-ai-engineer.git

# Navigate to project directory
cd chiranjeev-ai-engineer

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build

```bash
npm run build
```

Build output goes to `dist/`. Preview with `npm run preview`.

---

## Customization

### Update Content
- **Projects:** Edit `src/data/projects.ts`
- **Certifications:** Edit `certifications` array in `src/data/projects.ts`
- **Experience:** Edit `timeline` array in `src/pages/ExperienceSection.tsx`
- **Articles:** Edit `articles` array in `src/pages/ExperienceSection.tsx`
- **Stats:** Edit `stats` array in `src/pages/HomeSection.tsx`

### Theme
- Colors defined in `tailwind.config.js`
- CSS variables in `src/index.css`
- Dark mode uses `.dark` class on `html` element

### Social Links
Update profile URLs in:
- `src/components/Footer.tsx` — Footer links
- `src/pages/SkillsSection.tsx` — Digital Presence section
- `src/data/projects.ts` — GitHub/LinkedIn references

---

## Deployment

The site is automatically deployed via **Vercel** on every push to the `main` branch.

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000?style=flat&logo=vercel)](https://chiranjeev-ai-engineer.vercel.app)

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

## Connect

- **LinkedIn:** [linkedin.com/in/chiranjeev-kumar-07071997](https://linkedin.com/in/chiranjeev-kumar-07071997)
- **GitHub:** [github.com/chiranjeevbitm](https://github.com/chiranjeevbitm)
- **Kaggle:** [kaggle.com/chiranjeevbit](https://kaggle.com/chiranjeevbit)
- **Medium:** [medium.com/@chiranjeevkumar47](https://medium.com/@chiranjeevkumar47)