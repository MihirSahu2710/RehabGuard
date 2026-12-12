#!/usr/bin/env bash
set -euo pipefail

BLENDER_BIN="${BLENDER_BIN:-blender}"
if ! command -v "$BLENDER_BIN" >/dev/null 2>&1; then
  if [ -x "/Applications/Blender.app/Contents/MacOS/Blender" ]; then
    BLENDER_BIN="/Applications/Blender.app/Contents/MacOS/Blender"
  else
    echo "Blender executable not found. Install Blender 3.6+ or set BLENDER_BIN." >&2
    exit 1
  fi
fi

"$BLENDER_BIN" --background --python blender/generate_knee_joint.py
"$BLENDER_BIN" --background --python blender/generate_knee_joint.py -- --mobile
"$BLENDER_BIN" --background --python blender/generate_physiotherapy_leg.py
"$BLENDER_BIN" --background --python blender/generate_physiotherapy_leg.py -- --mobile
"$BLENDER_BIN" --background --python blender/generate_patient_recovery.py
"$BLENDER_BIN" --background --python blender/generate_patient_recovery.py -- --mobile
echo "All RehabGuard GLB models exported to public/models/."
