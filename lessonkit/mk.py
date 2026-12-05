#!/usr/bin/env python3
"""Shared builder for corpus lesson manifests (schema_version 3.2).

One Lesson per lesson; sc() appends a scene, write() emits the manifest JSON.
Durations: pass duration=None to estimate with 430 ms per word + 600 ms (GENERATOR_PROMPT 13).
"""
import json

PLATES = {
    "rounding_hill": "board/hill_plate.png", "number_line": "board/line_plate2.png",
    "place_value": "board/pv_plate.png", "coins_notes": "board/coins_plate.png",
    "base_ten_blocks": "board/base_ten_blocks_plate.png", "bar_model": "board/bar_model_plate.png",
    "map": "board/map_plate.png", "comparison": "board/comparison_plate.png",
    "sequence": "board/sequence_plate.png", "text_card": "board/text_card_plate.png",
}


def est(line):
    n = len([w for w in line.split() if any(ch.isalnum() for ch in w)])
    return int(round((n * 430 + 600) / 10.0)) * 10


def step(t, op, key=None, method=None, element=None):
    s = {"t_ms": t, "op": op}
    if element:
        s["element"] = element
    if key:
        s["text_key"] = key
    if method:
        s["method"] = method
    return s


def board(template, steps):
    return {"template": template, "plate": PLATES[template], "steps": steps}


class Lesson:
    def __init__(self, lesson_id, subject, grade, title, method, kb_ref, prop, source,
                 examples, strings, book=None):
        self.lid = lesson_id
        self.scenes = []
        self.strings = strings
        self.m = {
            "schema_version": "3.2", "lesson_id": lesson_id, "subject": subject, "grade": grade,
            "language": "ar-EG", "title": title, "role": "full", "method": method,
            "voice": {"engine": "gemini-tts", "voice": "Kore",
                      "instructions": "Egyptian Arabic, warm female teacher"},
            "kb_ref": kb_ref, "audio_status": "pending", "prop": prop, "source": source,
            "examples": examples, "strings": strings,
        }

    def sc(self, sid, kind, cam, dm, ex, line, caption, topic, duration=None,
           supports="page", note=None, pose=None, noor_state="talking",
           brd=None, expect=None, links=None, nxt=None):
        d = est(line) if duration is None else duration
        s = {"id": sid, "kind": kind, "cam": cam, "concept_id": self.lid + "_c1",
             "kb_ref": self.lid, "noor_state": noor_state, "display_method": dm,
             "example_id": ex, "line": line, "caption_text": caption,
             "audio": sid + ".wav", "duration_ms": d}
        if cam == "noor_cam":
            s["visual"] = {"kind": "pose", "pose": pose or "talk_front", "shot": "near"}
        else:
            s["visual"] = {"kind": "board"}
            s["board"] = brd
        sr = {"lesson_id": self.lid, "topic_label": topic, "supports": supports}
        if note:
            sr["note"] = note
        s["source_ref"] = sr
        s["cut"] = {"in": "cut"} if cam == "noor_cam" else {"in": "dissolve", "ms": 300}
        if expect:
            s["expect"] = expect
        if links:
            s["links"] = links
        if nxt:
            s["next"] = nxt
        self.scenes.append(s)
        return s

    def write(self, out, sequence, part_ids, coverage=None, part_title="الدرس"):
        m = dict(self.m)
        m["coverage"] = coverage or []
        m["sequence"] = sequence
        m["parts"] = [{"id": "p1", "title": part_title, "scene_ids": part_ids}]
        m["scenes"] = self.scenes
        m["duration_target_s"] = round(sum(s["duration_ms"] for s in self.scenes) / 1000.0, 2)
        with open(out, "w", encoding="utf-8") as f:
            json.dump(m, f, ensure_ascii=False, indent=2)
            f.write("\n")
        print("wrote", out, "scenes", len(self.scenes), "duration_s", m["duration_target_s"])
        for s in self.scenes:
            print("  ", s["id"], s["cam"], s["kind"], s["display_method"],
                  len(s["line"].split()), "words", s["duration_ms"], "ms")
        return m
