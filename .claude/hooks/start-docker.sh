#!/usr/bin/env bash
# SessionStart hook: start the Docker daemon in Claude Code cloud sessions,
# where it is installed but not running. Testcontainers needs it for the build.
# On local machines (Docker Desktop etc.) this does nothing.
set -u

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
command -v dockerd >/dev/null 2>&1 || exit 0
docker info >/dev/null 2>&1 && exit 0

nohup dockerd >/tmp/dockerd.log 2>&1 &

for _ in $(seq 1 30); do
  docker info >/dev/null 2>&1 && exit 0
  sleep 1
done

echo "Docker daemon did not start within 30 s; see /tmp/dockerd.log" >&2
exit 0
