#!/usr/bin/env python3
"""Manifest for docs/text-to-animation/corpus/arabic-g5-u1-l2-reading-river.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk import Lesson, board, step

LID = "arabic-g5-u1-l2-reading-river"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                   "docs/text-to-animation/corpus/%s.manifest.json" % LID)

STR = {
    "lbl_proud": "لم ألوث ماء النهر",
    "lbl_flood": "ولم أمنع الفيضان",
    "lbl_nile": "نهر النيل",
    "lbl_not_pollute": "ما لوثش المية",
    "lbl_not_block": "ما منعش الفيضان",
    "lbl_sentence": "أعطيتُ الخبزَ للجوعى",
    "lbl_mansoub": "الخبزَ مفعول به منصوب",
    "lbl_verb": "أعطى",
    "lbl_doer": "الفاعل: أنا",
    "lbl_obj": "المفعول به: الخبز",
    "lbl_value": "حفظ المية مسؤولية",
}

L = Lesson(
    LID, "arabic", "5", "لم ألوث ماء النهر", "text_card", "ara_g5_u1_l2",
    {"id": "clay_tablet", "label": "لوحة طينية صغيرة", "kind": "model"},
    {"book": "كتاب اللغة العربية — الصف الخامس الابتدائي — الفصل الدراسي الأول",
     "unit": "الوحدة الأولى", "lesson_title": "لم ألوث ماء النهر", "pages": "9-12"},
    [{"id": "ex_nile", "label": "الرجل لم يلوث ماء النهر ولم يمنع الفيضان"},
     {"id": "ex_bread", "label": "أعطيتُ الخبزَ للجوعى"}],
    STR)

L.sc("s01", "hook", "noor_cam", "noor_only", "general",
     "يَا أَمِينَة، فِي مِصْر الْقَدِيمَة كَان فِي رَاجِل بِيِفْتَخِر بِحَاجَة غَرِيبَة، تِخْمِنِي إِيهْ هِيَّ؟",
     "راجل من مصر القديمة بيفتخر بحاجة", "سؤال الافتتاح", supports="extension",
     note="سؤال افتتاحي مش على الصفحة", nxt="s02")

L.sc("s02", "explain", "board_cam", "text_card", "ex_nile",
     "النَّص بِيِحْكِي عَن مِصْرِي قَدِيم كَان بِيِفْتَخِر إِنَّه عُمْرُه مَا لَوَّث مَيَّة النَّهْر.",
     "افتخار الرجل إنه حافظ على مية النهر", "موضع الافتخار",
     brd=board("text_card", [step(0, "draw", "lbl_proud", "text_card", "quote_card"),
                             step(1600, "item", "lbl_flood", "text_card")]), nxt="s03")

L.sc("s03", "explain", "board_cam", "map", "ex_nile",
     "النَّهْر كَان شَرْيَان مِصْر، وَالْفَيَضَان اللِّي بِيِيجِي كُل سَنَة كَان بِيِسْقِي الْأَرْض.",
     "الفيضان كان بيسقي الأرض كل سنة", "النيل والفيضان",
     brd=board("map", [step(0, "draw", "lbl_nile", "map", "nile_map"),
                       step(1800, "mark", "lbl_flood", "map")]), nxt="s04")

L.sc("s04", "explain", "noor_cam", "noor_only", "general",
     "الرَّاجِل مَا مَنَعْش الْفَيَضَان عَن النَّاس، وِدِي حَاجَة كَبِيرَة جِدًا.",
     "الفيضان لازم يوصل للناس", "لم يمنع الفيضان", pose="talk_front", nxt="s05")

L.sc("s05", "explain", "board_cam", "comparison", "ex_nile",
     "خَلِّينَا نِقَارِن: الرَّاجِل مَا لَوَّثْش الْمَيَّة، وَفِي نَفْس الْوَقْت مَا مَنَعْش الْخَيْر عَن النَّاس.",
     "حافظ على المية وما منعش الخير", "المقارنة بين اللوث والمنع",
     brd=board("comparison", [step(0, "draw", "lbl_not_pollute", "comparison", "two_panels"),
                              step(1800, "item", "lbl_not_block", "comparison")]), nxt="s06")

L.sc("s06", "explain", "noor_cam", "noor_only", "general",
     "وَبِالْمُنَاسَبَة، النَّص بِيِرْبِط الْأَفْكَار بِحُرُوف زِي «و» وَ«لَم»، عَشَان الْمَعْنَى يِبْقَى وَاضِح.",
     "أدوات الربط بتوضح المعنى", "أدوات الربط", pose="encourage",
     noor_state="encouraging", nxt="s07")

L.sc("s07", "explain", "board_cam", "text_card", "ex_bread",
     "فِي الْجُمْلَة «أَعْطَيْت الْخُبْز لِلْجُوعَى»، كَلِمَة الْخُبْز مَفْعُول بِه مَنْصُوب.",
     "الخبز مفعول به منصوب بالفتحة", "المفعول به",
     brd=board("text_card", [step(0, "draw", "lbl_sentence", "text_card", "sentence_card"),
                             step(1600, "item", "lbl_mansoub", "text_card")]), nxt="s07b")

L.sc("s07b", "explain", "board_cam", "sequence", "ex_bread",
     "نِرَتِّب الْجُمْلَة: الْفِعْل الْأَوَّل، وَبَعْدِه الْفَاعِل، وَفِي الْآخِر الْمَفْعُول بِه.",
     "ترتيب الجملة فعل وفاعل ومفعول به", "ترتيب الجملة",
     brd=board("sequence", [step(0, "draw", "lbl_verb", "sequence", "order_chain"),
                            step(1400, "item", "lbl_doer", "sequence"),
                            step(2800, "item", "lbl_obj", "sequence")]), nxt="s08")

L.sc("s08", "ask", "noor_cam", "noor_only", "general",
     "بِمَاذَا افْتَخَر الرَّاجِل فِي النَّص، اِخْتَارِي الْإِجَابَة الصَّحِيحَة مِنْ الْأَرْبَعَة؟",
     "بماذا افتخر الرجل", "سؤال النص", pose="listen_tilt", noor_state="listening",
     expect={"surface": "chips", "mode": "tap_or_voice",
             "choices": [
                 {"id": "c_ok", "label": "أنه لم يلوث ماء النهر ولم يمنع الفيضان", "correct": True,
                  "accept_phrases": ["لم يلوث", "ماء النهر", "الفيضان"], "next": "s09"},
                 {"id": "c_house", "label": "أنه بنى بيتاً كبيراً", "correct": False,
                  "accept_phrases": ["بيت", "بيت كبير"], "next": "s14"},
                 {"id": "c_travel", "label": "أنه سافر إلى بلاد كثيرة", "correct": False,
                  "accept_phrases": ["سافر", "بلاد"], "next": "s14"},
                 {"id": "c_money", "label": "أنه جمع مالاً كثيراً", "correct": False,
                  "accept_phrases": ["مال", "جمع مال"], "next": "s14"}],
             "retry_next": "s15", "timeout_ms": 6000, "timeout_next": "s15",
             "give_answer_next": "s16", "max_attempts": 2})

L.sc("s09", "react", "board_cam", "text_card", "general",
     "بَرَافُو! هُوَّ افْتَخَر إِنَّه عُمْرُه مَا لَوَّث مَيَّة النَّهْر، وَإِنَّه مَا مَنَعْش الْفَيضَان.",
     "الإجابة الصح إنه لم يلوث ولم يمنع", "تأكيد الإجابة", noor_state="celebrating",
     brd=board("text_card", [step(0, "draw", "lbl_value", "text_card", "praise_card"),
                             step(1400, "item", "lbl_proud", "text_card")]), nxt="s10")

L.sc("s10", "reexplain", "board_cam", "text_card", "ex_nile",
     "نِفْهَمْهَا تَانِي: اللِّي بِيِحَافِظ عَلَى الْمَيَّة بِيِحَافِظ عَلَى حَيَاة النَّاس كُلَّهَا.",
     "حفظ المية يعني حفظ حياة الناس", "إعادة شرح القيمة",
     brd=board("text_card", [step(0, "draw", "lbl_value", "text_card", "value_card"),
                             step(1400, "item", "lbl_not_pollute", "text_card")]), nxt="s11")

L.sc("s11", "praise", "noor_cam", "noor_only", "general",
     "إِنْتَي قَرَأْتِي وَفَهِمْتِي، وَدِي أَحْسَن حَاجَة فِي الدَّرْس النَّهَارْدَة.",
     "قراءة وفهم ممتازين", "مدح", supports="extension",
     note="جملة مدح مش على الصفحة", pose="celebrate", noor_state="celebrating", nxt="s12")

L.sc("s12", "recall", "board_cam", "text_card", "general",
     "خَلِّينَا نِفْتَكِر سَوَا: النَّص بَدَأ بِإِيهْ، وَانْتَهَى بِإِيهْ فِي الْآخِر؟",
     "تذكير ببداية النص ونهايته", "تذكير", supports="extension",
     note="سؤال تذكير مش على الصفحة",
     brd=board("text_card", [step(0, "mark", "lbl_proud", "text_card"),
                             step(1200, "item", "lbl_flood", "text_card")]),
     links={"lesson_id": LID, "scene_id": "s02"}, nxt="s13")

L.sc("s13", "close", "noor_cam", "noor_only", "general",
     "الْمَرَّة الْجَايَة نِكْتُب رِسَالَة لِمُدِير الْمَدْرَسَة عَن حَمْلَة الْمَيَّة، سَلَام يَا أَمِينَة.",
     "هنكتب رسالة عن حملة المية", "خاتمة", supports="extension",
     note="خاتمة الدرس مش على الصفحة", pose="wave_close", nxt=None)

L.sc("s14", "react", "noor_cam", "noor_only", "general",
     "لَأ، الْإِجَابَة مُش كِدَه. النَّص بِيِتَكَلِّم عَن الْمَيَّة وَالنَّهْر، مُش عَن الْفِلُوس وَلَا السَّفَر.",
     "الإجابة في النص عن المية والنهر", "تصحيح لطيف", supports="extension",
     note="فرع إجابة غلط، مش على الصفحة", pose="gentle_correct",
     noor_state="gentle_correct", nxt="s15")

L.sc("s15", "react", "noor_cam", "noor_only", "general",
     "مِش مُشْكِلَة، اِرْجَعِي لِلنَّص وَقَرَأِي الْجُمْلَة الْأَخِيرَة تَانِي بِهُدُوء.",
     "جربي تاني بهدوء", "إعادة المحاولة", supports="extension",
     note="فرع إعادة المحاولة، مش على الصفحة", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s16", "explain", "board_cam", "text_card", "general",
     "أَنَا أَقُولْهَا: افْتَخَر إِنَّه مَا لَوَّث مَيَّة النَّهْر، وَلَا مَنَع الْفَيَضَان عَن النَّاس.",
     "الافتخار كان على حفظ المية", "الإجابة بعد المحاولات",
     brd=board("text_card", [step(0, "draw", "lbl_proud", "text_card", "answer_card"),
                             step(1400, "item", "lbl_flood", "text_card")]), nxt="s09")

SEQ = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s07b", "s08", "s09", "s10",
       "s11", "s12", "s13"]
COV = [
    {"item": "موضع الافتخار", "scene_ids": ["s02"], "keywords": ["افتخار"]},
    {"item": "الفيضان", "scene_ids": ["s03"], "keywords": ["الفيضان"]},
    {"item": "قيمة المحافظة على الماء", "scene_ids": ["s05", "s10"], "keywords": ["المية"]},
    {"item": "أدوات الربط", "scene_ids": ["s06"], "keywords": ["يربط"]},
    {"item": "المفعول به", "scene_ids": ["s07", "s07b"], "keywords": ["مفعول"]},
]
L.write(OUT, SEQ, SEQ + ["s14", "s15", "s16"], COV, part_title="لم ألوث ماء النهر")
