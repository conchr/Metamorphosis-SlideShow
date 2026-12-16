# Μεταμόρφωση SlideShow 🎡

Slideshow με **3D τροχό φωτογραφιών**, μενού θεμάτων και πεδίο περιγραφής — φτιαγμένο με React + TypeScript + Vite.

## Χαρακτηριστικά

- 🎡 **Τροχός φωτογραφιών**: οι εικόνες τοποθετούνται πάνω σε 3D κύλινδρο και περιστρέφονται ομαλά (αυτόματα ή με drag)
- ☰ **Μενού θεμάτων** (πάνω αριστερά): επιλογή μεταξύ των themes που έχετε δημιουργήσει
- 📝 **Πεδίο περιγραφής** (δεξιά): εμφανίζει αυτόματα τον τίτλο & την περιγραφή της εμπρόσθιας φωτογραφίας
- ✏️ **Editor**: προσθήκη φωτογραφιών (drag & drop), τίτλοι/περιγραφές, διάταξη, προεπισκόπηση και εξαγωγή zip
- ⌨️ **Πληκτρολόγο**: ← / → για πλοήγηση, SPACE για παύση/συνέχεια
- ⛶ **Πλήρης οθόνη** για προβολή

## Τοπική ανάπτυξη

```bash
npm install
npm run dev        # http://localhost:5173
```

## Δημιουργία θεμάτων

Κάθε θέμα είναι ένας φάκελος μέσα στο `public/themes/`:

```
public/themes/
├── index.json          ← κατάλογος: [{ "id": "demo", "title": "Demo Θέμα", "cover": "demo/foto-1.svg" }]
└── demo/
    ├── theme.json      ← { id, title, cover, slides: [{src, title, description}], settings: {speed, direction} }
    └── foto-1.jpg      ← φωτογραφίες (src σχετικά στο φάκελο του θέματος)
```

Εναλλακτικά: χρησιμοποιήστε το **Editor** στην εφαρμογή → «Εξαγωγή Zip» → αποσυμπιέστε το περιεχόμενο σε `public/themes/<όνομα>/` και προσθέστε το theme στον `index.json`.

## Build & Deploy (GitHub Pages)

```bash
npm run build        # παράγει το dist/
```

Το workflow `.github/workflows/deploy.yml` αναπτύσσει αυτόματα στο GitHub Pages σε κάθε push στο `main`:

1. Κάντε push αυτό το project στο https://github.com/conchr/Metamorphosis-SlideShow
2. Στο GitHub: **Settings → Pages → Source: GitHub Actions**
3. URL: `https://conchr.github.io/Metamorphosis-SlideShow/`