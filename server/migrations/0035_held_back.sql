-- rueder: Was die Grenze je Tag von einem Feed zuletzt zurueckhielt
--
-- Ein Feed bringt am Tag hoechstens feeds::MAX_NEW_PER_DAY neue Artikel
-- (src/feeds.rs). Hielt ein Abruf welche zurueck, stehen hier ihre Zahl und
-- der Zeitpunkt, damit die Info zum Feed es zeigt. NULL, solange es nie
-- vorkam.

ALTER TABLE feeds
    ADD COLUMN held_back integer CHECK (held_back > 0),
    ADD COLUMN held_back_at timestamptz,
    ADD CONSTRAINT feeds_held_back_both CHECK ((held_back IS NULL) = (held_back_at IS NULL));
