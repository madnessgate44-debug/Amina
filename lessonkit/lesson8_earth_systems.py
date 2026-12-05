#!/usr/bin/env python3
"""Manifest for docs/text-to-animation/corpus/science-g5-t2-u10-l1-earth-systems.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk import Lesson, board, step

LID = "science-g5-t2-u10-l1-earth-systems"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                   "docs/text-to-animation/corpus/%s.manifest.json" % LID)

STR = {
    "sys_geo": "الغلاف الصخري",
    "sys_hydro": "الغلاف المائي",
    "sys_atmo": "الغلاف الجوي",
    "sys_bio": "المحيط الحيوي",
    "bar_water": "سطح الأرض: مية ويابسة",
    "bar_pct": "المية: واحد وسبعين في المية",
    "bar_salt": "مالحة: ستة وتسعين ونص في المية",
    "bar_fresh": "عذبة: تلاتة ونص في المية",
    "inter_soil": "التربة بتدي النبات مغذيات",
    "lbl_four": "أربع أنظمة",
}

L = Lesson(
    LID, "science", "5", "أنظمة الأرض: الغلاف المائي والمحيط الحيوي", "comparison", "sci_g5_u10_l1",
    {"id": "four_spheres", "label": "أربع كرات ملونة لأنظمة الأرض", "kind": "model"},
    {"book": "كتاب العلوم — الصف الخامس الابتدائي — الفصل الدراسي الثاني",
     "unit": "الوحدة العاشرة", "lesson_title": "أنظمة الأرض: الغلاف المائي والمحيط الحيوي",
     "pages": "11-13"},
    [{"id": "ex_hydro", "label": "الغلاف المائي يغطي واحد وسبعين في المية من سطح الأرض"},
     {"id": "ex_inter", "label": "التربة بتدي النبات مغذيات"}],
    STR)

L.sc("s01", "hook", "noor_cam", "noor_only", "general",
     "يَا أَمِينَة، كُل حَاجَة حَوَالِينَا فِي الْأَرْض بِيِرْتَبِطُوا بَعْض، وِدِي الْفِكْرَة اللِّي هَنِشُوفْهَا.",
     "كل حاجة في الأرض مرتبطة ببعض", "سؤال الافتتاح", supports="extension",
     note="سؤال افتتاحي مش على الصفحة", nxt="s02")

L.sc("s02", "explain", "board_cam", "comparison", "general",
     "الْأَرْض عِنْدَهَا أَرْبَع أَنْظِمَة: الْغِلَاف الصَّخْرِي، وَالْغِلَاف الْمَائِي، وَالْغِلَاف الْجَوِّي، وَالْمُحِيط الْحَيَوِي.",
     "أنظمة الأرض الأربعة", "أنظمة الأرض الأربعة",
     brd=board("comparison", [step(0, "draw", "sys_geo", "comparison", "four_spheres"),
                              step(1400, "item", "sys_hydro", "comparison"),
                              step(2800, "item", "sys_atmo", "comparison"),
                              step(4200, "item", "sys_bio", "comparison")]), nxt="s03")

L.sc("s03", "explain", "board_cam", "bar_model", "ex_hydro",
     "الْمَيَّة تِغَطِّي وَاحِد وِسَبْعِين فِي الْمِيَّة مِنْ سَطْح الْأَرْض، وَالْبَاقِي يَابِسَة.",
     "المية تغطي أغلب سطح الأرض", "نسبة المية على السطح",
     brd=board("bar_model", [step(0, "draw", "bar_water", "bar_model", "surface_bar"),
                             step(1600, "item", "bar_pct", "bar_model")]), nxt="s04")

L.sc("s04", "explain", "noor_cam", "noor_only", "general",
     "وَمِنْ الْمَيَّة دِي كُلَّهَا، سِتَّة وِتِسْعِين وَنُص فِي الْمِيَّة مَالْحَة، وَالْبَاقِي مَيَّة عَذْبَة.",
     "أغلب مية الأرض مالحة", "المالحة والعذبة", pose="talk_front", nxt="s05")

L.sc("s05", "explain", "board_cam", "text_card", "ex_hydro",
     "الْمَيَّة الْعَذْبَة تِلَاتَة وَنُص فِي الْمِيَّة بَسِّ، وَأَغْلَبْهَا مُتْجَمِّدَة فِي الْجَلِيد.",
     "المية العذبة قليلة وأغلبها متجمدة", "المية العذبة",
     brd=board("text_card", [step(0, "draw", "bar_salt", "text_card", "ratio_card"),
                             step(1500, "item", "bar_fresh", "text_card")]), nxt="s06")

L.sc("s06", "explain", "board_cam", "text_card", "ex_inter",
     "وَالْمُحِيط الْحَيَوِي هُوَ كُل الْكَائِنَات الْحَيَّة، وِدِي عِنْدَهَا عَلَاقَة مَعَ الْغِلَاف الصَّخْرِي.",
     "المحيط الحيوي بيتفاعل مع الغلاف الصخري", "المحيط الحيوي",
     brd=board("text_card", [step(0, "draw", "sys_bio", "text_card", "system_card"),
                             step(1500, "item", "inter_soil", "text_card")]), nxt="s07")

L.sc("s07", "explain", "noor_cam", "noor_only", "general",
     "الْمِثَال الْوَاضِح: النَّبَات بِيِخُد مَغْذِيَّات مِنْ التُّرَاب، وَالتُّرَاب جُزْء مِنْ الْغِلَاف الصَّخْرِي.",
     "النبات والتربة مثال تفاعل", "مثال التفاعل", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s08", "ask", "noor_cam", "noor_only", "general",
     "الْمَيَّة تِغَطِّي كَام فِي الْمِيَّة مِنْ سَطْح الْأَرْض، تِخْتَارِي إِيهْ؟",
     "نسبة المية على سطح الأرض", "سؤال النسبة", pose="listen_tilt", noor_state="listening",
     expect={"surface": "chips", "mode": "tap_or_voice",
             "choices": [
                 {"id": "c_ok", "label": "واحد وسبعين في المية", "correct": True,
                  "accept_phrases": ["واحد وسبعين"], "next": "s09"},
                 {"id": "c_21", "label": "واحد وعشرين في المية", "correct": False,
                  "accept_phrases": ["واحد وعشرين"], "next": "s14"},
                 {"id": "c_50", "label": "خمسين في المية", "correct": False,
                  "accept_phrases": ["خمسين"], "next": "s14"},
                 {"id": "c_96", "label": "ستة وتسعين ونص في المية", "correct": False,
                  "accept_phrases": ["ستة وتسعين"], "next": "s14"}],
             "retry_next": "s15", "timeout_ms": 6000, "timeout_next": "s15",
             "give_answer_next": "s16", "max_attempts": 2})

L.sc("s09", "react", "board_cam", "text_card", "general",
     "صَح! الْمَيَّة تِغَطِّي وَاحِد وِسَبْعِين فِي الْمِيَّة، وَمِنْهَا سِتَّة وِتِسْعِين وَنُص مَالْحَة.",
     "المية بتغطي أغلب السطح", "تأكيد الإجابة", noor_state="celebrating",
     brd=board("text_card", [step(0, "draw", "bar_pct", "text_card", "praise_card"),
                             step(1400, "item", "bar_salt", "text_card")]), nxt="s10")

L.sc("s10", "reexplain", "board_cam", "comparison", "ex_inter",
     "نِفْهَمْهَا تَانِي: لَمَّا النَّبَات يِخُد مَيَّة مِنْ التُّرَاب، دِي عَلَاقَة بَيْن الْغِلَاف الْمَائِي وَالْحَيَوِي.",
     "علاقة بين الغلاف المائي والحيوي", "إعادة شرح التفاعل",
     brd=board("comparison", [step(0, "draw", "sys_hydro", "comparison", "two_panels"),
                              step(1600, "item", "sys_bio", "comparison")]), nxt="s11")

L.sc("s11", "praise", "noor_cam", "noor_only", "general",
     "بَرَافُو، إِنْتَي عَرَفْتِي الْأَنْظِمَة الْأَرْبَعَة وَعَرَفْتِي إِزَّاي بِيِرْتَبْطُوا.",
     "عرفتي الأنظمة الأربعة", "مدح", supports="extension",
     note="جملة مدح مش على الصفحة", pose="celebrate", noor_state="celebrating", nxt="s12")

L.sc("s12", "recall", "board_cam", "text_card", "general",
     "خَلِّينَا نِفْتَكِر: أَكْبَر جُزْء مِنْ مَيَّة الْأَرْض اسْمَه إِيهْ؟",
     "تذكير بأكبر جزء من المية", "تذكير", supports="extension",
     note="سؤال تذكير مش على الصفحة",
     brd=board("text_card", [step(0, "mark", "bar_salt", "text_card")]),
     links={"lesson_id": LID, "scene_id": "s05"}, nxt="s13")

L.sc("s13", "close", "noor_cam", "noor_only", "general",
     "الْمَرَّة الْجَايَة نِشُوف الْغِلَاف الْجَوِّي وَإِزَّاي بِيِحْمِي الْأَرْض، سَلَام يَا أَمِينَة.",
     "الغلاف الجوي المرة الجاية", "خاتمة", supports="extension",
     note="خاتمة الدرس مش على الصفحة", pose="wave_close", nxt=None)

L.sc("s14", "react", "noor_cam", "noor_only", "general",
     "لَأ، الرَّقْم دَه بَعِيد. الْمَيَّة تِغَطِّي أَكْثَر مِنْ نُص السَّطْح، جَرِّبِي تَانِي بِهُدُوء.",
     "المية بتغطي أكثر من نص السطح", "تصحيح لطيف", supports="extension",
     note="فرع إجابة غلط، مش على الصفحة", pose="gentle_correct",
     noor_state="gentle_correct", nxt="s15")

L.sc("s15", "react", "noor_cam", "noor_only", "general",
     "مِش مُشْكِلَة، فَكِّرِي فِي الشَّكْل اللِّي شُفْنَاه عَلَى الْبُورْد، وَقُولِي الرَّقْم.",
     "فكري في الشكل على البورد", "إعادة المحاولة", supports="extension",
     note="فرع إعادة المحاولة، مش على الصفحة", pose="encourage",
     noor_state="encouraging", nxt="s08")

L.sc("s16", "explain", "board_cam", "bar_model", "general",
     "أَنَا أَقُولْهَا: الْمَيَّة تِغَطِّي وَاحِد وِسَبْعِين فِي الْمِيَّة مِنْ سَطْح الْأَرْض.",
     "الجواب واحد وسبعين في المية", "الإجابة بعد المحاولات",
     brd=board("bar_model", [step(0, "draw", "bar_water", "bar_model", "surface_bar"),
                             step(1400, "mark", "bar_pct", "bar_model")]), nxt="s09")

SEQ = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10",
       "s11", "s12", "s13"]
COV = [
    {"item": "أنظمة الأرض الأربعة", "scene_ids": ["s02"], "keywords": ["الغلاف"]},
    {"item": "نسبة المية على السطح", "scene_ids": ["s03", "s16"], "keywords": ["سبعين"]},
    {"item": "المية المالحة والعذبة", "scene_ids": ["s04", "s05"], "keywords": ["مالحة"]},
    {"item": "المحيط الحيوي", "scene_ids": ["s06"], "keywords": ["الحيوي"]},
    {"item": "تفاعل الأنظمة", "scene_ids": ["s07", "s10"], "keywords": ["علاقة"]},
]
L.write(OUT, SEQ, SEQ + ["s14", "s15", "s16"], COV, part_title="أنظمة الأرض")
