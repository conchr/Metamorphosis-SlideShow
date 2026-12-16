# Μεταμόρφωση SlideShow 🎡

Slideshow με φωτογραφίες, **βίντεο, μουσική** και εφέ μετάβασης — desktop εφαρμογή Windows (Electron) με **Export HTML** για αναπαραγωγή σε οποιονδήποτε browser (Windows/Android).

## 🖥 Desktop (Electron) — η κύρια εφαρμογή

```bash
npm install
npm run desktop        # χτίζει + ανοίγει την εφαρμογή Windows
```

Στη desktop έκδοση:
- **📁 Νέο slideshow**: επιλέξτε φωτογραφίες + μουσική + βίντεο από οποιονδήποτε φάκελο — δημιουργείται αυτόματα slideshow (η μουσική παίζει σε looping)
- **☰ Μενού**: βιβλιοθήκη όλων των slideshow σας (αποθηκεύονται στα δεδομένα της εφαρμογής)
- **🌐 Export HTML**: εξαγωγή αυτόνομου πακέτου (βλέπε παρακάτω)
- Όλα όσα είχαμε στο web: 8+1 εφέ μετάβασης, ταχύτητα autoplay, περιγραφές, πλήρης οθόνη

## 🌐 Export HTML — για κάθε browser

Πατήστε **🌐 Export HTML** και επιλέξτε φάκελο προορισμού. Δημιουργείται:

```
<show-id>/
├── index.html   ← αυτόνομο (JS/CSS/δεδομένα inline)
└── media/       ← φωτογραφίες, βίντεο, μουσική
```

- **Windows**: διπλό κλικ στο `index.html` → ανοίγει στον browser
- **Android**: αντιγράψτε τον φάκελο (USB/cloud) → ανοίξτε το `index.html` με Chrome
- Δουλεύει **100% εκτός σύνδεσης** — ιδανικό για κοινή χρήση (σε zip μέσω messenger/email)

## 🌍 Web έκδοση

```bash
npm run dev          # http://localhost:5173 (development)
npm run build        # production build στο dist/
```

Τα themes της web έκδοσης ζουν στο `public/themes/` (demo + MA Christmas).

## Πλοήγηση

| Ενέργεια | Αποτέλεσμα |
|---|---|
| Κλικ στη φωτογραφία | Επόμενη |
| Σύρσιμο αριστερά/δεξιά | Επόμενη / Προηγούμενη |
| Βελάκια ← → | Προηγούμενη / Επόμενη |
| SPACE | Παύση/συνέχεια autoplay |
| ▶ + slider | Αυτόματη αναπαραγωγή (1-15 δ/φωτο) |

## Δομή project

```
├── electron/
│   ├── main.cjs       # παράθυρο, βιβλιοθήκη project, Export HTML
│   └── preload.cjs    # ασφαλής γέφυρα IPC (window.desktop)
├── src/
│   ├── components/    # PhotoStage, Controls, ThemesMenu, Editor...
│   ├── transitions.ts # εφέ μετάβασης
│   └── theme-loader.ts# φόρτωση θεμάτων / window.__SHOW__
└── public/themes/     # themes της web έκδοσης
```