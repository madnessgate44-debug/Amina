export const TUTOR_MODAL_FR = {
  officialBook: "Livre officiel du ministère",
  handsFreeStart: "Démarrer la discussion mains libres",
  handsFreeStop: "Arrêter la discussion mains libres",
  handsFreeLabel: "Mains libres",
  offlineTeacher: "🎒 Professeur hors ligne",
  offlineTitle:
    "Miss Noor te fait cours avec les leçons enregistrées car le modèle en direct n'est pas disponible.",
  pauseSave: "Mettre en pause et enregistrer",
  close: "Fermer",
  nowTeachMe: "À ton tour de m'expliquer !",
  showVisual: "Afficher un visuel",
  you: "Toi",
  yourTutor: "Ton tuteur",
  sessionSaved:
    "Session mise en pause et enregistrée ! Tu pourras la reprendre quand tu veux demain.",
  placeholderTeach: "Écris ton explication ou utilise le micro...",
  placeholderAnswer: "Écris ta réponse ou ta question pour le tuteur...",
  send: "Envoyer",
} as const;

export function conceptProgressFr(current: number, total: number): string {
  return `Notion ${current} sur ${total}`;
}
