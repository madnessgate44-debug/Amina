#!/usr/bin/env python3
"""Validate Miss Noor lesson manifests (schema_version 3.2).

Usage:
  python3 lessonkit/validate_lesson.py PATH [PATH ...] [--previous PREV.json] [--audio-dir DIR]

PATH is a manifest .json, or a folder. In a folder every *.json manifest is checked, and every
lesson *.md (a corpus lesson) must have a sibling <name>.manifest.json or <name>.json, otherwise
that lesson fails rule S00. Output: one line per rule per lesson, PASS / FAIL / SKIP, details
indented under a FAIL. Exit code 0 only if no rule FAILs. SKIP is never counted as a pass.
Standard library only.
"""
import argparse, json, os, re, sys, unicodedata, wave

HERE = os.path.dirname(os.path.abspath(__file__))
SCHEMA_PATH = os.path.join(HERE, "manifest.schema.json")

# Fixed registries, mirrored from src/lessons/boardPlates.ts and src/lessons/manifest.ts.
BOARD_PLATES = {
    "rounding_hill": "board/hill_plate.png", "number_line": "board/line_plate2.png",
    "place_value": "board/pv_plate.png", "coins_notes": "board/coins_plate.png",
    "base_ten_blocks": "board/base_ten_blocks_plate.png", "bar_model": "board/bar_model_plate.png",
    "map": "board/map_plate.png", "comparison": "board/comparison_plate.png",
    "sequence": "board/sequence_plate.png", "text_card": "board/text_card_plate.png",
}
SAFE = {"x": 3, "y": 9, "w": 94, "h": 76}
POSES = {"talk_front", "listen_tilt", "think", "encourage", "gentle_correct", "celebrate", "wave_close", "hook_tray"}
# display_method registry from LESSON_SCENE_MANIFEST 3.1; noor_only is for noor_cam.
DISPLAY_METHODS = {"number_line", "rounding_hill", "base_ten_blocks", "ten_frame", "abacus", "coins_notes",
                   "bar_model", "hundred_chart", "balance_scale", "ruler", "place_value", "map", "sequence",
                   "comparison", "text_card", "noor_only"}
# Words never used in a line (masculine imperative to a girl, pointing). Compared after diacritic strip.
MASC_IMPERATIVE = {"شوف", "افتكر", "جرب", "بص", "ركز", "قول", "خد", "حاول", "اعمل", "فكر", "استنى", "اسمع", "اكتب", "ارسم", "لاحظ", "تعال"}
POINTING = {"شاور", "شاوري", "بشاور", "بتشاور", "نشاور", "اشاور", "اشير", "اشيري", "تشير", "تشيري", "نشير", "الاشارة", "الاشاره"}
DIGITS = re.compile(r"[0-9\u0660-\u0669\u06F0-\u06F9]")
LATIN_DIGITS = re.compile(r"[0-9]")
DIAC = re.compile(r"[\u0640\u064B-\u065F\u0670]")

def norm(s):
    s = DIAC.sub("", unicodedata.normalize("NFC", s))
    s = re.sub("[\u0623\u0625\u0622]", "\u0627", s)
    s = s.replace("\u0649", "\u064A").replace("\u0629", "\u0647")
    return s

def words(s):
    return [w for w in re.split(r"\s+", s.strip()) if re.search(r"\w", w)]

def tokens(s):
    return [t for t in re.findall(r"[\w\u0600-\u06FF]+", norm(s))]

# ---------- tiny JSON-schema subset (type, enum, required, properties, items, pattern, minimum, minItems, minLength, $ref) ----------
def _type_ok(v, t):
    return {"object": isinstance(v, dict), "array": isinstance(v, list), "string": isinstance(v, str),
            "number": isinstance(v, (int, float)) and not isinstance(v, bool), "boolean": isinstance(v, bool),
            "null": v is None}.get(t, True)

def schema_errors(v, sch, root, path="$"):
    out = []
    if "$ref" in sch:
        node = root
        for part in sch["$ref"].lstrip("#/").split("/"):
            node = node[part]
        return schema_errors(v, node, root, path)
    if "enum" in sch and v not in sch["enum"]:
        out.append(f"{path}: {v!r} not in {sch['enum']}")
    if "type" in sch:
        ts = sch["type"] if isinstance(sch["type"], list) else [sch["type"]]
        if not any(_type_ok(v, t) for t in ts):
            out.append(f"{path}: expected {'/'.join(ts)}")
            return out
    if isinstance(v, str):
        if "pattern" in sch and not re.search(sch["pattern"], v):
            out.append(f"{path}: {v!r} does not match {sch['pattern']}")
        if "minLength" in sch and len(v) < sch["minLength"]:
            out.append(f"{path}: empty string")
    if isinstance(v, (int, float)) and not isinstance(v, bool) and "minimum" in sch and v < sch["minimum"]:
        out.append(f"{path}: {v} below minimum {sch['minimum']}")
    if isinstance(v, dict):
        for r in sch.get("required", []):
            if r not in v:
                out.append(f"{path}: missing required '{r}'")
        for k, sub in sch.get("properties", {}).items():
            if k in v:
                out += schema_errors(v[k], sub, root, f"{path}.{k}")
    if isinstance(v, list):
        if "minItems" in sch and len(v) < sch["minItems"]:
            out.append(f"{path}: needs at least {sch['minItems']} items")
        if "items" in sch:
            for i, it in enumerate(v):
                out += schema_errors(it, sch["items"], root, f"{path}[{i}]")
    return out

# ---------- rules ----------
def scene_methods(m, ex_id):
    ms = set()
    for s in m["scenes"]:
        if s.get("example_id") != ex_id:
            continue
        if s.get("display_method") and s["display_method"] != "noor_only":
            ms.add(s["display_method"])
        for x in s.get("display_methods") or []:
            ms.add(x)
        for st in (s.get("board") or {}).get("steps", []):
            if st.get("method"):
                ms.add(st["method"])
    return ms

def targets(s):
    e = s.get("expect") or {}
    t = [s.get("next"), e.get("retry_next"), e.get("timeout_next"), e.get("give_answer_next")]
    t += [c.get("next") for c in e.get("choices", [])]
    return [x for x in t if x]

def rules(m, prev, audio_dir, audio_note=""):
    """Return list of (rule_id, title, status, details)."""
    R = []
    def add(rid, title, errs, status=None):
        R.append((rid, title, status or ("FAIL" if errs else "PASS"), errs))
    scenes = m["scenes"]
    byid = {s["id"]: s for s in scenes if isinstance(s, dict) and "id" in s}
    seq = [byid[i] for i in m.get("sequence", []) if i in byid]
    lines = [(s["id"], s.get("line", "")) for s in scenes]

    e = []
    for s in scenes:
        if not s.get("audio") or not (s.get("duration_ms", 0) > 0): e.append(f"{s['id']}: audio or duration_ms missing")
        v = s.get("visual") or {}
        if s.get("cam") == "board_cam":
            b = s.get("board") or {}
            if v.get("kind") != "board": e.append(f"{s['id']}: board_cam visual.kind is not board")
            if v.get("src"): e.append(f"{s['id']}: board_cam names an image src")
            plate = b.get("plate")
            if not plate: e.append(f"{s['id']}: board_cam has no plate")
            else:
                known = BOARD_PLATES.get(b.get("template"))
                if not known: e.append(f"{s['id']}: template {b.get('template')} has no painted plate")
                elif known != plate: e.append(f"{s['id']}: plate {plate} is not the plate for {b.get('template')} ({known})")
            if not b.get("steps"): e.append(f"{s['id']}: board_cam has no board.steps")
            for st in b.get("steps", []):
                if not (0 <= st.get("t_ms", -1) < s.get("duration_ms", 0)): e.append(f"{s['id']}: board step {st.get('op')} at {st.get('t_ms')}ms is outside the scene")
        elif s.get("cam") == "noor_cam":
            if v.get("kind") == "pose" and v.get("pose") not in POSES: e.append(f"{s['id']}: pose {v.get('pose')} is not in the pose bank")
            if v.get("kind") == "board": e.append(f"{s['id']}: noor_cam cannot be the board")
            if v.get("kind") not in ("pose", "board") and not v.get("src"): e.append(f"{s['id']}: noor_cam has neither a pose nor a source")
        if (s.get("verify") or {}).get("face_match") is False: e.append(f"{s['id']}: face_match is false")
        ids = {o["id"] for o in s.get("objects", [])}
        present = set((s.get("verify") or {}).get("objects_present", []))
        for i in ids - present: e.append(f"{s['id']}: object {i} not verified present")
        for o in s.get("overlays", []):
            if o["object"] not in ids: e.append(f"{s['id']}: overlay names unknown object {o['object']}")
            r = o.get("rect")
            if r and not (r["x"] >= SAFE["x"] and r["y"] >= SAFE["y"] and r["x"] + r["w"] <= SAFE["x"] + SAFE["w"] and r["y"] + r["h"] <= SAFE["y"] + SAFE["h"]):
                e.append(f"{s['id']}: overlay {o['object']} leaves the safe zone")
    add("R01", "scene structure: audio, cam, plate, pose bank, board steps in range, overlays", e)

    e = []
    ex = [s for s in scenes if s["kind"] == "ask"]
    for s in ex:
        x = s.get("expect") or {}
        ch = x.get("choices") or []
        if x.get("surface") == "board_tap" and s["cam"] != "board_cam": e.append(f"{s['id']}: board_tap on a noor_cam ask")
        if not ch: e.append(f"{s['id']}: ask has no choices"); continue
        if not any(c.get("correct") and c.get("next") for c in ch): e.append(f"{s['id']}: no correct branch")
        if not any(not c.get("correct") and c.get("next") for c in ch): e.append(f"{s['id']}: no wrong branch")
        for k in ("retry_next", "timeout_next", "give_answer_next", "max_attempts"):
            if k not in x: e.append(f"{s['id']}: ask has no {k}")
        for c in ch:
            ap = c.get("accept_phrases") or []
            if not ap: e.append(f"{s['id']}: choice {c['id']} has no accept_phrases")
            if any(DIGITS.search(p) for p in ap): e.append(f"{s['id']}: choice {c['id']} accept_phrases contain digits")
    add("R02", "ask scenes: correct, wrong, retry, timeout, give-answer, accept_phrases without digits", e)

    e = []
    for i in m["sequence"]:
        if i not in byid: e.append(f"sequence: unknown scene {i}")
    for s in scenes:
        for t in targets(s):
            if t not in byid: e.append(f"{s['id']}: target {t} does not exist")
    for p in m["parts"]:
        inpart = set(p["scene_ids"])
        for i in p["scene_ids"]:
            if i not in byid: e.append(f"part {p['id']}: unknown scene {i}"); continue
            for t in targets(byid[i]):
                if t not in inpart: e.append(f"part {p['id']}: {i} branches to {t} outside the part")
    add("R03", "targets exist and every branch stays inside its part", e)

    e = []
    reach, stack = set(), list(m["sequence"])
    while stack:
        i = stack.pop()
        if i in reach or i not in byid: continue
        reach.add(i); stack += targets(byid[i])
    for s in scenes:
        if s["id"] not in reach: e.append(f"{s['id']}: not reachable from the sequence")
    add("R04", "every scene is reachable", e)

    e = []
    if m.get("mode") != "reel":
        if not any(s["kind"] == "ask" for s in seq): e.append("no ask in sequence")
        if not any(s["kind"] == "reexplain" for s in scenes): e.append("no reexplain")
        if not any(s["kind"] == "recall" for s in seq): e.append("no recall in sequence")
        if not any(s["cam"] == "noor_cam" for s in seq): e.append("no noor_cam scene in sequence")
        if not any(s["cam"] == "board_cam" for s in seq): e.append("no board_cam scene in sequence")
        run = 1
        for i in range(1, len(seq)):
            run = run + 1 if seq[i]["cam"] == seq[i - 1]["cam"] else 1
            if run > 2: e.append(f"three {seq[i]['cam']} scenes in a row at {seq[i]['id']}"); break
        for s in scenes:
            if s["kind"] == "reexplain" and s["cam"] != "board_cam": e.append(f"{s['id']}: reexplain is not board_cam")
            if s["kind"] == "recall":
                lk = s.get("links")
                if not lk or not lk.get("lesson_id") or not lk.get("scene_id"): e.append(f"{s['id']}: recall has no links")
    add("R05", "lesson shape: ask, reexplain, recall, both cams, max 2 same cam in a row, reexplain on board, recall links", e)

    e = []
    def talking_ends(label, lst):
        if lst:
            for x in (lst[0], lst[-1]):
                if x.get("noor_state") != "talking": e.append(f"{label}: scene {x['id']} is {x.get('noor_state')}, first and last must be talking")
    talking_ends("lesson", seq)
    for p in m["parts"]:
        talking_ends(f"part {p['id']}", [byid[i] for i in p["scene_ids"] if i in byid][:1] + [byid[i] for i in p["scene_ids"] if i in byid][-1:])
    add("R06", "noor_state talking on the first and last scene of the lesson and of each part", e)

    e = []
    for i, l in lines:
        n = len(words(l))
        if not 8 <= n <= 14: e.append(f"{i}: {n} words")
    add("R07", "line is 8 to 14 words", e)

    e = [f"{i}: digit in line" for i, l in lines if DIGITS.search(l)]
    add("R08", "no digits in a spoken line (Latin or Arabic-Indic)", e)

    e = []
    for i, l in lines:
        for t in tokens(l):
            if t in MASC_IMPERATIVE: e.append(f"{i}: masculine address '{t}'")
    add("R09", "feminine address: no masculine imperative from the fixed list (see CHOICES in the report)", e)

    e = []
    for s in scenes:
        for fld, txt in (("line", s.get("line", "")), ("caption_text", s.get("caption_text", ""))):
            for t in tokens(txt):
                if t in POINTING: e.append(f"{s['id']}.{fld}: pointing word '{t}'")
    for k, v in (m.get("strings") or {}).items():
        for t in tokens(str(v)):
            if t in POINTING: e.append(f"strings.{k}: pointing word '{t}'")
    add("R10", "Noor never points: no pointing words in lines, captions, strings", e)

    e = []
    for s in scenes:
        c, l = s.get("caption_text", ""), s.get("line", "")
        ct, lt = tokens(c), tokens(l)
        copy = ct == lt or (len(ct) >= 4 and len(ct) >= 0.7 * len(lt) and " ".join(ct) in " ".join(lt))
        if copy: e.append(f"{s['id']}: caption is a copy of the line")
        if LATIN_DIGITS.search(c): e.append(f"{s['id']}: caption has Latin digits")
        for ch in ":+=/؟":
            if ch in c: e.append(f"{s['id']}: caption contains '{ch}'")
    add("R11", "caption is an explanation: not the line, Arabic-Indic digits only, none of : + = / ؟", e)

    e = []
    seen = {}
    for i, l in lines:
        k = norm(l).strip()
        if k in seen: e.append(f"{i}: same line as {seen[k]}")
        seen[k] = i
    add("R12", "lines are unique within the lesson", e)

    if prev is None:
        R.append(("R13", "not copied from the previous lesson, prop differs (needs --previous)", "SKIP", ["no --previous given"]))
    else:
        e = []
        pl = {norm(s.get("line", "")).strip() for s in prev.get("scenes", [])}
        for i, l in lines:
            if norm(l).strip() in pl: e.append(f"{i}: line copied from the previous lesson")
        if m["prop"]["id"] == (prev.get("prop") or {}).get("id"): e.append(f"prop {m['prop']['id']} is the previous lesson's prop")
        add("R13", "not copied from the previous lesson, prop differs", e)

    e = []
    for s in scenes:
        dm = s.get("display_method")
        if dm not in DISPLAY_METHODS: e.append(f"{s['id']}: display_method {dm} not in registry")
        if s["cam"] == "noor_cam" and dm != "noor_only": e.append(f"{s['id']}: noor_cam display_method must be noor_only")
        if s["cam"] == "board_cam":
            if dm == "noor_only": e.append(f"{s['id']}: board_cam cannot be noor_only")
            t = (s.get("board") or {}).get("template")
            if t != dm: e.append(f"{s['id']}: board.template {t} != display_method {dm}")
        dms = s.get("display_methods")
        if dms:
            if dms[0] != dm: e.append(f"{s['id']}: display_methods[0] {dms[0]} != display_method {dm}")
            if len(set(dms)) < 2: e.append(f"{s['id']}: display_methods needs 2+ different methods")
            for st in (s.get("board") or {}).get("steps", []):
                if st.get("method") and st["method"] not in dms: e.append(f"{s['id']}: step method {st['method']} not in display_methods")
    add("R14", "display_method in registry, board.template equals it, display_methods chain well formed", e)

    allm = set()
    for s in scenes:
        if s.get("display_method") not in (None, "noor_only"): allm.add(s["display_method"])
        allm |= set(s.get("display_methods") or [])
    add("R15", "at least 2 different display methods in the lesson", [] if len(allm) >= 2 else [f"only {sorted(allm) or 'none'}"])

    e = []
    exids = [x["id"] for x in m.get("examples", [])]
    if len(exids) < 2: e.append(f"{len(exids)} worked examples, at least 2 required")
    for x in exids:
        if len(scene_methods(m, x)) < 2: e.append(f"example {x} explained with {sorted(scene_methods(m, x)) or 'no method'}, needs 2+ different methods")
    for s in scenes:
        if s.get("example_id") not in ("general", *exids): e.append(f"{s['id']}: example_id {s.get('example_id')} unknown")
    add("R16", "2+ worked examples; each example explained through 2+ different methods", e)

    e = []
    for s in scenes:
        if s["kind"] == "reexplain":
            earlier = [x for x in scenes[:scenes.index(s)] if x["kind"] == "explain" and x.get("example_id") == s.get("example_id") and x.get("cam") == "board_cam"]
            if earlier and earlier[-1].get("display_method") == s.get("display_method"):
                e.append(f"{s['id']}: reexplain uses the same method ({s.get('display_method')}) as {earlier[-1]['id']}")
    add("R17", "reexplain uses a different method than the explain it repeats", e)

    e = []
    cov = m.get("coverage") or []
    for c in cov:
        def scene_text(x):
            keys = [st_.get(k) for st_ in (x.get("board") or {}).get("steps", []) for k in ("text_key", "from_key", "to_key")]
            return " ".join([x.get("line", ""), x.get("caption_text", "")] + [(m.get("strings") or {}).get(k, "") for k in keys if k])
        txt = " ".join(norm(scene_text(byid[i])) for i in c["scene_ids"] if i in byid)
        for i in c["scene_ids"]:
            if i not in byid: e.append(f"coverage '{c['item']}': unknown scene {i}")
        for k in c["keywords"]:
            if norm(k) not in txt: e.append(f"coverage '{c['item']}': keyword '{k}' not in line, caption or board text of {c['scene_ids']}")
    add("R18", "every coverage keyword appears in the cited scenes", e, None if cov else "SKIP")
    if not cov: R[-1] = ("R18", R[-1][1], "SKIP", ["no coverage claims in this manifest"])

    e = []
    st = m.get("strings") or {}
    for s in scenes:
        for step in (s.get("board") or {}).get("steps", []):
            if step.get("text"): e.append(f"{s['id']}: raw text in a board step, use text_key")
            for k in ("text_key", "from_key", "to_key"):
                if step.get(k) and step[k] not in st: e.append(f"{s['id']}: {k} '{step[k]}' not in strings")
    for k, v in st.items():
        if LATIN_DIGITS.search(str(v)): e.append(f"strings.{k}: Latin digits, use Arabic-Indic")
    add("R19", "board text only through strings; Arabic-Indic digits in strings", e)

    e = []
    for s in scenes:
        sr = s.get("source_ref") or {}
        if sr.get("supports") == "extension" and not sr.get("note"): e.append(f"{s['id']}: extension without note")
    add("R20", "source_ref: an extension scene carries a note", e)

    if not audio_dir:
        R.append(("R21", "duration_ms within 200 ms of the audio file (needs rendered audio)", "SKIP", ["no audio folder found for this lesson" + (f" (looked in {audio_note})" if audio_note else "")]))
    else:
        e, checked, skipped = [], 0, []
        for s in scenes:
            p = os.path.join(audio_dir, os.path.basename(s.get("audio", "")))
            if not os.path.isfile(p): skipped.append(f"{s['id']}: {p} missing"); continue
            if not p.lower().endswith(".wav"): skipped.append(f"{s['id']}: {os.path.basename(p)} is not wav, duration not read"); continue
            try:
                with wave.open(p) as w: d = w.getnframes() / w.getframerate() * 1000
            except Exception as ex: skipped.append(f"{s['id']}: unreadable ({ex})"); continue
            checked += 1
            if abs(d - s["duration_ms"]) > 200: e.append(f"{s['id']}: audio {d:.0f} ms vs duration_ms {s['duration_ms']}")
        if m.get("audio_status") == "pending" and not checked:
            R.append(("R21", "duration_ms within 200 ms of the audio file", "SKIP", ["audio_status pending, no audio files"] + skipped[:3]))
        elif skipped and not e:
            R.append(("R21", "duration_ms within 200 ms of the audio file", "FAIL", [f"{len(skipped)} audio files not checkable"] + skipped[:5]))
        else:
            add("R21", "duration_ms within 200 ms of the audio file", e + skipped[:5])
    return R

def load_json(p):
    with open(p, encoding="utf-8") as f: return json.load(f)

def repo_root(start):
    """Nearest parent of start that contains public/lessons, else None."""
    d = os.path.abspath(start)
    while True:
        if os.path.isdir(os.path.join(d, "public", "lessons")):
            return d
        nd = os.path.dirname(d)
        if nd == d:
            return None
        d = nd

def resolve_audio_dir(path, m):
    """Find the rendered audio folder for this lesson without guessing.

    Only two locations count, both tied to this lesson:
      1. an audio/ folder beside the manifest;
      2. <repo>/public/lessons/<lesson_id>/audio, the repo's own layout.
    Returns (dir or None, searched paths as a short string).
    """
    md = os.path.dirname(os.path.abspath(path))
    cands = [os.path.join(md, "audio")]
    lid = str(m.get("lesson_id") or "").strip()
    root = repo_root(md)
    if lid and root:
        cands.append(os.path.join(root, "public", "lessons", lid, "audio"))
    for c in cands:
        if os.path.isdir(c):
            return c, ""
    return None, ", ".join(os.path.relpath(c) for c in cands)

def check_manifest(path, prev, audio_dir, schema):
    label = os.path.relpath(path)
    out = []
    try:
        m = load_json(path)
    except Exception as ex:
        return label, [("S01", "valid JSON", "FAIL", [str(ex)])]
    errs = schema_errors(m, schema, schema)
    out.append(("S01", "matches manifest.schema.json", "FAIL" if errs else "PASS", errs))
    sv = m.get("schema_version") if isinstance(m, dict) else None
    out.append(("S02", "schema_version is 3.2", "PASS" if str(sv) == "3.2" else "FAIL", [] if str(sv) == "3.2" else [f"schema_version {sv!r}"]))
    if errs or str(sv) != "3.2":
        out.append(("R**", "content rules not run: structure invalid", "FAIL", ["fix S01/S02 first"]))
        return label, out
    note = ""
    if audio_dir is None:
        audio_dir, note = resolve_audio_dir(path, m)
    try:
        out += rules(m, prev, audio_dir, note)
    except Exception as ex:
        out.append(("R**", "content rules crashed", "FAIL", [f"{type(ex).__name__}: {ex}"]))
    return label, out

def collect(paths):
    items = []  # (kind, path)
    for p in paths:
        if os.path.isdir(p):
            for root, _, fs in sorted(os.walk(p)):
                names = sorted(fs)
                for f in names:
                    fp = os.path.join(root, f)
                    if f.endswith(".json"): items.append(("manifest", fp))
                    elif f.endswith(".md") and f.upper() != "README.MD":
                        stem = f[:-3]
                        sib = [os.path.join(root, stem + s) for s in (".manifest.json", ".json")]
                        if not any(os.path.isfile(x) for x in sib): items.append(("nomanifest", fp))
        else:
            items.append(("manifest", p))
    return items

def short(label):
    b = os.path.basename(label)
    return os.path.basename(os.path.dirname(label)) if b == "manifest.json" else b

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--previous"); ap.add_argument("--audio-dir")
    ap.add_argument("--max-details", type=int, default=6)
    a = ap.parse_args()
    schema = load_json(SCHEMA_PATH)
    prev = load_json(a.previous) if a.previous else None
    results = []
    for kind, p in collect(a.paths):
        if kind == "nomanifest":
            results.append((os.path.relpath(p), [("S00", "lesson has a manifest (<name>.manifest.json or <name>.json)", "FAIL", ["no manifest found next to this lesson text"])]))
        else:
            results.append(check_manifest(p, prev, a.audio_dir, schema))
    bad = 0
    for label, rs in results:
        print(f"== {label}")
        for rid, title, st, det in rs:
            print(f"  {st:<4} {rid}  {title}" + (f"  [{len(det)}]" if det and st != "PASS" else ""))
            if st != "PASS":
                for d in det[: a.max_details]: print(f"         - {d}")
                if len(det) > a.max_details: print(f"         - ... {len(det) - a.max_details} more")
    print("\nSUMMARY (lesson, pass/fail/skip, failing rules)")
    for label, rs in results:
        f = [r[0] for r in rs if r[2] == "FAIL"]
        bad += bool(f)
        print(f"  {'FAIL' if f else 'PASS'}  {short(label):<60} pass={sum(r[2]=='PASS' for r in rs)} fail={len(f)} skip={sum(r[2]=='SKIP' for r in rs)}  {','.join(f)}")
    print(f"\n{len(results) - bad}/{len(results)} lessons pass")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
