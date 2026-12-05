#!/usr/bin/env python3
"""Manifest for docs/text-to-animation/corpus/arabic-g5-poetry-hikayat-ataa.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk import Lesson, board, step

LID = "arabic-g5-poetry-hikayat-ataa"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                   "docs/text-to-animation/corpus/%s.manifest.json" % LID)

STR = {
    "img_dew": "العطاء كالندى",
    "dew_meaning": "بيروي الزرع كل صباح",
    "dew_side": "الندى: بيعطي بهدوء",
    "money_side": "المال المخبأ: ما بيعطيش",
    "word_give": "السخاء: إعطاء بلا مقابل",
    "word_dew": "الندى: عطاء هادي",
    "give_side": "بيعطي كل يوم",
    "no_reply": "ما بيستعجلش رد",
    "gram_sentence": "أكرمَ الشاعرُ الضيفَ",
    "gram_label": "الضيفَ: مفعول به منصوب",
}

L = Lesson(
    LID, "arabic", "5", "حكاية عطاء", "text_card", "ara_g5_u1_l4",
    {"id": "dew_leaf", "label": "ورقة عليها ندى الصبح", "kind": "model"},
    {"book": "كتاب اللغة العربية — الصف الخامس الابتدائي — الفصل الدراسي الأول",
     "unit": "الوحدة الأولى", "lesson_title": "حكاية عطاء", "pages": "39-45"},
    [{"id": "ex_dew", "label": "الصورة: العطاء كالندى على الزرع"},
     {"id": "ex_kind", "label": "السخاء: إعطاء بلا انتظار مقابل"}],
    STR)

L.sc("s01", "hook", "noor_cam", "noor_only", "general",
     "يَا أَمِينَة، الشَّاعِر فِي النَّص بِيِشَبِّه الْعَطَاء بِحَاجَة فِي الطَّبِيعَة، تِخْمِنِي إِيهْ هِيَّ؟",
     "الشاعر بيشبه العطاء بحاجة في الطبيعة", "سؤال الافتتاح", supports="extension",
     note="سؤال افتتاحي مش على الصفحة", nxt="s02")

L.sc("s02", "explain", "board_cam", "text_card", "ex_dew",
     "الشَّاعِر بِيْقُول إِنَّ الْعَطَاء زِي النَّدَى، بِيْنَزِّل عَلَى الزَّرَع الصُّبْح وِيِرْوِيه.",
     "العطاء زي الندى بيروي الزرع", "الصورة الشعرية",
     brd=board("text_card", [step(0, "draw", "img_dew", "text_card", "image_card"),
                             step(1500, "item", "dew_meaning", "text_card")]), nxt="s03")

L.sc("s03", "explain", "board_cam", "comparison", "ex_dew",
     "وَالنَّدَى مَا بِيْطْلُبْش مُقَابِل، وَلَا بِيِتْكَلِّم، بَسِّ بِيِعْطِي كُل صُبْح مِنْ غَيْر كَلَام.",
     "الندى بيعطي من غير كلام", "مقارنة الندى بالمال",
     brd=board("comparison", [step(0, "draw", "dew_side", "comparison", "two_panels"),
                              step(1800, "item", "money_side", "comparison")]), nxt="s04")

L.sc("s04", "explain", "noor_cam", "noor_only", "general",
     "وَعَشَان كِدَه الصُّورَة حَلْوَة، لِأَنَّهَا قَرِيبَة مِنْ حَيَاتْنَا كُل يَوْم.",
     "الصورة قريبة من حياتنا", "قرب الصورة من الحياة", pose="talk_front", nxt="s05")

L.sc("s05", "explain", "board_cam", "sequence", "ex_dew",
     "الصُّورَة عِنْدَهَا تَلَات خُطُوَات: الْعَطَاء زِي النَّدَى، وَالنَّدَى بِيِرْوِي، وَالزَّرَع بِيِكْبَر.",
     "من الصورة للمعنى للنتيجة", "خطوات الصورة",
     brd=board("sequence", [step(0, "draw", "img_dew", "sequence", "image_chain"),
                            step(1400, "item", "dew_meaning", "sequence"),
                            step(2800, "mark", "word_dew", "sequence")]), nxt="s06")

L.sc("s06", "explain", "board_cam", "text_card", "ex_kind",
     "وَالسَّخَاء مَعْنَاه إِنَّك تِدِّي مِنْ غَيْر مَا تِسْتَغْنَى وَمِنْ غَيْر مَا تِنْتَظِر حَاجَة.",
     "السخاء إعطاء بلا مقابل", "معنى السخاء",
     brd=board("text_card", [step(0, "draw", "word_give", "text_card", "word_card"),
                             step(1500, "item", "word_dew", "text_card")]), nxt="s07")

L.sc("s07", "explain", "noor_cam", "noor_only", "general",
     "وَالْقِيمَة اللِّي فِي النَّص هِيَّ إِنَّ الْعَطَاء يِخَلِّي الْحَيَاة أَحْسَن لِكُل النَّاس.",
     "العطاء بيحسّن حياة الناس", "قيمة النص", pose="encourage",
     noor_state="encouraging", nxt="s07b")

L.sc("s07b", "explain", "board_cam", "text_card", "ex_kind",
     "وَفِي النَّص مَفَاعِيل بِه كَتِيرَة، زِي «أَكْرَم الشَّاعِر الضَّيْف»، وَالضَّيْف مَفْعُول بِه مَنْصُوب.",
     "الضيف مفعول به منصوب", "مراجعة المفعول به",
     brd=board("text_card", [step(0, "draw", "gram_sentence", "text_card", "sentence_card"),
                             step(1500, "mark", "gram_label", "text_card")]), nxt="s08")

L.sc("s08", "ask", "noor_cam", "noor_only", "general",
     "بِأَي حَاجَة شَبَّه الشَّاعِر الْعَطَاء فِي النَّص، اِخْتَارِي مِنْ الْأَرْبَعَة؟",
     "بأي حاجة شبه الشاعر العطاء", "سؤال النص", pose="listen_tilt", noor_state="listening",
     expect={"surface": "chips", "mode": "tap_or_voice",
             "choices": [
                 {"id": "c_ok", "label": "بالندى اللي بيروي الزرع في الصباح", "correct": True,
                  "accept_phrases": ["الندى", "ندى"], "next": "s09"},
                 {"id": "c_money", "label": "بالمال المخبأ في الصندوق", "correct": False,
                  "accept_phrases": ["المال", "الصندوق"], "next": "s14"},
                 {"id": "c_voice", "label": "بالصوت العالي", "correct": False,
                  "accept_phrases": ["الصوت"], "next": "s14"},
                 {"id": "c_travel", "label": "بالسفر البعيد", "correct": False,
                  "accept_phrases": ["السفر"], "next": "s14"}],
             "retry_next": "s15", "timeout_ms": 6000, "timeout_next": "s15",
             "give_answer_next": "s16", "max_attempts": 2})

L.sc("s09", "react", "board_cam", "text_card", "general",
     "صَح! الشَّاعِر قَالَ إِنَّ الْعَطَاء زِي النَّدَى، لِأَنَّ النَّدَى بِيِعْطِي وِيِرْوِي بِهُدُوء.",
     "الندى بيعطي بهدوء زي العطاء", "تأكيد الإجابة", noor_state="celebrating",
     brd=board("text_card", [step(0, "draw", "img_dew", "text_card", "praise_card"),
                             step(1400, "item", "dew_side", "text_card")]), nxt="s10")

L.sc("s10", "reexplain", "board_cam", "comparison", "ex_kind",
     "نِفْهَمْهَا تَانِي: اللِّي بِيِعْطِي زِي النَّدَى مَا بِيِسْتَعْجِلْش رَد، وَبِيِفْضَل يِعْطِي كُل يَوْم.",
     "العطاء ما بيستعجلش رد", "إعادة شرح القيمة",
     brd=board("comparison", [step(0, "draw", "give_side", "comparison", "two_panels"),
                              step(1600, "item", "no_reply", "comparison")]), nxt="s11")

L.sc("s11", "praise", "noor_cam", "noor_only", "general",
     "بَرَافُو يَا أَمِينَة، إِنْتَي حَسِّيتِي بِالصُّورَة وَفْهِمْتِي الْقِيمَة مَعَ بَعْض.",
     "حسيتي بالصورة وفهمتي القيمة", "مدح", supports="extension",
     note="جملة مدح مش على الصفحة", pose="celebrate", noor_state="celebrating", nxt="s12")

L.sc("s12", "recall", "board_cam", "text_card", "general",
     "خَلِّينَا نِفْتَكِر: الشَّاعِر شَبَّه الْعَطَاء بِإِيهْ فِي أَوَّل النَّص؟",
     "تذكير بصورة النص الأولى", "تذكير", supports="extension",
     note="سؤال تذكير مش على الصفحة",
     brd=board("text_card", [step(0, "mark", "img_dew", "text_card")]),
     links={"lesson_id": LID, "scene_id": "s02"}, nxt="s13")

L.sc("s13", "close", "noor_cam", "noor_only", "general",
     "الْمَرَّة الْجَايَة نِكْتُب رِسَالَة شُكْر لِمُعَلِّمَتِك، سَلَام يَا أَمِينَة.",
     "هنكتب رسالة شكر المرة الجاية", "خاتمة", supports="extension",
     note="خاتمة الدرس مش على الصفحة", pose="wave_close", nxt=None)

L.sc("s14", "react", "noor_cam", "noor_only", "general",
     "لَأ، النَّص بِيِتَكَلِّم عَن النَّدَى وَالزَّرَع، مُش عَن الْفِلُوس وَلَا الصَّوْت الْعَالِي.",
     "الصورة في النص عن الندى", "تصحيح لطيف", supports="extension",
     note="فرع إجابة غلط، مش على الصفحة", pose="gentle_correct",
     noor_state="gentle_correct", nxt="s15")

L.sc("s15", "react", "noor_cam", "noor_only", "general",
     "مِش مُشْكِلَة، اِرْجَعِي لِلْبَيْت الْأَوَّل وَقَرَأِيه تَانِي بِصَوْت هَادِي.",
     "جربي تاني بصوت هادي", "إعادة المحاولة", supports="extension",
     note="فرع إعادة المحاولة، مش على الصفحة", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s16", "explain", "board_cam", "text_card", "general",
     "أَنَا أَقُولْهَا: الشَّاعِر شَبَّه الْعَطَاء بِالنَّدَى اللِّي بِيِرْوِي الزَّرَع كُل صُبْح.",
     "العطاء زي الندى في الصبح", "الإجابة بعد المحاولات",
     brd=board("text_card", [step(0, "draw", "img_dew", "text_card", "answer_card"),
                             step(1400, "item", "dew_meaning", "text_card")]), nxt="s09")

SEQ = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s07b", "s08", "s09", "s10",
       "s11", "s12", "s13"]
COV = [
    {"item": "الصورة الشعرية", "scene_ids": ["s02", "s03"], "keywords": ["الندى"]},
    {"item": "قيمة العطاء", "scene_ids": ["s07"], "keywords": ["العطاء"]},
    {"item": "معنى السخاء", "scene_ids": ["s06"], "keywords": ["السخاء"]},
    {"item": "مراجعة المفعول به", "scene_ids": ["s07b"], "keywords": ["مفعول"]},
    {"item": "إعادة قراءة النص", "scene_ids": ["s15"], "keywords": ["بيت"]},
]
L.write(OUT, SEQ, SEQ + ["s14", "s15", "s16"], COV, part_title="حكاية عطاء")
