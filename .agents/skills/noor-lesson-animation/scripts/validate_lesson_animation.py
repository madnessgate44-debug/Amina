#!/usr/bin/env python3
"""Validate Noor lesson-animation packages with Python's standard library only."""
import argparse
import json
import sys
from pathlib import Path

METHODS = {
    "cycle", "process_chain", "system_map", "mind_map", "comparison_split",
    "cutaway_anatomy", "classification_tree", "number_line", "place_value",
    "bar_model", "balance_scale", "ruler", "timeline", "map_route",
    "dialogue_exchange", "metaphor_reveal", "experiment", "question_reveal",
    "geometry_transform",
}

def obj(parent, key, errors, label=None):
    value = parent.get(key) if isinstance(parent, dict) else None
    if not isinstance(value, dict):
        errors.append(f"{label or key} must be an object")
        return {}
    return value

def arr(parent, key, errors, label=None):
    value = parent.get(key) if isinstance(parent, dict) else None
    if not isinstance(value, list):
        errors.append(f"{label or key} must be an array")
        return []
    return value

def unique_ids(items, label, errors):
    seen = set()
    for index, item in enumerate(items):
        if not isinstance(item, dict):
            errors.append(f"{label}[{index}] must be an object")
            continue
        value = item.get("id")
        if not isinstance(value, str) or not value:
            errors.append(f"{label}[{index}] is missing a non-empty id")
        elif value in seen:
            errors.append(f"{label}: duplicate id {value!r}")
        seen.add(value)

def time_range(item, duration, label, errors):
    if not isinstance(item, dict):
        errors.append(f"{label} must be an object")
        return None
    start, end = item.get("start_ms"), item.get("end_ms")
    if not isinstance(start, int) or not isinstance(end, int):
        errors.append(f"{label}: start_ms/end_ms must be integers")
        return None
    if start < 0 or end <= start:
        errors.append(f"{label}: invalid time range {start}..{end}")
    if isinstance(duration, int) and duration > 0 and end > duration:
        errors.append(f"{label}: ends at {end}ms beyond timeline {duration}ms")
    return (start, end)

def refs_exist(values, ref_ids, label, errors):
    if not isinstance(values, list) or not values:
        errors.append(f"{label}: at least one source reference is required")
        return
    missing = [value for value in values if not isinstance(value, str) or value not in ref_ids]
    if missing:
        errors.append(f"{label}: unknown or non-string source refs {sorted(map(str, missing))}")

def validate(data, require_ready=False):
    errors = []
    if not isinstance(data, dict):
        return ["manifest root must be an object"]
    if data.get("schema_version") != "1.0":
        errors.append("schema_version must be '1.0'")
    valid_status = {"DRAFT", "ASSET_BLOCKED", "RENDER_BLOCKED", "RENDERED_UNVERIFIED", "VERIFIED"}
    if data.get("status") not in valid_status:
        errors.append("status is missing or invalid")

    lesson = obj(data, "lesson", errors)
    source = obj(data, "source", errors)
    kb = obj(data, "knowledge_base", errors)
    narration = obj(data, "narration", errors)
    timeline = obj(data, "timeline", errors)
    layers = obj(data, "layers", errors)
    renderer = obj(data, "renderer", errors)
    assets = arr(data, "assets", errors)
    duration = timeline.get("duration_ms")

    for key in ("lesson_id", "subject", "grade", "language", "title"):
        if not isinstance(lesson.get(key), str) or not lesson.get(key).strip():
            errors.append(f"lesson.{key} is required")
    for key in ("curriculum_record", "book", "unit", "lesson_title", "pages"):
        if not isinstance(source.get(key), str) or not source.get(key).strip():
            errors.append(f"source.{key} is required")

    source_refs = arr(source, "refs", errors)
    unique_ids(source_refs, "source.refs", errors)
    ref_ids = {r.get("id") for r in source_refs if isinstance(r, dict) and isinstance(r.get("id"), str)}
    if not ref_ids:
        errors.append("source.refs must contain at least one valid reference")

    concepts = arr(kb, "concepts", errors)
    objectives = arr(kb, "objectives", errors)
    misconceptions = arr(kb, "misconceptions", errors)
    unique_ids(concepts, "knowledge_base.concepts", errors)
    unique_ids(objectives, "knowledge_base.objectives", errors)
    unique_ids(misconceptions, "knowledge_base.misconceptions", errors)
    concept_ids = {c.get("id") for c in concepts if isinstance(c, dict) and isinstance(c.get("id"), str)}
    if not concept_ids:
        errors.append("knowledge_base.concepts must contain at least one concept")
    if not objectives:
        errors.append("knowledge_base.objectives must contain at least one objective")
    for group_name, records in (("concepts", concepts), ("objectives", objectives)):
        for item in records:
            if not isinstance(item, dict):
                continue
            if not isinstance(item.get("statement"), str) or not item.get("statement").strip():
                errors.append(f"knowledge_base.{group_name}/{item.get('id','?')}: statement is required")
            refs_exist(item.get("source_refs"), ref_ids, f"knowledge_base.{group_name}/{item.get('id','?')}", errors)
    for item in misconceptions:
        if not isinstance(item, dict):
            continue
        if not item.get("misconception") or not item.get("correction"):
            errors.append(f"misconception {item.get('id','?')}: misconception and correction are required")
        refs_exist(item.get("source_refs"), ref_ids, f"misconception/{item.get('id','?')}", errors)

    if not isinstance(duration, int) or duration <= 0:
        errors.append("timeline.duration_ms must be a positive integer")
        duration = 0
    if not isinstance(timeline.get("width"), int) or not isinstance(timeline.get("height"), int):
        errors.append("timeline.width and timeline.height must be integers")
    if not isinstance(timeline.get("fps"), (int, float)) or timeline.get("fps", 0) <= 0:
        errors.append("timeline.fps must be positive")

    unique_ids(assets, "assets", errors)
    asset_map = {a.get("id"): a for a in assets if isinstance(a, dict) and isinstance(a.get("id"), str)}
    for asset in assets:
        if not isinstance(asset, dict):
            continue
        for key in ("path", "provenance", "media_type", "approval_status"):
            if not asset.get(key):
                errors.append(f"asset {asset.get('id','?')}: {key} is required")

    audio_id = narration.get("audio_asset_id")
    if not isinstance(audio_id, str) or audio_id not in asset_map:
        errors.append(f"narration audio asset {audio_id!r} is not registered in assets[]")
    elif asset_map[audio_id].get("media_type") != "audio":
        errors.append("narration.audio_asset_id must point to an audio asset")
    timing_status = narration.get("timing_status")
    if timing_status not in {"estimated", "measured", "provided_measured"}:
        errors.append("narration.timing_status is missing or invalid")
    audio_duration = narration.get("duration_ms")
    if not isinstance(audio_duration, int) or audio_duration <= 0:
        errors.append("narration.duration_ms must be a positive integer")
    elif timing_status in {"measured", "provided_measured"} and duration and abs(audio_duration - duration) > 100:
        errors.append("measured audio duration and timeline duration differ by more than 100ms")
    if require_ready and timing_status not in {"measured", "provided_measured"}:
        errors.append("render-ready package requires measured narration timing")

    segments = arr(narration, "segments", errors)
    unique_ids(segments, "narration.segments", errors)
    for segment in segments:
        if not isinstance(segment, dict):
            continue
        label = f"narration segment {segment.get('id','?')}"
        times = time_range(segment, duration, label, errors)
        if not isinstance(segment.get("concept_id"), str) or segment.get("concept_id") not in concept_ids:
            errors.append(f"{label}: unknown concept_id")
        refs_exist(segment.get("source_refs"), ref_ids, label, errors)
        words = segment.get("word_timings", [])
        if not isinstance(words, list):
            errors.append(f"{label}: word_timings must be an array")
            words = []
        for wi, word in enumerate(words):
            word_times = time_range(word, duration, f"{label} word {wi}", errors)
            if times and word_times and not (times[0] <= word_times[0] < word_times[1] <= times[1]):
                errors.append(f"{label} word {wi}: word timing falls outside its narration segment")
        if timing_status in {"measured", "provided_measured"} and not words:
            errors.append(f"{label}: measured narration must provide word-level timings")

    layer_keys = ("application_motion", "noor_performance", "educational_visuals", "text_reference")
    layer_items = {}
    for name in layer_keys:
        records = arr(layers, name, errors, f"layers.{name}")
        unique_ids(records, f"layers.{name}", errors)
        layer_items[name] = records
        for item in records:
            time_range(item, duration, f"layers.{name}/{item.get('id','?')}" if isinstance(item, dict) else f"layers.{name}", errors)

    for cue in layer_items["noor_performance"]:
        if not isinstance(cue, dict):
            continue
        if cue.get("source_type") != "approved_generated_video_clip":
            errors.append(f"Noor cue {cue.get('id','?')}: only approved generated video clips are allowed")
        asset_id = cue.get("asset_id")
        asset = asset_map.get(asset_id) if isinstance(asset_id, str) else None
        if not asset:
            errors.append(f"Noor cue {cue.get('id','?')}: asset is missing from assets[]")
        else:
            if asset.get("media_type") != "video":
                errors.append(f"Noor cue {cue.get('id','?')}: performance asset must be video")
            if asset.get("approval_status") != "approved":
                errors.append(f"Noor cue {cue.get('id','?')}: performance clip is not approved")
            if not asset.get("character_reference_id"):
                errors.append(f"Noor cue {cue.get('id','?')}: canonical character reference is missing")

    edu = layer_items["educational_visuals"]
    if not edu:
        errors.append("layers.educational_visuals must contain at least one scene")
    unique_ids(edu, "layers.educational_visuals", errors)
    methods, examples = set(), {}
    for scene in edu:
        if not isinstance(scene, dict):
            continue
        sid = scene.get("id", "?")
        if not isinstance(scene.get("concept_id"), str) or scene.get("concept_id") not in concept_ids:
            errors.append(f"educational scene {sid}: unknown concept_id")
        method = scene.get("method")
        if not isinstance(method, str) or method not in METHODS:
            errors.append(f"educational scene {sid}: unknown method {method!r}")
        else:
            methods.add(method)
        refs_exist(scene.get("source_refs"), ref_ids, f"educational scene {sid}", errors)
        scene_range = time_range(scene, duration, f"educational scene {sid}", errors)
        actions = scene.get("motion_actions", [])
        if not isinstance(actions, list) or not actions:
            errors.append(f"educational scene {sid}: at least one actual motion_action is required")
            actions = []
        for ai, action in enumerate(actions):
            action_range = time_range(action, duration, f"educational scene {sid} action {ai}", errors)
            if isinstance(action, dict):
                if action.get("from_state") == action.get("to_state"):
                    errors.append(f"educational scene {sid} action {ai}: from_state and to_state must differ")
                if scene_range and action_range and not (scene_range[0] <= action_range[0] < action_range[1] <= scene_range[1]):
                    errors.append(f"educational scene {sid} action {ai}: motion must occur inside the scene")
        proof = scene.get("qa_proof")
        if not isinstance(proof, dict) or not proof.get("moving_target_id") or not isinstance(proof.get("sample_times_ms"), list) or len(proof.get("sample_times_ms", [])) < 2:
            errors.append(f"educational scene {sid}: qa_proof needs a moving target and at least two sample times")
        else:
            for sample_time in proof["sample_times_ms"]:
                if not isinstance(sample_time, int) or not scene_range or not (scene_range[0] <= sample_time <= scene_range[1]):
                    errors.append(f"educational scene {sid}: QA sample time lies outside the scene")
        example_id = scene.get("example_id")
        if isinstance(example_id, str) and example_id and method in METHODS:
            examples.setdefault(example_id, set()).add(method)

    if len(methods) < 2:
        errors.append("lesson must use at least two distinct educational explanation methods")
    for example_id, used_methods in examples.items():
        if example_id != "general" and len(used_methods) < 2:
            errors.append(f"worked example {example_id!r} needs at least two distinct methods")

    for segment in segments:
        if not isinstance(segment, dict):
            continue
        match = any(
            isinstance(scene, dict)
            and scene.get("concept_id") == segment.get("concept_id")
            and scene.get("start_ms", duration + 1) < segment.get("end_ms", 0)
            and scene.get("end_ms", 0) > segment.get("start_ms", duration + 1)
            for scene in edu
        )
        if not match:
            errors.append(f"narration segment {segment.get('id','?')}: no overlapping educational visual for its concept")

    for cue in layer_items["text_reference"]:
        if isinstance(cue, dict) and (not isinstance(cue.get("source_ref"), str) or cue.get("source_ref") not in ref_ids):
            errors.append(f"text-reference cue {cue.get('id','?')}: unknown source_ref")

    if data.get("status") == "VERIFIED":
        if renderer.get("status") != "tested" or not renderer.get("evidence"):
            errors.append("VERIFIED status requires tested renderer and evidence reference")
        if timing_status not in {"measured", "provided_measured"}:
            errors.append("VERIFIED status requires measured narration timing")
    if require_ready:
        if renderer.get("status") != "tested":
            errors.append("render-ready package requires a tested renderer adapter")
        if data.get("status") not in {"RENDERED_UNVERIFIED", "VERIFIED"}:
            errors.append("render-ready package status must be RENDERED_UNVERIFIED or VERIFIED")

    return errors

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--require-ready", action="store_true", help="require measured audio and a tested render adapter")
    args = parser.parse_args()
    try:
        manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: cannot read valid JSON: {exc}", file=sys.stderr)
        return 2
    errors = validate(manifest, require_ready=args.require_ready)
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} validation error(s)")
        return 1
    print("PASS: lesson animation package structure and semantic checks are valid")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
