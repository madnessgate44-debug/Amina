# Estimer la somme des décimaux

- **المادة:** Mathématiques (français), Grade 5
- **نوع الدرس:** rule-based
- **ملف المصدر:** `src/data/curriculum/mathFrCurriculum2026.ts`
- **الشكل:** مدخل المنهج كامل كما يقرأه التطبيق (TS object literal)، منسوخ حرفيًا.

> النص تحت هو نفسه اللي التطبيق بيقراه. مفيش تلخيص ومفيش إعادة صياغة.

```ts
{
    u: 1, n: 6, page: 20, pages: '20–21',
    fr: 'Estimer la somme des décimaux', en: 'Estimating decimal sums', ar: 'تقدير مجموع الأعداد العشرية',
    focus: 'Pour estimer une somme de nombres décimaux, on arrondit chaque nombre à la position la plus proche et facile à calculer, puis on additionne les valeurs arrondies. Une estimation n’est pas la réponse exacte : elle sert à vérifier qu’un résultat est plausible. Si 4,7 + 3,2 est estimé à 5 + 3 = 8, un résultat de 79 est manifestement faux.',
    objectives: ['Arrondir des nombres décimaux pour estimer une somme.', 'Distinguer une estimation d’un calcul exact.', 'Utiliser une estimation pour contrôler un résultat.'],
    vocab: [['estimer', 'Calculer une valeur proche, sans chercher l’exactitude.'], ['arrondir', 'Remplacer un nombre par une valeur plus simple et proche.'], ['plausible', 'Qui paraît vraisemblable.']],
    q: 'Pour estimer 6,8 + 2,3, quelle estimation est la plus utile ?',
    options: ['7 + 2 = 9', '6 + 2 = 8', '6,8 + 2,3 = 9,1', '68 + 23 = 91'],
    answer: '7 + 2 = 9',
    why: 'On arrondit chaque nombre à l’unité la plus proche : 6,8 devient 7 et 2,3 devient 2.',
    exampleFr: 'Un cahier coûte 6,8 DT et un stylo 2,3 DT. On estime la dépense à 7 + 2 = 9 DT environ.',
    exampleEn: 'A notebook costs 6.8 and a pen 2.3. The total is about 7 + 2 = 9.',
    exampleAr: 'دفتر بـ٦٫٨ وقلم بـ٢٫٣، فالتقدير ٧ + ٢ = ٩ تقريباً.',
  }
```
