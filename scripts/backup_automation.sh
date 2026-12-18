#!/usr/bin/env bash
# Problem Statement 2.2 - Automated Backup Solution
# Backs up a specified directory into a timestamped .tar.gz archive in a
# destination directory (local path; can be a mounted remote/cloud folder),
# verifies the archive, and reports success or failure.
#
# Usage:
#   ./scripts/backup_automation.sh <source-dir> <backup-dest-dir>
# Example:
#   ./scripts/backup_automation.sh ./sample-data ./backups
set -u

SOURCE_DIR="${1:-}"
DEST_DIR="${2:-}"

if [ -z "$SOURCE_DIR" ] || [ -z "$DEST_DIR" ]; then
  echo "Usage: $0 <source-dir> <backup-dest-dir>" >&2
  exit 2
fi

if [ ! -d "$SOURCE_DIR" ]; then
  echo "FAILURE: Source directory '$SOURCE_DIR' does not exist." >&2
  exit 1
fi

mkdir -p "$DEST_DIR" || { echo "FAILURE: Cannot create destination '$DEST_DIR'." >&2; exit 1; }

TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
SOURCE_NAME="$(basename "$(cd "$SOURCE_DIR" && pwd)")"
ARCHIVE="$DEST_DIR/${SOURCE_NAME}_backup_${TIMESTAMP}.tar.gz"
LOG_FILE="$DEST_DIR/backup.log"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting backup of '$SOURCE_DIR' -> '$ARCHIVE'"

if tar -czf "$ARCHIVE" -C "$(dirname "$(cd "$SOURCE_DIR" && pwd)")" "$SOURCE_NAME" 2>/dev/null \
   && tar -tzf "$ARCHIVE" > /dev/null 2>&1; then
  SIZE="$(du -h "$ARCHIVE" | cut -f1)"
  echo "SUCCESS: Backup created and verified: $ARCHIVE (size: $SIZE)"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] SUCCESS $ARCHIVE size=$SIZE" >> "$LOG_FILE"
  exit 0
else
  echo "FAILURE: Backup failed for '$SOURCE_DIR'." >&2
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] FAILURE source=$SOURCE_DIR dest=$ARCHIVE" >> "$LOG_FILE"
  rm -f "$ARCHIVE"
  exit 1
fi
