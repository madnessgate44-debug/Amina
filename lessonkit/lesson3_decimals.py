#!/usr/bin/env python3
"""Manifest for docs/text-to-animation/corpus/math-ar-u1-l1-decimals-place-value.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk import Lesson, board, step

LID = "math-ar-u1-l1-decimals-place-value"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                   "docs/text-to-animation/corpus/%s.manifest.json" % LID)

STR = {
    "pv_table": "جدول القيمة المكانية",
    "pv_units": "الوحدات",
    "pv_tenths": "أجزاء من عشرة",
    "pv_hundredths": "أجزاء من مئة",
    "pv_thousandths": "أجزاء من ألف",
    "num_065": "٠٫٦٥",
    "num_127": "١٫٢٧",
    "num_875": "٠٫٨٧٥",
    "lbl_bird1": "الطير الأول",
    "lbl_bird2": "الطير التاني",
    "lbl_bird3": "الطير التالت",
    "lbl_qarun": "بحيرة قارون",
    "lbl_read": "نقرأ الرقم من مكانه",
}

L = Lesson(
    LID, "math", "5", "الكسور العشرية حتى الجزء من ألف", "place_value", "math_g5_u1_l1",
    {"id": "bird_scale", "label": "ميزان صغير لوزن الطيور", "kind": "model"},
    {"book": "كتاب الرياضيات — الصف الخامس الابتدائي — الفصل الدراسي الأول",
     "unit": "الوحدة الأولى", "lesson_title": "الكسور العشرية حتى الجزء من ألف", "pages": "3-6"},
    [{"id": "ex_bird1", "label": "وزن الطير الأول خمسة وستين من المية كيلو"},
     {"id": "ex_bird3", "label": "وزن الطير التالت تمنمية وخمسة وسبعين من الألف كيلو"}],
    STR)

L.sc("s01", "hook", "noor_cam", "noor_only", "general",
     "يَا أَمِينَة، فِي بُحَيْرَة قَارُون فِي الْفَيُّوم بِيِيجُوا طُيُور كَتِيرَة، وَنِقِيس وِزْنَهَا بِالْكِيلُو.",
     "طيور بحيرة قارون وأوزانها", "سؤال الافتتاح", supports="extension",
     note="سؤال افتتاحي مش على الصفحة", nxt="s02")

L.sc("s02", "explain", "board_cam", "place_value", "ex_bird1",
     "الْوَزْن خَمْسَة وِسِتِّين مِنْ الْمِيَّة كِيلُو، بِنِكْتُبُه بِفَاصِلَة عَشْرِيَّة صِفْر فَاصِلَة سِتَّة خَمْسَة.",
     "الوزن مكتوب بفاصلة عشرية", "كتابة العدد العشري",
     brd=board("place_value", [step(0, "draw", "pv_table", "place_value", "pv_table"),
                               step(1200, "number", "num_065", "place_value"),
                               step(2600, "mark", "pv_hundredths", "place_value")]), nxt="s03")

L.sc("s03", "explain", "board_cam", "number_line", "ex_bird1",
     "عَلَى خَط الْأَعْدَاد، خَمْسَة وِسِتِّين مِنْ الْمِيَّة أَقْرَب لِلْوَاحِد مِنْهَا لِلصِّفْر.",
     "الوزن قريب من واحد كيلو", "الوزن على خط الأعداد",
     brd=board("number_line", [step(0, "draw", "num_065", "number_line", "number_line"),
                               step(1600, "mark", "lbl_bird1", "number_line")]), nxt="s04")

L.sc("s04", "explain", "noor_cam", "noor_only", "general",
     "وَالْخَانَة اللِّي بَعْد الْفَاصِلَة لَهَا اسْم، وِدِي اللِّي هَنِتْعَلَّمْهَا النَّهَارْدَة.",
     "أسماء الخانات بعد الفاصلة", "أسماء الخانات", pose="talk_front", nxt="s05")

L.sc("s05", "explain", "board_cam", "place_value", "general",
     "بَعْد الْفَاصِلَة أَجْزَاء مِنْ عَشَرَة، وَبَعْدِهَا أَجْزَاء مِنْ مِيَّة، وَفِي الْآخِر أَجْزَاء مِنْ أَلْف.",
     "ترتيب الخانات بعد الفاصلة", "أسماء الخانات",
     brd=board("place_value", [step(0, "draw", "pv_tenths", "place_value", "pv_table"),
                               step(1200, "item", "pv_hundredths", "place_value"),
                               step(2400, "item", "pv_thousandths", "place_value")]), nxt="s06")

L.sc("s06", "explain", "board_cam", "place_value", "ex_bird3",
     "الطَّيْر التَّالِت وَزْنُه تُمْنُمِيَّة وَخَمْسَة وِسَبْعِين مِنْ الْأَلْف، الرَّقْم الْأَخِير فِي خَانَة الْأَلْف.",
     "الرقم الأخير في خانة الألف", "خانة الأجزاء من ألف",
     brd=board("place_value", [step(0, "draw", "lbl_bird3", "place_value", "pv_table"),
                               step(1200, "number", "num_875", "place_value"),
                               step(2600, "mark", "pv_thousandths", "place_value")]), nxt="s07")

L.sc("s07", "explain", "noor_cam", "noor_only", "general",
     "وَعَشَان كِدَه، لَمَّا نِقْرَأ الرَّقْم بِنِعْرَف قِيمَة كُل رَقْم فِيه مِنْ مَكَانُه.",
     "قيمة الرقم من مكانه", "قيمة كل رقم", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s08", "ask", "noor_cam", "noor_only", "general",
     "الرَّقْم صِفْر فَاصِلَة تُمْنُمِيَّة خَمْسَة وِسَبْعِين، إِيهْ الرَّقْم اللِّي فِي خَانَة الْأَلْف؟",
     "رقم خانة الألف في الوزن", "سؤال الخانة", pose="listen_tilt", noor_state="listening",
     expect={"surface": "chips", "mode": "tap_or_voice",
             "choices": [
                 {"id": "c_ok", "label": "خمسة", "correct": True,
                  "accept_phrases": ["خمسة"], "next": "s09"},
                 {"id": "c_8", "label": "تمنية", "correct": False,
                  "accept_phrases": ["تمنية"], "next": "s14"},
                 {"id": "c_7", "label": "سبعة", "correct": False,
                  "accept_phrases": ["سبعة"], "next": "s14"},
                 {"id": "c_0", "label": "صفر", "correct": False,
                  "accept_phrases": ["صفر"], "next": "s14"}],
             "retry_next": "s15", "timeout_ms": 6000, "timeout_next": "s15",
             "give_answer_next": "s16", "max_attempts": 2})

L.sc("s09", "react", "board_cam", "place_value", "general",
     "صَح! الرَّقْم خَمْسَة هُوَّ اللِّي فِي خَانَة الْأَلْف، لِأَنَّهَا تَالْتَة خَانَة بَعْد الْفَاصِلَة.",
     "خانة الألف هي التالتة بعد الفاصلة", "تأكيد الإجابة", noor_state="celebrating",
     brd=board("place_value", [step(0, "mark", "pv_thousandths", "place_value"),
                               step(1400, "number", "num_875", "place_value")]), nxt="s10")

L.sc("s10", "reexplain", "board_cam", "number_line", "ex_bird3",
     "نِشُوفْهَا عَلَى خَط الْأَعْدَاد: تُمْنُمِيَّة وَخَمْسَة وِسَبْعِين مِنْ الْأَلْف قَرِيبَة مِنْ وَاحِد.",
     "قريب جدا من واحد كيلو", "إعادة الشرح على خط الأعداد",
     brd=board("number_line", [step(0, "draw", "num_875", "number_line", "number_line"),
                               step(1600, "mark", "lbl_bird3", "number_line")]), nxt="s11")

L.sc("s11", "praise", "noor_cam", "noor_only", "general",
     "إِنْتَي عَرَفْتِي تِقْرَأي الرَّقْم وَتُحَدِّدِي قِيمَة كُل رَقْم فِيه، بَرَافُو.",
     "قراءة الرقم وتحديد القيم", "مدح", supports="extension",
     note="جملة مدح مش على الصفحة", pose="celebrate", noor_state="celebrating", nxt="s12")

L.sc("s12", "recall", "board_cam", "place_value", "general",
     "خَلِّينَا نِفْتَكِر: أَوَّل خَانَة بَعْد الْفَاصِلَة اسْمَهَا إِيهْ؟",
     "تذكير بأول خانة بعد الفاصلة", "تذكير", supports="extension",
     note="سؤال تذكير مش على الصفحة",
     brd=board("place_value", [step(0, "mark", "pv_tenths", "place_value")]),
     links={"lesson_id": LID, "scene_id": "s05"}, nxt="s13")

L.sc("s13", "close", "noor_cam", "noor_only", "general",
     "الْمَرَّة الْجَايَة نِجْمَع وَنِطْرَح الْأَعْدَاد الْعَشَرِيَّة، سَلَام يَا أَمِينَة.",
     "الجمع والطرح المرة الجاية", "خاتمة", supports="extension",
     note="خاتمة الدرس مش على الصفحة", pose="wave_close", nxt=None)

L.sc("s14", "react", "noor_cam", "noor_only", "general",
     "لَأ، خُدِي وَقْتِك. عُدِّي الْخَانَات بَعْد الْفَاصِلَة وَاحِدَة وَاحِدَة، وَالْأَخِيرَة خَانَة الْأَلْف.",
     "عدي الخانات بعد الفاصلة", "تصحيح لطيف", supports="extension",
     note="فرع إجابة غلط، مش على الصفحة", pose="gentle_correct",
     noor_state="gentle_correct", nxt="s15")

L.sc("s15", "react", "noor_cam", "noor_only", "general",
     "مِش مُشْكِلَة، نِجَرِّب تَانِي. شُوفِي الرَّقْم كَام رَقْم بَعْد الْفَاصِلَة؟",
     "جربي تاني بهدوء", "إعادة المحاولة", supports="extension",
     note="فرع إعادة المحاولة، مش على الصفحة", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s16", "explain", "board_cam", "place_value", "general",
     "أَنَا أَقُولْهَا: خَانَة الْأَلْف هِيَّ التَّالْتَة بَعْد الْفَاصِلَة، وَالرَّقْم فِيهَا خَمْسَة.",
     "خانة الألف تالتة بعد الفاصلة", "الإجابة بعد المحاولات",
     brd=board("place_value", [step(0, "draw", "pv_table", "place_value", "pv_table"),
                               step(1400, "mark", "pv_thousandths", "place_value")]), nxt="s09")

SEQ = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10",
       "s11", "s12", "s13"]
COV = [
    {"item": "قراءة العدد العشري", "scene_ids": ["s02", "s06"], "keywords": ["فاصلة"]},
    {"item": "القيمة المكانية", "scene_ids": ["s05"], "keywords": ["أجزاء"]},
    {"item": "خانة الأجزاء من ألف", "scene_ids": ["s06", "s16"], "keywords": ["الألف"]},
    {"item": "أوزان طيور بحيرة قارون", "scene_ids": ["s01", "s02"], "keywords": ["قارون"]},
    {"item": "الوزن على خط الأعداد", "scene_ids": ["s03"], "keywords": ["أقرب"]},
]
L.write(OUT, SEQ, SEQ + ["s14", "s15", "s16"], COV, part_title="الكسور العشرية حتى الجزء من ألف")
