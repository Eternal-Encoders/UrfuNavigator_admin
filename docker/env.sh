#!/bin/sh
set -eu

json_string() {
  printf '%s' "$1" | awk '
    BEGIN { ORS = "" }
    {
      if (NR > 1) printf "\\n"
      gsub(/\\/, "\\\\")
      gsub(/"/, "\\\"")
      gsub(/\r/, "\\r")
      gsub(/\t/, "\\t")
      gsub(/</, "\\u003c")
      printf "%s", $0
    }
  '
}

emit() {
  printf '  %s: "%s",\n' "$1" "$(json_string "$2")"
}

{
  printf 'window.__APP_CONFIG__ = {\n'
  emit API_BASE "${API_BASE:-}"
  emit DEFAULT_API_PATH "${DEFAULT_API_PATH:-}"
  emit ARGON2_ITERATIONS "${ARGON2_ITERATIONS:-}"
  emit ARGON2_MEMORY_KIB "${ARGON2_MEMORY_KIB:-}"
  emit ARGON2_PARALLELISM "${ARGON2_PARALLELISM:-}"
  emit ARGON2_HASH_LENGTH "${ARGON2_HASH_LENGTH:-}"
  emit ARGON2_SALT_LENGTH "${ARGON2_SALT_LENGTH:-}"
  printf '};\n'
} > /usr/share/nginx/html/config.js
