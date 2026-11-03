import { QURAN_SURAHS } from '../constants/quranData';

export function calculateTotalJuz(setoranList: Array<{ surah?: string; ayat?: string } | null | undefined>): number {
  let totalJuz = 0.0;

  const uniqueFullJuzs = new Set<string>();
  const memorizedPagesByJuz = new Map<string, Set<number>>();
  const memorizedVersesBySurah = new Map<string, Set<number>>();

  for (const item of setoranList) {
    if (!item) continue;
    const surah = (item.surah || '').trim();
    const ayat = (item.ayat || '').trim();

    if (surah.startsWith('Juz')) {
      if (ayat === 'Seluruh Juz') {
        uniqueFullJuzs.add(surah);
      } else {
        const cleanAyat = ayat.replace(/[^\d-]/g, '');
        const parts = cleanAyat.split('-');
        if (parts.length === 2) {
          const startPage = parseInt(parts[0], 10);
          const endPage = parseInt(parts[1], 10);
          if (!isNaN(startPage) && !isNaN(endPage) && endPage >= startPage) {
            if (!memorizedPagesByJuz.has(surah)) {
              memorizedPagesByJuz.set(surah, new Set());
            }
            const pageSet = memorizedPagesByJuz.get(surah)!;
            for (let p = startPage; p <= endPage; p++) {
              pageSet.add(p);
            }
          }
        }
      }
    } else {
      const cleanAyat = ayat.replace(/[^\d-]/g, '');
      const parts = cleanAyat.split('-');
      let start = 1;
      let end = 0;
      if (parts.length === 2) {
        start = parseInt(parts[0], 10) || 1;
        end = parseInt(parts[1], 10) || 0;
      } else if (parts.length === 1) {
        const val = parseInt(parts[0], 10);
        if (!isNaN(val)) {
          start = val;
          end = val;
        }
      }

      if (start > 0 && end >= start) {
        if (!memorizedVersesBySurah.has(surah)) {
          memorizedVersesBySurah.set(surah, new Set());
        }
        const verseSet = memorizedVersesBySurah.get(surah)!;
        let maxVerses = 286;
        const surahInfo = QURAN_SURAHS.find(
          (s) => s.name.toLowerCase() === surah.toLowerCase()
        );
        if (surahInfo) {
          maxVerses = surahInfo.verses;
        }

        const actualEnd = end > maxVerses ? maxVerses : end;
        for (let v = start; v <= actualEnd; v++) {
          verseSet.add(v);
        }
      }
    }
  }

  totalJuz += uniqueFullJuzs.size;

  memorizedPagesByJuz.forEach((pages, juz) => {
    if (!uniqueFullJuzs.has(juz)) {
      const count = pages.size > 20 ? 20 : pages.size;
      totalJuz += count / 20.0;
    }
  });

  memorizedVersesBySurah.forEach((verses, surahName) => {
    let totalVerses = 0;
    const surahInfo = QURAN_SURAHS.find(
      (s) => s.name.toLowerCase() === surahName.toLowerCase()
    );
    if (surahInfo) {
      totalVerses = surahInfo.verses;
    }

    if (totalVerses > 0) {
      const count = verses.size > totalVerses ? totalVerses : verses.size;
      totalJuz += count * (30.0 / 6236.0);
    }
  });

  if (totalJuz > 30.0) totalJuz = 30.0;
  return Number(totalJuz.toFixed(2));
}

