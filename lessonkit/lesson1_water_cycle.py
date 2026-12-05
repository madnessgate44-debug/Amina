#!/usr/bin/env python3
"""Build the 3.2 manifest for science-g5-t1-u9-l3-water-cycle.

The ten recorded lines of docs/text-to-animation/TIMELINE-water-cycle.md are kept verbatim with
their measured durations. Scenes that the film does not have yet (hook, noor beats between board
blocks, ask branches, reexplain, recall, close) get new vowelled lines and estimated durations
(430 ms per word + 600 ms, per GENERATOR_PROMPT rule 13).
"""
import json, math, os

LID = "science-g5-t1-u9-l3-water-cycle"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..",
                   "docs/text-to-animation/corpus/%s.manifest.json" % LID)

def est(line):
    n = len([w for w in line.split() if any(ch.isalnum() for ch in w)])
    return int(round((n * 430 + 600) / 10.0)) * 10

STR = {
    "cyc_sea": "١. البحر",
    "cyc_evap": "٢. تبخّر",
    "cyc_cloud": "٣. سحابة",
    "cyc_rain": "٤. مطر ونهر",
    "cyc_back": "الدورة ترجع من الأول",
    "panel_right": "تبخّر: الماية بتبقى بخار",
    "panel_left": "تكاثف: البخار بيبقى نقط",
    "evap": "بخار",
    "cond": "تكاثف",
    "heat_lbl": "الشمس بتسخّن",
    "hand_lbl": "الإيد المبلولة بتنشف",
    "cloud_lbl": "السحابة بتتقل",
    "rain_fall": "المطر بينزل",
    "path_river": "المطر يمشي في النهر",
    "back_sea": "ويرجع للبحر",
    "cycle_name": "دورة الماء",
    "cycle_steps": "الشمس ترفع ← السحابة ترجّع ← النهر يوصّل",
    "sun_role": "الشمس هي اللي بترفع الماية",
    "stop_cycle": "لو الشمس غابت الدورة تقف",
    "ans_card": "الإجابة: الدورة تقف",
}

def step(t, op, key=None, method=None, element=None):
    s = {"t_ms": t, "op": op}
    if element: s["element"] = element
    if key: s["text_key"] = key
    if method: s["method"] = method
    return s

def board(template, plate, steps):
    return {"template": template, "plate": plate, "steps": steps}

SEQ_PLATE = "board/sequence_plate.png"
CMP_PLATE = "board/comparison_plate.png"
CARD_PLATE = "board/text_card_plate.png"

def scene(sid, kind, cam, dm, ex, line, caption, duration, topic, supports="page", note=None,
          pose=None, noor_state="talking", brd=None, expect=None, links=None, nxt=None, audio=None):
    s = {
        "id": sid, "kind": kind, "cam": cam,
        "concept_id": LID + "_c1", "kb_ref": LID,
        "noor_state": noor_state, "display_method": dm,
        "example_id": ex, "line": line, "caption_text": caption,
        "audio": audio or (sid + ".wav"), "duration_ms": duration,
    }
    if cam == "noor_cam":
        s["visual"] = {"kind": "pose", "pose": pose or "talk_front", "shot": "near"}
    else:
        s["visual"] = {"kind": "board"}
        s["board"] = brd
    sr = {"lesson_id": LID, "topic_label": topic, "supports": supports}
    if note: sr["note"] = note
    s["source_ref"] = sr
    s["cut"] = {"in": "cut"} if cam == "noor_cam" else {"in": "dissolve", "ms": 300}
    if expect: s["expect"] = expect
    if links: s["links"] = links
    if nxt: s["next"] = nxt
    return s

S = []

S.append(scene(
    "s01", "hook", "noor_cam", "noor_only", "general",
    "يَا أَمِينَة، فِكْرِي مَعَايَا: المَيَّة اللِّي فِي البَحْر، بُكْرَة تِرْجَع تَانِي لِنَفْس المَكَان؟",
    "المية بتلف وترجع لنفس المكان", est("يَا أَمِينَة، فِكْرِي مَعَايَا: المَيَّة اللِّي فِي البَحْر، بُكْرَة تِرْجَع تَانِي لِنَفْس المَكَان؟"),
    "سؤال الافتتاح", "extension", "سؤال افتتاحي مش على الصفحة", pose="talk_front", nxt="s02"))

# --- recorded n01
S.append(scene(
    "s02", "explain", "board_cam", "sequence", "ex_sea",
    "بصّ على البحر ده. الشمس بتسخّنه كل يوم من أول الصبح.",
    "الشمس بتسخّن مية البحر فيطلع منها بخار", 5600,
    "الشمس والبحر (TIMELINE n01)",
    brd=board("sequence", SEQ_PLATE, [
        step(0, "draw", "cyc_sea", "sequence", "cycle_nodes"),
        step(900, "item", "cyc_evap", "sequence"),
        step(1800, "item", "cyc_cloud", "sequence"),
        step(2700, "item", "cyc_rain", "sequence"),
        step(3600, "line", None, "sequence"),
        step(4400, "mark", "cyc_back", "sequence")]), nxt="s03"))

S.append(scene(
    "s03", "explain", "board_cam", "comparison", "ex_sea",
    "الماية اللي فوق بتبدأ تطلع بخار، خفيف جدًا وما بنشوفهوش.",
    "البخار خفيف وما بنشوفهوش بس هو موجود", 6240,
    "التبخّر (TIMELINE n02)",
    brd=board("comparison", CMP_PLATE, [
        step(0, "draw", "panel_right", "comparison", "two_panels"),
        step(1200, "item", "evap", "comparison"),
        step(2400, "mark", "heat_lbl", "comparison")]), nxt="s04"))

S.append(scene(
    "s04", "explain", "noor_cam", "noor_only", "general",
    "خَلِّينَا نِمْشِي مَعَ المَيَّة خُطْوَة خُطْوَة، مِنْ لَحْظَة مَا الشَّمْس تِلْمِسْهَا.",
    "رحلة المية من البحر للسحابة وللأرض", est("خَلِّينَا نِمْشِي مَعَ المَيَّة خُطْوَة خُطْوَة، مِنْ لَحْظَة مَا الشَّمْس تِلْمِسْهَا."),
    "وصل بين المراحل", "extension", "جملة ربط بين البلوكات في الفيلم",
    pose="talk_front", nxt="s05"))

S.append(scene(
    "s05", "explain", "board_cam", "comparison", "general",
    "زي إيدك المبلولة لما تنشف في الهوا: الماية ما اختفتش، بقت بخار.",
    "الإيد بتنشف لأن الماية بتبقى بخار في الهوا", 5920,
    "مثال الإيد المبلولة (TIMELINE n03)",
    brd=board("comparison", CMP_PLATE, [
        step(0, "draw", "hand_lbl", "comparison", "wet_hand"),
        step(1500, "item", "evap", "comparison")]), nxt="s06"))

S.append(scene(
    "s06", "explain", "board_cam", "comparison", "ex_cloud",
    "البخار بيطلع لفوق، ولما يقابل برودة السما بيتحوّل نقط صغيرة.",
    "البرودة بتحوّل البخار نقط ماية صغيرة", 7120,
    "التكاثف (TIMELINE n04)",
    brd=board("comparison", CMP_PLATE, [
        step(0, "draw", "panel_left", "comparison", "two_panels"),
        step(1200, "item", "cond", "comparison"),
        step(2400, "mark", "cloud_lbl", "comparison")]), nxt="s07"))

S.append(scene(
    "s07", "explain", "noor_cam", "noor_only", "general",
    "الْمَيَّة مَا بْتَخْتَفِيش، هِيَّ بَسِّ بِتْغَيَّر شَكْلَهَا، وِدِي أَهَم حَاجَة فِي الدَّرْس.",
    "المية بتغير شكلها وما بتختفيش", est("الْمَيَّة مَا بْتَخْتَفِيش، هِيَّ بَسِّ بِتْغَيَّر شَكْلَهَا، وِدِي أَهَم حَاجَة فِي الدَّرْس."),
    "الفكرة الرئيسة", "page", pose="encourage", noor_state="encouraging", nxt="s08"))

S.append(scene(
    "s08", "explain", "board_cam", "comparison", "ex_cloud",
    "النقط بتلمّ نفسها وتبني سحابة، والسحابة بتكبر وتبقى تقيلة.",
    "النقط بتتجمع وتكوّن سحابة تقيلة", 5880,
    "تكوّن السحابة (TIMELINE n05)",
    brd=board("comparison", CMP_PLATE, [
        step(0, "item", "cloud_lbl", "comparison"),
        step(1800, "mark", "cond", "comparison")]), nxt="s09"))

S.append(scene(
    "s09", "explain", "board_cam", "sequence", "ex_cloud",
    "ولما تتقل خالص، الماية بترجع تنزل مطر على الأرض.",
    "السحابة التقيلة بتنزل مطر", 5400,
    "المطر (TIMELINE n06)",
    brd=board("sequence", SEQ_PLATE, [
        step(0, "draw", "rain_fall", "sequence", "rain"),
        step(1500, "item", "path_river", "sequence")]), nxt="s10"))

S.append(scene(
    "s10", "explain", "noor_cam", "noor_only", "general",
    "خُدِي بَالِك، الْمَطَر مِش نِهَايَة الْحِكَايَة، هُوَّ بَسِّ رَاجِع لِلْأَرْض تَانِي.",
    "المطر رجوع المية للأرض", est("خُدِي بَالِك، الْمَطَر مِش نِهَايَة الْحِكَايَة، هُوَّ بَسِّ رَاجِع لِلْأَرْض تَانِي."),
    "رجوع المية", "page", pose="talk_front", nxt="s11"))

S.append(scene(
    "s11", "explain", "board_cam", "sequence", "ex_cloud",
    "المطر يمشي في الشرقات وفي النهر، ويرجع للبحر من حيث بدأ.",
    "المطر بيمشي في النهر ويرجع للبحر", 5880,
    "الرجوع للنهر والبحر (TIMELINE n07)",
    brd=board("sequence", SEQ_PLATE, [
        step(0, "item", "path_river", "sequence"),
        step(1600, "item", "back_sea", "sequence")]), nxt="s12"))

S.append(scene(
    "s12", "explain", "board_cam", "text_card", "general",
    "ودي اسمها دورة الماء: الشمس ترفع، والسحابة ترجّع، والنهر يوصّل.",
    "ثلاث خطوات بتعمل دورة كاملة", 8040,
    "اسم الدورة (TIMELINE n08)",
    brd=board("text_card", CARD_PLATE, [
        step(0, "draw", "cycle_name", "text_card", "mind_map"),
        step(1200, "item", "cycle_steps", "text_card"),
        step(2400, "mark", "sun_role", "text_card")]), nxt="s13"))

S.append(scene(
    "s13", "explain", "noor_cam", "noor_only", "general",
    "تَعَالِي نِرَاجِع الحِكَايَة كُلَّهَا مَرَّة وَاحِدَة، مِنْ غَيْر مَا نِسْتَعْجِل خَالِص.",
    "مراجعة سريعة لخطوات الدورة", est("تَعَالِي نِرَاجِع الحِكَايَة كُلَّهَا مَرَّة وَاحِدَة، مِنْ غَيْر مَا نِسْتَعْجِل خَالِص."),
    "مراجعة قبل إعادة الشرح", "extension", "جملة ربط قبل إعادة الشرح",
    pose="encourage", noor_state="encouraging", nxt="s14"))

S.append(scene(
    "s14", "reexplain", "board_cam", "text_card", "ex_cloud",
    "خَلَاص، إِحْنَا قُلْنَا السَّحَابَة بْتَرْجِع الْمَيَّة مَطَر، وَالنَّهْر يْوَصِّلْهَا لِلْبَحْر.",
    "المية بترجع للأرض مطر وبعدين تكمل رحلتها", est("خَلَاص، إِحْنَا قُلْنَا السَّحَابَة بْتَرْجِع الْمَيَّة مَطَر، وَالنَّهْر يْوَصِّلْهَا لِلْبَحْر."),
    "إعادة شرح الرجوع", "page",
    brd=board("text_card", CARD_PLATE, [
        step(0, "draw", "cycle_steps", "text_card", "summary_card"),
        step(1500, "mark", "back_sea", "text_card")]), nxt="s15"))

S.append(scene(
    "s15", "ask", "noor_cam", "noor_only", "general",
    "طيب لو الشمس اختفت يوم كامل، إيه اللي هيحصل للدورة؟",
    "إيه اللي يحصل لو الشمس غابت", 5120,
    "سؤال الشمس والدورة (TIMELINE n09)",
    pose="listen_tilt", noor_state="listening",
    expect={
        "surface": "chips", "mode": "tap_or_voice",
        "choices": [
            {"id": "c_ok", "label": "الدورة تقف", "correct": True,
             "accept_phrases": ["الدورة تقف", "تقف", "بتقف", "هتقف"], "next": "s16"},
            {"id": "c_keep", "label": "الدورة تكمل زي ما هي", "correct": False,
             "accept_phrases": ["تكمل", "هتكمل", "الدورة تكمل"], "next": "s18"},
            {"id": "c_more", "label": "المطر يزيد", "correct": False,
             "accept_phrases": ["المطر يزيد", "يزيد", "هيزيد"], "next": "s18"},
        ],
        "retry_next": "s19", "timeout_ms": 6000, "timeout_next": "s23",
        "give_answer_next": "s20", "max_attempts": 2,
    }, nxt=None))

S.append(scene(
    "s16", "react", "board_cam", "text_card", "general",
    "بَرَافُو يَا أَمِينَة! مَنْ غَيْر شَمْس مَافِيش تَبَخُّر، وَمِنْ غَيْر تَبَخُّر مَافِيش دَوْرَة أَصْلًا.",
    "الشمس محرّك الدورة كله", est("بَرَافُو يَا أَمِينَة! مَنْ غَيْر شَمْس مَافِيش تَبَخُّر، وَمِنْ غَيْر تَبَخُّر مَافِيش دَوْرَة أَصْلًا."),
    "تأكيد الإجابة", "page", noor_state="celebrating",
    brd=board("text_card", CARD_PLATE, [
        step(0, "draw", "sun_role", "text_card", "praise_card"),
        step(1500, "item", "ans_card", "text_card")]), nxt="s17"))

S.append(scene(
    "s17", "praise", "noor_cam", "noor_only", "general",
    "إِنْتَي فَهِمْتِي الْفِكْرَة كُلَّهَا، وَدِي أَحْسَن حَاجَة حَصَلَت النَّهَارْدَة.",
    "فهمت الفكرة كلها", est("إِنْتَي فَهِمْتِي الْفِكْرَة كُلَّهَا، وَدِي أَحْسَن حَاجَة حَصَلَت النَّهَارْدَة."),
    "مدح", "extension", "جملة مدح مش على الصفحة",
    pose="celebrate", noor_state="celebrating", nxt="s21"))

# --- branches out of the ask
S.append(scene(
    "s18", "react", "noor_cam", "noor_only", "general",
    "لَأ لَأ، خُدِي وَقْتِك. الشَّمْس هِيَّ اللِّي بَتَرْفَع الْمَيَّة، مِش حَاجَة تَانْيَة.",
    "الشمس هي اللي بترفع المية", est("لَأ لَأ، خُدِي وَقْتِك. الشَّمْس هِيَّ اللِّي بَتَرْفَع الْمَيَّة، مِش حَاجَة تَانْيَة."),
    "تصحيح لطيف", "extension", "فرع إجابة غلط، مش على الصفحة",
    pose="gentle_correct", noor_state="gentle_correct", nxt="s19"))

S.append(scene(
    "s19", "react", "noor_cam", "noor_only", "general",
    "مِش مُشْكِلَة، نِجَرِّب تَانِي بِهُدُوء. فَكِّرِي: إِيهْ اللِّي بَيِحْصَل لِلْمَيَّة لَوْ مَافِيش شَمْس؟",
    "جربي تاني بهدوء", est("مِش مُشْكِلَة، نِجَرِّب تَانِي بِهُدُوء. فَكِّرِي: إِيهْ اللِّي بَيِحْصَل لِلْمَيَّة لَوْ مَافِيش شَمْس؟"),
    "إعادة المحاولة", "extension", "فرع إعادة المحاولة، مش على الصفحة",
    pose="encourage", noor_state="encouraging", nxt="s15"))

S.append(scene(
    "s20", "explain", "board_cam", "text_card", "general",
    "أَنَا أَقُولْهَا: لَوِ الشَّمْس غَابَت، الْمَيَّة مَاتِطْلَعْش بُخَار، وَالدَّوْرَة تِقِف خَالِص.",
    "من غير الشمس الدورة تقف", est("أَنَا أَقُولْهَا: لَوِ الشَّمْس غَابَت، الْمَيَّة مَاتِطْلَعْش بُخَار، وَالدَّوْرَة تِقِف خَالِص."),
    "الإجابة بعد المحاولات", "page",
    brd=board("text_card", CARD_PLATE, [
        step(0, "draw", "ans_card", "text_card", "answer_card"),
        step(1200, "item", "stop_cycle", "text_card")]), nxt="s17"))

S.append(scene(
    "s23", "react", "noor_cam", "noor_only", "general",
    "خد نفس وفكّر... وبعدين نقول الإجابة مع بعض.",
    "خدي نفسك وفكري قبل الإجابة", 5080,
    "وقفة تفكير (TIMELINE n10)",
    pose="think", noor_state="thinking", nxt="s20"))

S.append(scene(
    "s21", "recall", "board_cam", "sequence", "general",
    "خَلِّينَا نِفْتَكِر سَوَا: إِحْنَا بَدَأْنَا الْحِكَايَة مِنْ فِين؟",
    "ابدأ من أول خطوة في الدورة", est("خَلِّينَا نِفْتَكِر سَوَا: إِحْنَا بَدَأْنَا الْحِكَايَة مِنْ فِين؟"),
    "تذكير بالبداية", "extension", "سؤال تذكير، مش على الصفحة",
    brd=board("sequence", SEQ_PLATE, [
        step(0, "mark", "cyc_sea", "sequence"),
        step(1200, "item", "cyc_evap", "sequence")]),
    links={"lesson_id": LID, "scene_id": "s02"}, nxt="s22"))

S.append(scene(
    "s22", "close", "noor_cam", "noor_only", "general",
    "الْمَرَّة الْجَايَة نِشُوف الْمَيَّة وَهِيَّ بْتَكَوِّن سَحَابَة قُدَّام عَيْنِيك، سَلَام يَا أَمِينَة.",
    "نشوف السحابة المرة الجاية", est("الْمَرَّة الْجَايَة نِشُوف الْمَيَّة وَهِيَّ بْتَكَوِّن سَحَابَة قُدَّام عَيْنِيك، سَلَام يَا أَمِينَة."),
    "خاتمة", "extension", "خاتمة الدرس، مش على الصفحة",
    pose="wave_close", noor_state="talking", nxt=None))

SEQUENCE = ["s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10",
            "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s21", "s22"]
PART_IDS = SEQUENCE[:-2] + ["s18", "s19", "s20", "s23"] + SEQUENCE[-2:]

M = {
    "schema_version": "3.2",
    "lesson_id": LID,
    "subject": "science",
    "grade": "5",
    "language": "ar-EG",
    "title": "إلى أين يذهب الماء؟ دورة الماء",
    "role": "full",
    "method": "sequence",
    "voice": {"engine": "gemini-tts", "voice": "Kore",
              "instructions": "Egyptian Arabic, warm female teacher"},
    "kb_ref": "sci_g5_t1_u9_l3",
    "audio_status": "pending",
    "prop": {"id": "glass_lid", "label": "كوباية ماية بغطا", "kind": "model"},
    "source": {"book": "كتاب العلوم — الصف الخامس الابتدائي — الفصل الدراسي الأول",
               "unit": "الوحدة التاسعة",
               "lesson_title": "إلى أين يذهب الماء؟ دورة الماء",
               "pages": "98-101"},
    "examples": [
        {"id": "ex_sea", "label": "الشمس تسخّن ماء البحر فيطلع بخار"},
        {"id": "ex_cloud", "label": "السحابة ترجّع الماية مطر يرجع للنهر والبحر"},
    ],
    "coverage": [
        {"item": "التبخّر", "scene_ids": ["s02", "s03", "s05"], "keywords": ["بخار"]},
        {"item": "التكاثف", "scene_ids": ["s06", "s08"], "keywords": ["تكاثف"]},
        {"item": "البرودة", "scene_ids": ["s06"], "keywords": ["برودة"]},
        {"item": "المطر", "scene_ids": ["s09", "s11"], "keywords": ["مطر"]},
        {"item": "دورة الماء", "scene_ids": ["s12"], "keywords": ["دورة"]},
        {"item": "دور الشمس", "scene_ids": ["s02", "s15", "s16"], "keywords": ["الشمس"]},
        {"item": "رجوع المية للنهر والبحر", "scene_ids": ["s11"], "keywords": ["النهر"]},
    ],
    "strings": STR,
    "sequence": SEQUENCE,
    "parts": [{"id": "p1", "title": "دورة الماء", "scene_ids": PART_IDS}],
    "scenes": S,
}

M["duration_target_s"] = round(sum(s["duration_ms"] for s in S) / 1000.0, 2)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(M, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("wrote", OUT, "scenes", len(S), "duration_s", M["duration_target_s"])
for s in S:
    print(" ", s["id"], s["cam"], s["kind"], len(s["line"].split()), "words", s["duration_ms"], "ms")
