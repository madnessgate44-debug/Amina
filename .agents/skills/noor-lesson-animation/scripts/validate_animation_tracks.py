#!/usr/bin/env python3
"""Validate Noor animation tracks against the existing schema 3.2 lesson manifest."""
import argparse
import json
import sys
from pathlib import Path

NOOR_STATES = {"talking", "listening", "thinking", "gentle_correct", "encouraging", "celebrating", "wave_close"}

def read_json(path):
    with Path(path).open("r", encoding="utf-8") as handle:
        return json.load(handle)

def validate(sidecar, manifest, require_ready=False):
    errors = []
    if not isinstance(sidecar, dict):
        return ["sidecar root must be a JSON object"]
    if not isinstance(manifest, dict):
        return ["core manifest root must be a JSON object"]
    if sidecar.get("schema_version") != "1.0":
        errors.append("schema_version must be '1.0'")
    if sidecar.get("lesson_id") != manifest.get("lesson_id"):
        errors.append("sidecar lesson_id does not match core lesson manifest")
    if not sidecar.get("manifest_path"):
        errors.append("manifest_path is required")

    scenes = manifest.get("scenes") or []
    by_id = {s.get("id"): s for s in scenes if isinstance(s, dict) and s.get("id")}
    sequence = manifest.get("sequence") or []
    if not isinstance(sequence, list):
        errors.append("core sequence must be an array of scene IDs")
        sequence = []
    elif any(not isinstance(x, str) for x in sequence) or len(set(sequence)) != len(sequence) or any(x not in by_id for x in sequence):
        errors.append("core sequence must contain unique, known scene IDs; branch scenes may be reachable outside the default sequence")

    # The core manifest is a scene graph: sequence is the default route and
    # expect/next edges can add retry, timeout, answer, and re-explain branches.
    # Sidecar cue times are therefore local to each scene, not one false linear
    # timeline that would omit alternate branches.
    ranges = {}
    expected_durations = {}
    for scene_id, scene in by_id.items():
        duration = scene.get("duration_ms")
        if not isinstance(duration, (int, float)) or isinstance(duration, bool) or duration <= 0:
            errors.append(f"scene {scene_id}: duration_ms must be positive")
            continue
        local_duration = int(round(duration))
        ranges[scene_id] = (0, local_duration)
        expected_durations[scene_id] = local_duration

    timeline = sidecar.get("timeline")
    if not isinstance(timeline, dict):
        errors.append("timeline must be an object")
        timeline = {}
    if timeline.get("clock") != "scene_local_ms":
        errors.append("timeline.clock must be 'scene_local_ms' for branched scene graphs")
    declared_durations = timeline.get("scene_durations_ms")
    if not isinstance(declared_durations, dict):
        errors.append("timeline.scene_durations_ms must be an object keyed by every core scene ID")
    else:
        if set(declared_durations) != set(expected_durations):
            errors.append("timeline.scene_durations_ms keys must match all core scene IDs, including branch scenes")
        for scene_id, expected in expected_durations.items():
            value = declared_durations.get(scene_id)
            if not isinstance(value, int) or value != expected:
                errors.append(f"timeline.scene_durations_ms[{scene_id!r}] must equal core scene duration {expected}ms")
    for field in ("fps", "width", "height"):
        value = timeline.get(field)
        if not isinstance(value, (int, float)) or isinstance(value, bool) or value <= 0:
            errors.append(f"timeline.{field} must be positive")

    tracks = sidecar.get("tracks")
    if not isinstance(tracks, dict):
        errors.append("tracks must be an object")
        tracks = {}
    names = ("application_motion", "noor_performance", "educational_visuals", "text_reference")
    items = {}
    for name in names:
        value = tracks.get(name)
        if not isinstance(value, list):
            errors.append(f"tracks.{name} must be an array")
            value = []
        items[name] = value

    cue_ids = set()
    for name, records in items.items():
        for index, cue in enumerate(records):
            label = f"{name}[{index}]"
            if not isinstance(cue, dict):
                errors.append(f"{label} must be an object")
                continue
            cue_id = cue.get("id")
            if not isinstance(cue_id, str) or not cue_id:
                errors.append(f"{label} needs a non-empty id")
            elif cue_id in cue_ids:
                errors.append(f"duplicate cue id {cue_id!r}")
            else:
                cue_ids.add(cue_id)
            scene_id = cue.get("scene_id")
            if not isinstance(scene_id, str) or scene_id not in ranges:
                errors.append(f"{label}: unknown scene_id {scene_id!r}")
                continue
            start, end = cue.get("start_ms"), cue.get("end_ms")
            if not isinstance(start, int) or not isinstance(end, int) or start >= end:
                errors.append(f"{label}: start_ms/end_ms must be valid integers")
                continue
            scene_start, scene_end = ranges[scene_id]
            if not scene_start <= start < end <= scene_end:
                errors.append(f"{label}: cue must lie inside scene {scene_id} range {scene_start}..{scene_end}ms")

    app_track = items["application_motion"]
    if not app_track:
        errors.append("application_motion must contain at least one purposeful cue")
    for cue in app_track:
        if not isinstance(cue, dict):
            continue
        for field in ("target_id", "purpose", "action", "from_state", "to_state"):
            if not cue.get(field):
                errors.append(f"application cue {cue.get('id','?')}: {field} is required")
        if cue.get("from_state") == cue.get("to_state"):
            errors.append(f"application cue {cue.get('id','?')}: from_state and to_state must differ")

    noor_track = items["noor_performance"]
    noor_scenes = {s.get("id") for s in scenes if isinstance(s, dict) and s.get("cam") == "noor_cam"}
    noor_cued = set()
    for cue in noor_track:
        if not isinstance(cue, dict):
            continue
        cue_id = cue.get("id", "?")
        scene_id = cue.get("scene_id")
        if scene_id not in noor_scenes:
            errors.append(f"Noor cue {cue_id}: must reference a noor_cam scene")
        if isinstance(scene_id, str):
            noor_cued.add(scene_id)
        if cue.get("source_type") != "approved_generated_video_clip":
            errors.append(f"Noor cue {cue_id}: only approved generated video clips are allowed")
        for field in ("asset_path", "canonical_character_ref", "approval_ref"):
            if not cue.get(field):
                errors.append(f"Noor cue {cue_id}: {field} is required")
        path = str(cue.get("asset_path", "")).lower()
        if path and not path.endswith((".mp4", ".mov", ".webm", ".m4v")):
            errors.append(f"Noor cue {cue_id}: asset_path must be a video file")
        if cue.get("performance_state") not in NOOR_STATES:
            errors.append(f"Noor cue {cue_id}: unsupported performance_state")
        core_scene = by_id.get(scene_id, {}) if isinstance(scene_id, str) else {}
        visual = core_scene.get("visual") if isinstance(core_scene, dict) else None
        if isinstance(visual, dict) and visual.get("src") and cue.get("asset_path") != visual.get("src"):
            errors.append(f"Noor cue {cue_id}: asset_path does not match core scene visual.src")
    for scene_id in noor_scenes:
        visual = by_id[scene_id].get("visual")
        if not isinstance(visual, dict):
            errors.append(f"Noor camera scene {scene_id}: visual must be an object")
            visual = {}
        if visual.get("kind") != "clip":
            errors.append(f"Noor camera scene {scene_id}: core visual.kind must be clip")
        if scene_id not in noor_cued:
            errors.append(f"Noor camera scene {scene_id}: missing approved generated performance cue")

    board_scenes = {s.get("id") for s in scenes if isinstance(s, dict) and s.get("cam") == "board_cam"}
    educational_scenes = set()
    for cue in items["educational_visuals"]:
        if not isinstance(cue, dict):
            continue
        cue_id = cue.get("id", "?")
        scene_id = cue.get("scene_id")
        if not isinstance(scene_id, str) or scene_id not in board_scenes:
            errors.append(f"educational cue {cue_id}: must reference a board_cam scene")
        else:
            educational_scenes.add(scene_id)
            core_scene = by_id[scene_id]
            if core_scene.get("concept_id") and cue.get("concept_id") != core_scene.get("concept_id"):
                errors.append(f"educational cue {cue_id}: concept_id differs from core scene")
            core_methods = {core_scene.get("display_method")}
            core_methods.update(core_scene.get("display_methods") or [])
            if cue.get("method") not in core_methods:
                errors.append(f"educational cue {cue_id}: method is not declared by core scene")
        for field in ("concept_id", "method", "primary_mover", "visual_intent", "action", "from_state", "to_state"):
            if not cue.get(field):
                errors.append(f"educational cue {cue_id}: {field} is required")
        if cue.get("from_state") == cue.get("to_state"):
            errors.append(f"educational cue {cue_id}: from_state and to_state must differ")
        proof = cue.get("proof")
        if not isinstance(proof, dict):
            errors.append(f"educational cue {cue_id}: proof object is required")
        else:
            before, after = proof.get("before_ms"), proof.get("after_ms")
            cue_start, cue_end = cue.get("start_ms"), cue.get("end_ms")
            if not isinstance(before, int) or not isinstance(after, int) or before >= after:
                errors.append(f"educational cue {cue_id}: proof requires before_ms < after_ms")
            elif not isinstance(cue_start, int) or not isinstance(cue_end, int) or not cue_start <= before < after <= cue_end:
                errors.append(f"educational cue {cue_id}: proof timestamps must be inside the cue")
    for scene_id in board_scenes:
        if scene_id not in educational_scenes:
            errors.append(f"board_cam scene {scene_id}: missing educational movement cue")

    for cue in items["text_reference"]:
        if not isinstance(cue, dict):
            continue
        for word in cue.get("highlight_words", []):
            if not isinstance(word, dict):
                errors.append(f"text-reference cue {cue.get('id','?')}: malformed word cue")
                continue
            start, end = word.get("start_ms"), word.get("end_ms")
            cue_start, cue_end = cue.get("start_ms"), cue.get("end_ms")
            if not isinstance(start, int) or not isinstance(end, int) or not isinstance(cue_start, int) or not isinstance(cue_end, int) or not cue_start <= start < end <= cue_end:
                errors.append(f"text-reference cue {cue.get('id','?')}: highlight timing falls outside the reference cue")

    status = sidecar.get("status")
    valid_status = {"DRAFT", "ASSET_BLOCKED", "RENDER_BLOCKED", "RENDERED_UNVERIFIED", "VERIFIED"}
    if status not in valid_status:
        errors.append("sidecar status is missing or invalid")
    if require_ready:
        if status not in {"RENDERED_UNVERIFIED", "VERIFIED"}:
            errors.append("--require-ready needs RENDERED_UNVERIFIED or VERIFIED status")
        if not noor_track:
            errors.append("--require-ready needs approved generated Noor clips")
        for cue in items["educational_visuals"]:
            if isinstance(cue, dict):
                proof = cue.get("proof") if isinstance(cue.get("proof"), dict) else {}
                for field in ("before_frame", "after_frame", "frame_difference_evidence"):
                    evidence_path = proof.get(field)
                    if not evidence_path:
                        errors.append(f"educational cue {cue.get('id','?')}: --require-ready needs {field}")
                    elif not str(evidence_path).startswith(("http://", "https://")) and not Path(evidence_path).is_file():
                        errors.append(f"educational cue {cue.get('id','?')}: proof file does not exist: {evidence_path}")
        for cue in noor_track:
            if isinstance(cue, dict):
                for field in ("asset_path", "approval_ref"):
                    asset_path = cue.get(field)
                    if asset_path and not str(asset_path).startswith(("http://", "https://")) and not Path(asset_path).is_file():
                        errors.append(f"Noor cue {cue.get('id','?')}: {field} file does not exist: {asset_path}")
    if status == "VERIFIED" and not require_ready:
        errors.append("use --require-ready when validating a VERIFIED sidecar")
    return errors

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sidecar")
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--require-ready", action="store_true")
    args = parser.parse_args()
    try:
        sidecar = read_json(args.sidecar)
        manifest = read_json(args.manifest)
    except (OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: could not read JSON: {exc}", file=sys.stderr)
        return 2
    errors = validate(sidecar, manifest, require_ready=args.require_ready)
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        print(f"FAIL: {len(errors)} animation track error(s)")
        return 1
    print("PASS: animation tracks and schema 3.2 scene references are valid")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
