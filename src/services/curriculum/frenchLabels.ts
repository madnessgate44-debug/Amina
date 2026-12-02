export const UNIT_NAME_FR: Record<string, string> = {
  "Unit 1: Discovering Identity & Heritage": "Unité 1 : Découvrir son identité et son patrimoine",
  "Unit 2: Relationships with Others": "Unité 2 : Relations avec les autres",
  "Unit 3: Habits & Inspirations": "Unité 3 : Habitudes et inspirations",
  "Unit 1: Decimals Place Value & Operations": "Unité 1 : Valeur de position des décimaux et opérations",
  "Unit 2: Relations Between Numbers": "Unité 2 : Relations entre les nombres",
  "Unit 3: Multiplication with Whole Numbers": "Unité 3 : Multiplication avec des nombres entiers",
  "Unit 6: Numerical Expressions & Patterns": "Unité 6 : Expressions numériques et suites",
  "Unit 1: Energy & Relationships in Living Systems": "Unité 1 : Énergie et relations dans les systèmes vivants",
  "Unit 1: Welcome & Introductions": "Unité 1 : Bienvenue et présentations",
  "Unit 2: In My Classroom & School": "Unité 2 : Dans ma classe et mon école",
  "Unit 3: My Activities & Schedule": "Unité 3 : Mes activités et mon emploi du temps",
  "Unit 1: Decimals Place Value & Calculation": "Unité 1 : Valeur de position et calcul avec des décimaux",
  "Unit 2: Fractions & Arithmetic Operations": "Unité 2 : Fractions et opérations arithmétiques",
  "Unit 5: Multiplication & Division with Decimals": "Unité 5 : Multiplication et division avec des décimaux",
  "Unit 1: Food, Nature, and Culture": "Unité 1 : Alimentation, nature et culture",
  "Unit 2: My Healthy Body": "Unité 2 : Mon corps en bonne santé",
  "Unit 3: When Nature Changes": "Unité 3 : Quand la nature change",
  "Unit 4: My Community": "Unité 4 : Ma communauté",
  "Unit 5: Our World, Our Resources": "Unité 5 : Notre monde, nos ressources",
  "Unit 6: The Talking Earth": "Unité 6 : La Terre qui parle",
  "Unit 1: Our Nile is a trust": "Unité 1 : Notre Nil est un dépôt précieux",
  "Unit 2: The art of communication": "Unité 2 : L'art de communiquer",
  "Unit 3: The beauty of difference": "Unité 3 : La beauté de la différence",
  "Unit 1: Decimal place value and calculation": "Unité 1 : Valeur de position décimale et calcul",
  "Unit 2: Relationships between numbers": "Unité 2 : Relations entre nombres",
  "Unit 3: Multiplication with whole numbers": "Unité 3 : Multiplication par des nombres entiers",
  "Unit 4: Division with whole numbers": "Unité 4 : Division par des nombres entiers",
  "Unit 5: Multiplication and division with decimals": "Unité 5 : Multiplication et division par des nombres décimaux",
  "Unit 6: Numerical expressions and patterns": "Unité 6 : Expressions numériques et motifs",
  "Chapter 1": "Chapitre 1",
  "Chapter 2": "Chapitre 2",
  "Chapter 3": "Chapitre 3",
  "Chapter 4": "Chapitre 4",
  "Chapter 5": "Chapitre 5",
  "Chapter 6": "Chapitre 6",
  "Chapter 7": "Chapitre 7",
  "Chapter 8": "Chapitre 8",
  "Chapter 9": "Chapitre 9",
  "Unit 1: Energy Relationships in Ecosystems": "Unité 1 : Relations énergétiques dans les écosystèmes",
  "Unit 2: Matter & Particles in Our World": "Unité 2 : Matière et particules dans notre monde",
  "Unit 1: Natural Features of Egypt": "Unité 1 : Caractéristiques naturelles de l'Égypte",
  "Unit 2: Resources & Development in Egypt": "Unité 2 : Ressources et développement en Égypte",
  "Unit 1: Egypt — A Distinct Location and Varied Nature": "Unité 1 : L'Égypte — Une situation particulière et une nature variée",
  "Unit 2: Ancient Egyptian Civilisation": "Unité 2 : Civilisation de l'Égypte antique",
  "Unit 3: The Treasures of Egypt": "Unité 3 : Les trésors de l'Égypte",
  "Unit 1: Library and Information Skills": "Unité 1 : Compétences documentaires et d'information",
  "Unit 1: Sustainable Farming": "Unité 1 : Agriculture durable",
  "Unit 2: Food Industries": "Unité 2 : Industries alimentaires",
  "Unit 3: Dairy": "Unité 3 : Produits laitiers",
  "Unit 1: Challenge and Willpower": "Unité 1 : Défi et volonté",
  "Unit 2: With My Own Hands I Make a Difference": "Unité 2 : De mes propres mains, je fais la différence",
  "Unit 1: We Plant Our Food": "Unité 1 : Nous cultivons notre nourriture",
  "Unit 4: Looking After Our World": "Unité 4 : Prendre soin de notre monde",
  "Unit 1: The Role of ICT in Our Lives": "Unité 1 : Le rôle des TIC dans notre vie",
  "Unit 2: Digital Security & Safety Precautions": "Unité 2 : Sécurité numérique et précautions",
  "Unit 1: Faith and Peace": "Unité 1 : Foi et paix",
  "Unit 2: The Qur’an, the Last of the Revealed Books": "Unité 2 : Le Coran, le dernier des livres révélés",
  "Unit 3: Religion and Humility": "Unité 3 : Religion et humilité",
  "Theme 1: Discovering Identity — Aqeedah": "Thème 1 : Découvrir son identité — Aqida",
  "Theme 1: Worship — Prayer & Purification": "Thème 1 : Adoration — Prière et purification",
  "Unit 1: Obedience and Blessing": "Unité 1 : Obéissance et bénédiction",
  "Unit 2: Prayer and the Will of God": "Unité 2 : Prière et volonté de Dieu",
  "Unit 3: Humility and Repentance": "Unité 3 : Humilité et repentir",
  "Unit 1: Naskh & Ruqaa Calligraphy Aesthetics": "Unité 1 : Esthétique de la calligraphie Naskh et Ruqaa",
};

export function unitNameForLanguage(
  unit: { unitNameAr: string; unitNameEn: string; unitNameFr?: string },
  lang: "ar" | "fr" | "en"
): string {
  if (lang === "ar") {
    return unit.unitNameAr;
  }
  if (lang === "en") {
    return unit.unitNameEn;
  }
  if (unit.unitNameFr !== undefined && unit.unitNameFr !== unit.unitNameEn) {
    return unit.unitNameFr;
  }
  if (Object.prototype.hasOwnProperty.call(UNIT_NAME_FR, unit.unitNameEn)) {
    return UNIT_NAME_FR[unit.unitNameEn];
  }
  return unit.unitNameAr || unit.unitNameEn;
}

const BOOK_PREFIX_FR: Record<string, string> = {
  "Arabic Calligraphy Workbook": "Cahier de calligraphie arabe",
  "Arabic Language, Grade 5, Term 1 (Ministry of Education)":
    "Langue arabe, 5e année, semestre 1 (Ministère de l'Éducation)",
  "Arabic Ministry Book": "Manuel officiel d'arabe",
  "Christian Religious Education, Grade 5, Term 1 (Ministry of Education)":
    "Éducation religieuse chrétienne, 5e année, semestre 1 (Ministère de l'Éducation)",
  "Grade 5 Science in French, Term 2 (provisional 2025–2026 edition)":
    "Sciences en français 5e année, semestre 2 (édition provisoire 2025–2026)",
  "Egypt Ministry Grade 5 Science in French — Term 1 (2026–2027)":
    "Sciences en français 5e année en Égypte — Semestre 1 (2026–2027)",
  "English (Connect 5), Grade 5, Term 1 (Ministry of Education)":
    "Anglais (Connect 5), 5e année, semestre 1 (Ministère de l'Éducation)",
  "English Connect 5": "Anglais Connect 5",
  "Family Management Skills, Grade 5, Term 1 (Ministry of Education)":
    "Compétences de gestion familiale, 5e année, semestre 1 (Ministère de l'Éducation)",
  "Farming Skills, Grade 5, Term 1 (Ministry of Education)":
    "Compétences agricoles, 5e année, semestre 1 (Ministère de l'Éducation)",
  "ICT Ministry Book": "Manuel officiel des TIC",
  "Islamic Education Ministry Book": "Manuel officiel d'éducation islamique",
  "Islamic Religious Education, Grade 5, Term 1 (Ministry of Education)":
    "Éducation religieuse islamique, 5e année, semestre 1 (Ministère de l'Éducation)",
  "Libraries and Information Skills, Grade 5, Term 1 (Ministry of Education)":
    "Compétences en bibliothèques et information, 5e année, semestre 1 (Ministère de l'Éducation)",
  "Mathematics — student book — Grade 5 — Term 1":
    "Mathématiques — manuel de l'élève — 5e année — semestre 1",
  "Maths Ministry Techbook": "Manuel officiel de mathématiques",
  "Ministry French Book": "Manuel officiel de français",
  "Ministry Mathématiques Techbook": "Manuel officiel de mathématiques",
  "Ministry Sciences Textbook": "Manuel officiel de sciences",
  "Science Ministry Book": "Manuel officiel de sciences",
  "Social Studies Ministry Book": "Manuel officiel d'études sociales",
  "Social Studies, Grade 5, Term 1 (Ministry of Education)":
    "Études sociales, 5e année, semestre 1 (Ministère de l'Éducation)",
};

const SORTED_BOOK_PREFIXES = Object.keys(BOOK_PREFIX_FR).sort(
  (a, b) => b.length - a.length
);

export function bookLabelFr(labelEn: string): string {
  for (const prefix of SORTED_BOOK_PREFIXES) {
    if (labelEn.startsWith(prefix)) {
      const suffix = labelEn.slice(prefix.length);
      const translatedSuffix = suffix.replace(
        "(Pending Upload)",
        "(en attente de mise en ligne)"
      );
      return `${BOOK_PREFIX_FR[prefix]}${translatedSuffix}`;
    }
  }
  return labelEn;
}
