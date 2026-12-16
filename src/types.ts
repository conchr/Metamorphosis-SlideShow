/** Μια μεμονωμένη φωτογραφία/βίντεο μέσα σε ένα slideshow. */
export interface Slide {
  /** Διεύθυνση αρχείου (σχετική στο φάκελο του θέματος, μετά την ανάλυση). */
  src: string
  /** Είδος δείκτη: φωτογραφία (προεπιλογή) ή βίντεο. */
  type?: 'photo' | 'video'
  title?: string
  description?: string
}

/** Ρυθμίσεις αναπαραγωγής ενός θέματος. */
export interface ThemeSettings {
  /** Βαθμοί περιστροφής ανά δευτερόλεπτο. */
  speed: number
  /** Κατεύθυνση: 1 = ρολόι, -1 = αντίστροφα. */
  direction: 1 | -1
}

/** Ένα πλήρες θέμα slideshow (φορτωμένο στη μνήμη). */
export interface Theme {
  id: string
  title: string
  cover?: string
  /** Μουσικό playlist (background) — πολλαπλά τραγούδια. */
  music?: string[]
  slides: Slide[]
  settings?: Partial<ThemeSettings>
}

/** Στοι καταλόγου (index.json) — ελαφρύ metadata για το μενού. */
export interface ThemeMeta {
  id: string
  title: string
  cover?: string
  /** Πλήθος slides (διαθέσιμο μόνο στη desktop βιβλιοθήκη). */
  slideCount?: number
}