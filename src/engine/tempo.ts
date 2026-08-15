export function getTempoMarking(bpm: number): string {
  if (bpm < 60) return "Largo";
  if (bpm < 72) return "Adagio";
  if (bpm < 96) return "Andante";
  if (bpm < 120) return "Moderato";
  if (bpm < 168) return "Allegro";
  if (bpm < 200) return "Presto";
  return "Prestissimo";
}
