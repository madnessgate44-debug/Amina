#!/usr/bin/env python3
"""Manifest for docs/text-to-animation/corpus/french-g5-u1-l1-salutations.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk import Lesson, board, step

LID = "french-g5-u1-l1-salutations"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                   "docs/text-to-animation/corpus/%s.manifest.json" % LID)

STR = {
    "fr_day": "Bonjour: من الصبح للضهر",
    "fr_night": "Bonsoir: بعد الضهر",
    "fr_intro": "Je m'appelle Sara",
    "fr_intro_rule": "اسمك بعد Je m'appelle",
    "fr_hello": "Bonjour",
    "fr_ask": "Comment tu t'appelles",
    "fr_answer": "Je m'appelle Sara",
    "fr_salut": "Salut: للأصحاب",
    "fr_bonjour": "Bonjour: لكل الناس",
    "fr_bye": "Au revoir: عند المشي",
}

L = Lesson(
    LID, "french", "5", "التحيات والتعريف بالنفس", "comparison", "fre_g5_u1_l1",
    {"id": "name_card", "label": "كارت اسم للتعريف بالنفس", "kind": "card"},
    {"book": "كتاب اللغة الفرنسية — الصف الخامس الابتدائي — الفصل الدراسي الأول",
     "unit": "الوحدة الأولى", "lesson_title": "التحيات والتعريف بالنفس", "pages": "4-9"},
    [{"id": "ex_bonjour", "label": "التحية حسب الوقت من اليوم"},
     {"id": "ex_present", "label": "التعريف بالنفس والسؤال عن الاسم"}],
    STR)

L.sc("s01", "hook", "noor_cam", "noor_only", "general",
     "يَا أَمِينَة، فِي الْفَرَنْسَاوِي كُل وَقْت لُه تَحِيَّة، وَمِش أَي تَحِيَّة تِنْفَع دَايْمًا.",
     "كل وقت له تحية بالفرنساوي", "سؤال الافتتاح", supports="extension",
     note="سؤال افتتاحي مش على الصفحة", nxt="s02")

L.sc("s02", "explain", "board_cam", "comparison", "ex_bonjour",
     "الصُّبْح بِنْقُول Bonjour، وَبَعْد الضُّهْر بِنْقُول Bonsoir، وَبِاللَّيْل بِنْقُول Bonne nuit.",
     "تحية الصبح غير تحية بالليل", "التحيات حسب الوقت",
     brd=board("comparison", [step(0, "draw", "fr_day", "comparison", "two_panels"),
                              step(1800, "item", "fr_night", "comparison")]), nxt="s03")

L.sc("s03", "explain", "board_cam", "text_card", "ex_present",
     "لَمَّا تِعَرِّفِي نَفْسِك بِتْقُولِي Je m'appelle، وَبَعْدِهَا اسْمِك، زِي Je m'appelle Sara.",
     "التعريف بالنفس بصيغة واحدة", "التعريف بالنفس",
     brd=board("text_card", [step(0, "draw", "fr_intro", "text_card", "sentence_card"),
                             step(1500, "item", "fr_intro_rule", "text_card")]), nxt="s04")

L.sc("s04", "explain", "noor_cam", "noor_only", "general",
     "وَلَمَّا تِسْأَلِي حَد تَانِي، بِتْقُولِي Comment tu t'appelles، وَهُوَّ يِرُد عَلِيكِي.",
     "السؤال عن الاسم", "السؤال عن الاسم", pose="talk_front", nxt="s05")

L.sc("s05", "explain", "board_cam", "sequence", "ex_present",
     "الْحِوَار بِيِمْشِي بِالتَّرْتِيب: تَحِيَّة، وَبَعْدِهَا سُؤَال عَن الِاسْم، وَبَعْدِهَا رَد وَتَعْرِيف.",
     "ترتيب الحوار تحية وسؤال ورد", "ترتيب الحوار",
     brd=board("sequence", [step(0, "draw", "fr_hello", "sequence", "dialogue_chain"),
                            step(1400, "item", "fr_ask", "sequence"),
                            step(2800, "item", "fr_answer", "sequence")]), nxt="s06")

L.sc("s06", "explain", "board_cam", "text_card", "ex_bonjour",
     "وَفِي تَحِيَّة تَانِيَة اسْمَهَا Salut، بِنْقُولْهَا لِلْأَصْحَاب بَسِّ، مُش لِلنَّاس كُلَّهَا.",
     "Salut للأصحاب بس", "التحية غير الرسمية",
     brd=board("text_card", [step(0, "draw", "fr_salut", "text_card", "word_card"),
                             step(1500, "item", "fr_bonjour", "text_card")]), nxt="s07")

L.sc("s07", "explain", "noor_cam", "noor_only", "general",
     "وَخُدِي بَالِك، التَّحِيَّة الصَّح فِي الْوَقْت الصَّح بِتَخَلِّي الْكَلَام مُؤَدَّب وَجَمِيل.",
     "التحية في وقتها بتخلي الكلام مؤدب", "أدب التحية", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s08", "ask", "noor_cam", "noor_only", "general",
     "لَوْ دَخَلْتِي الصَّف الصُّبْح، تِقُولِي لِلْمَدَام إِيهْ بِالْفَرَنْسَاوِي؟",
     "تحية الصبح للمعلمة", "سؤال التحية", pose="listen_tilt", noor_state="listening",
     expect={"surface": "chips", "mode": "tap_or_voice",
             "choices": [
                 {"id": "c_ok", "label": "Bonjour", "correct": True,
                  "accept_phrases": ["Bonjour", "بونجور"], "next": "s09"},
                 {"id": "c_night", "label": "Bonne nuit", "correct": False,
                  "accept_phrases": ["Bonne nuit", "بون نوي"], "next": "s14"},
                 {"id": "c_bye", "label": "Au revoir", "correct": False,
                  "accept_phrases": ["Au revoir", "أو رفوار"], "next": "s14"},
                 {"id": "c_thanks", "label": "Merci", "correct": False,
                  "accept_phrases": ["Merci", "ميرسي"], "next": "s14"}],
             "retry_next": "s15", "timeout_ms": 6000, "timeout_next": "s15",
             "give_answer_next": "s16", "max_attempts": 2})

L.sc("s09", "react", "board_cam", "text_card", "general",
     "صَح! الصُّبْح بِنْقُول Bonjour، وَهِيَّ تَحِيَّة مُؤَدَّبَة لِلنَّاس كُلَّهَا.",
     "Bonjour تحية الصبح", "تأكيد الإجابة", noor_state="celebrating",
     brd=board("text_card", [step(0, "draw", "fr_hello", "text_card", "praise_card"),
                             step(1400, "item", "fr_day", "text_card")]), nxt="s10")

L.sc("s10", "reexplain", "board_cam", "sequence", "ex_bonjour",
     "نِرَاجِع بِالتَّرْتِيب: الصُّبْح Bonjour، بَعْد الضُّهْر Bonsoir، وَلِلْأَصْحَاب Salut، وَعِنْد الْمَشْي Au revoir.",
     "مراجعة التحيات بالترتيب", "مراجعة التحيات",
     brd=board("sequence", [step(0, "draw", "fr_hello", "sequence", "greeting_chain"),
                            step(1400, "item", "fr_night", "sequence"),
                            step(2800, "item", "fr_bye", "sequence")]), nxt="s11")

L.sc("s11", "praise", "noor_cam", "noor_only", "general",
     "بَرَافُو، إِنْتَي عَرَفْتِي تِخْتَارِي التَّحِيَّة الصَّح فِي الْوَقْت الصَّح.",
     "اختيار التحية الصح", "مدح", supports="extension",
     note="جملة مدح مش على الصفحة", pose="celebrate", noor_state="celebrating", nxt="s12")

L.sc("s12", "recall", "board_cam", "text_card", "general",
     "خَلِّينَا نِفْتَكِر: التَّحِيَّة اللِّي بِنْقُولْهَا لِلْأَصْحَاب بَسِّ اسْمَهَا إِيهْ؟",
     "تذكير بتحية الأصحاب", "تذكير", supports="extension",
     note="سؤال تذكير مش على الصفحة",
     brd=board("text_card", [step(0, "mark", "fr_salut", "text_card")]),
     links={"lesson_id": LID, "scene_id": "s06"}, nxt="s13")

L.sc("s13", "close", "noor_cam", "noor_only", "general",
     "الْمَرَّة الْجَايَة نِتْعَلَّم نِعَرِّف نَفْسِنَا وَنِقُول سِنِّنَا، سَلَام يَا أَمِينَة.",
     "التعريف بالنفس المرة الجاية", "خاتمة", supports="extension",
     note="خاتمة الدرس مش على الصفحة", pose="wave_close", nxt=None)

L.sc("s14", "react", "noor_cam", "noor_only", "general",
     "لَأ، دِي تَحِيَّة غَلَط فِي الصُّبْح. الصُّبْح بِنْقُول Bonjour بَسِّ، مُش Bonne nuit.",
     "Bonne nuit مش تحية الصبح", "تصحيح لطيف", supports="extension",
     note="فرع إجابة غلط، مش على الصفحة", pose="gentle_correct",
     noor_state="gentle_correct", nxt="s15")

L.sc("s15", "react", "noor_cam", "noor_only", "general",
     "مِش مُشْكِلَة، فَكِّرِي فِي الْوَقْت: إِحْنَا الصُّبْح وَلَّا بِاللَّيْل؟",
     "فكري في الوقت الأول", "إعادة المحاولة", supports="extension",
     note="فرع إعادة المحاولة، مش على الصفحة", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s16", "explain", "board_cam", "text_card", "general",
     "أَنَا أَقُولْهَا: الصُّبْح بِنْقُول Bonjour، وَهِيَّ التَّحِيَّة اللِّي بِنْبَدَأ بِهَا الْكَلَام.",
     "Bonjour بداية الكلام في الصبح", "الإجابة بعد المحاولات",
     brd=board("text_card", [step(0, "draw", "fr_hello", "text_card", "answer_card"),
                             step(1400, "item", "fr_day", "text_card")]), nxt="s09")

SEQ = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10",
       "s11", "s12", "s13"]
COV = [
    {"item": "التحيات حسب الوقت", "scene_ids": ["s02", "s10"], "keywords": ["Bonjour"]},
    {"item": "التعريف بالنفس", "scene_ids": ["s03"], "keywords": ["m'appelle"]},
    {"item": "السؤال عن الاسم", "scene_ids": ["s04"], "keywords": ["appelles"]},
    {"item": "Salut للأصحاب", "scene_ids": ["s06"], "keywords": ["Salut"]},
]
L.write(OUT, SEQ, SEQ + ["s14", "s15", "s16"], COV, part_title="التحيات والتعريف بالنفس")
