#!/usr/bin/env python3
"""Validate a Noor lesson-animation package using only the Python standard library."""
import argparse
import json
import re
import sys
from pathlib import Path

METHODS = {
    "cycle", "process_chain", "system_map", "mind_map", "comparison_split",
    "cutaway_anatomy", "classification_tree", "number_line", "place_value",
    "bar_model", "balance_scale", "ruler", "timeline", "map_route",
    "dialogue_exchange", "metaphor_reveal", "experiment", "question_reveal",
    "geometry_transform",
}
FORBIDDEN_NOOR_SOURCES = {
    "still_image", "png_cutout", "css_rig", "svg_rig", "code_mouth",
    "lip_sync_overlay", "portrait_animation", "face_warp",
}

def fail(errors, message):
    errors.append(message)

def in_range(start, end, duration, label, errors):
    if not isinstance(start, int) or not isinstance(end, int):
        fail(errors, f"{label}: start_ms/end_ms must be integers")
        return
    if start < 0 or end <= start:
        fail(errors, f"{label}: invalid time range {start}..{end}")
    if end > duration:
        fail(errors, f"{label}: ends at {end}ms beyond timeline {duration}ms")

def unique_ids(items, label, errors):
    seen = set()
    for item in items:
        value = item.get("id")
        if not value:
            fail(errors, f"{label}: item missing id")
        elif value in seen:
            fail(errors, f"{label}: duplicate id {value}")
        seen.add(value)

def validate(data, require_ready=False):
    errors = []
    if not isinstance(data, dict):
        return ["root must be a JSON object"]
    if data.get("schema_version") != "1.0":
        fail(errors, "schema_version must be 1.0")
    allowed_status = {"DRAFT", "ASSET_BLOCKED", "RENDER_BLOCKED", "RENDERED_UNVERIFIED", "VERIFIED"}
    if data.get("status") not in allowed_status:
        fail(errors, "status is missing or invalid")

    lesson = data.get("lesson", {})
    source = data.get("source", {})
    kb = data.get("knowledge_base", {})
    narration = data.get("narration", {})
    timeline = data.get("timeline", {})
    layers = data.get("layers", {})
    renderer = data.get("renderer", {})
    assets = data.get("assets", [])
    duration = timeline.get("duration_ms", 0)

    for key in ("lesson_id", "subject", "grade", "language", "title"):
        if not lesson.get(key):
            fail(errors, f"lesson.{key} is required")
    for key in ("curriculum_record", "book", "unit", "lesson_title", "pages"):
        if not source.get(key):
            fail(errors, f"source.{key} is required")
    refs = source.get("refs", [])
    ref_ids = {r.get("id") for r in refs if isinstance(r, dict) and r.get("id")}
    if not ref_ids:
        fail(errors, "source.refs must contain at least one source reference")

    concepts = kb.get("concepts", [])
    objectives = kb.get("objectives", [])
    concept_ids = {c.get("id") for c in concepts if isinstance(c, dict) and c.get("id")}
    if not concept_ids:
        fail(errors, "knowledge_base.concepts must contain at least one concept")
    if not objectives:
        fail(errors, "knowledge_base.objectives must contain at least one objective")

    for group_name, records in (("concepts", concepts), ("objectives", objectives)):
        unique_ids(records, f"knowledge_base.{group_name}", errors)
        for item in records:
            if not item.get("statement"):
                fail(errors, f"knowledge_base.{group_name}: {item.get('id')} has no statement")
            missing = set(item.get("source_refs", [])) - ref_ids
            if missing:
                fail(errors, f"knowledge_base.{group_name}: unknown source refs {sorted(missing)}")

    if not isinstance(duration, int) or duration <= 0:
        fail(errors, "timeline.duration_ms must be a positive integer")
        duration = 0
    if not isinstance(timeline.get("width"), int) or not isinstance(timeline.get("height"), int):
        fail(errors, "timeline.width and timeline.height must be integers")
    if not isinstance(timeline.get("fps"), (int, float)) or timeline.get("fps", 0) <= 0:
        fail(errors, "timeline.fps must be positive")

    audio_id = narration.get("audio_asset_id")
    asset_ids = {a.get("id") for a in assets if isinstance(a, dict) and a.get("id")}
    if not audio_id:
        fail(errors, "narration.audio_asset_id is required")
    elif audio_id not in asset_ids:
        fail(errors, f"narration audio asset {audio_id!r} is not in assets[]")
    if narration.get("timing_status") == "measured":
        if not narration.get("duration_ms"):
            fail(errors, "measured narration needs duration_ms")
    elif require_ready:
        fail(errors, "render-ready package requires measured narration timing")

    segments = narration.get("segments", [])
    unique_ids(segments, "narration.segments", errors)
    for segment in segments:
        label = f"narration segment {segment.get('id', '?')}"
        in_range(segment.get("start_ms"), segment.get("end_ms"), duration, label, errors)
        if segment.get("concept_id") not in concept_ids:
            fail(errors, f"{label}: unknown concept_id {segment.get('concept_id')!r}")
        missing = set(segment.get("source_refs", [])) - ref_ids
        if missing:
            fail(errors, f"{label}: unknown source refs {sorted(missing)}")
        for word in segment.get("word_timings", []):
            in_range(word.get("start_ms"), word.get("end_ms"), duration, f"{label} word", errors)

    layer_names = ("application_motion", "noor_performance", "educational_visuals", "text_reference")
    for name in layer_names:
        if not isinstance(layers.get(name), list):
            fail(errors, f"layers.{name} must be an array")
    for name in layer_names:
        records = layers.get(name, [])
        if isinstance(records, list):
            unique_ids(records, f"layers.{name}", errors)
            for item in records:
                in_range(item.get("start_ms"), item.get("end_ms"), duration, f"layers.{name}/{item.get('id','?')}", errors)

    noor_records = layers.get("noor_performance", [])
    for cue in noor_records if isinstance(noor_records, list) else []:
        if cue.get("source_type") != "approved_generated_video_clip":
            fail(errors, f"Noor cue {cue.get('id')}: source_type must be approved_generated_video_clip")
        asset = next((a for a in assets if isinstance(a, dict) and a.get("id") == cue.get("asset_id")), None)
        if not asset:
            fail(errors, f"Noor cue {cue.get('id')}: missing asset {cue.get('asset_id')!r}")
        else:
            if asset.get("media_type") != "video":
                fail(errors, f"Noor cue {cue.get('id')}: Noor performance asset must be video")
            if asset.get("approval_status") != "approved":
                fail(errors, f"Noor cue {cue.get('id')}: Noor clip is not approved")
            if not asset.get("character_reference_id"):
                fail(errors, f"Noor cue {cue.get('id')}: missing canonical character reference id")

    edu = layers.get("educational_visuals", [])
    if not isinstance(edu, list) or not edu:
        fail(errors, "layers.educational_visuals must contain at least one scene")
        edu = []
    unique_ids(edu, "layers.educational_visuals", errors)
    methods = set()
    examples = {}
    visual_ranges = []
    for scene in edu:
        sid = scene.get("id", "?")
        if scene.get("concept_id") not in concept_ids:
            fail(errors, f"educational scene {sid}: unknown concept_id")
        method = scene.get("method")
        if method not in METHODS:
            fail(errors, f"educational scene {sid}: unregistered method {method!r}")
        else:
            methods.add(method)
        missing = set(scene.get("source_refs", [])) - ref_ids
        if missing:
            fail(errors, f"educational scene {sid}: unknown source refs {sorted(missing)}")
        actions = scene.get("motion_actions", [])
        if not actions:
            fail(errors, f"educational scene {sid}: needs at least one actual motion_action")
        for action in actions:
            in_range(action.get("start_ms"), action.get("end_ms"), duration, f"motion action {sid}", errors)
            if action.get("from_state") == action.get("to_state"):
                fail(errors, f"educational scene {sid}: motion action has identical from_state and to_state")
        proof = scene.get("qa_proof", {})
        if not proof.get("moving_target_id") or len(proof.get("sample_times_ms", [])) < 2:
            fail(errors, f"educational scene {sid}: qa_proof needs a moving target and at least two sample times")
        else:
            for t in proof["sample_times_ms"]:
                if not isinstance(t, int) or t < scene.get("start_ms", 0) or t > scene.get("end_ms", 0):
                    fail(errors, f"educational scene {sid}: QA sample time is outside its scene")
        visual_ranges.append(scene)
        example_id = scene.get("example_id")
        if example_id:
            examples.setdefault(example_id, set()).add(method)

    if len(methods) < 2:
        fail(errors, "lesson needs at least two distinct educational explanation methods")
    for example_id, example_methods in examples.items():
        if example_id != "general" and len(example_methods) < 2:
            fail(errors, f"worked example {example_id!r} needs at least two distinct methods")

    # Every narration segment must overlap an educational scene for the same concept.
    for segment in segments:
        overlaps = any(
            scene.get("concept_id") == segment.get("concept_id")
            and scene.get("start_ms", duration + 1) < segment.get("end_ms", 0)
            and scene.get("end_ms", 0) > segment.get("start_ms", duration + 1)
            for scene in edu
        )
        if not overlaps:
            fail(errors, f"narration segment {segment.get('id')!r} has no overlapping visual for its concept")

    # Ensure every referenced asset path is explicit and non-empty.
    for asset in assets:
        if not asset.get("path") or not asset.get("provenance"):
            fail(errors, f"asset {asset.get('id', '?')}: path and provenance are required")
    if require_ready:
        if narration.get("timing_status") not in {"measured", "provided_measured"}:
            fail(errors, "render-ready package requires measured audio word timings")
        if renderer.get("status") != "tested":
            fail(errors, "render-ready package requires a tested renderer adapter")
        if not noor_records:
            fail(errors, "render-ready package must specify whether Noor appears; use an explicit approved clip or document a no-Noor lesson with a separate review")
        if data.get("status") not in {"RENDERED_UNVERIFIED", "VERIFIED"}:
            fail(errors, "render-ready package status must be RENDERED_UNVERIFIED or VERIFIED")

    return errors

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--require-ready", action="store_true", help="also require measured audio and a tested render adapter")
    args = parser.parse_args()
    try:
        data = json.loads(args.manifest.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: cannot read valid JSON: {exc}", file=sys.stderr)
        return 2
    errors = validate(data, require_ready=args.require_ready)
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} validation error(s)")
        return 1
    print("PASS: lesson animation package structure and semantic checks are valid")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
