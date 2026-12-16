/** Μια μεμονωμένη φωτογραφία μέσα σε ένα slideshow. */
export interface Slide {
  /** Διεύθυνση εικόνας (σχετική στο φάκελο του θέματος, μετά την ανάλυση). */
  src: string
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
  slides: Slide[]
  settings?: Partial<ThemeSettings>
}

/** Στοι καταλόγου (index.json) — ελαφρύ metadata για το μενού. */
export interface ThemeMeta {
  id: string
  title: string
  cover?: string
}