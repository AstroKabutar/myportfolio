#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

MODULES=(
  "AWS_Services/s3:$ROOT/AWS_Services/s3"
  "AWS_Services/cloudfront:$ROOT/AWS_Services/cloudfront"
  "AWS_Services/bedrock:$ROOT/AWS_Services/bedrock"
)

# Apply order matters: AWS_Services/cloudfront needs AWS_Services/s3 applied
# first (it reads the bucket's name, ARN and regional domain from s3's state).
# AWS_Services/bedrock stands alone.

echo "Select an action:"
echo "1) apply"
echo "2) plan"
echo "3) destroy"
echo "4) validate"
echo "5) init"
echo "6) init -upgrade"
read -rp "> " ACTION_CHOICE

case "$ACTION_CHOICE" in
  1) ACTION=(apply) ;;
  2) ACTION=(plan) ;;
  3) ACTION=(destroy) ;;
  4) ACTION=(validate) ;;
  5) ACTION=(init) ;;
  6) ACTION=(init -upgrade) ;;
  *) echo "invalid choice"; exit 1 ;;
esac

echo
echo "Select a module:"
i=1
for entry in "${MODULES[@]}"; do
  echo "$i) ${entry%%:*}"
  i=$((i + 1))
done
read -rp "> " MODULE_CHOICE

if ! [[ "$MODULE_CHOICE" =~ ^[0-9]+$ ]] || [ "$MODULE_CHOICE" -lt 1 ] || [ "$MODULE_CHOICE" -gt "${#MODULES[@]}" ]; then
  echo "invalid choice"
  exit 1
fi

entry="${MODULES[$((MODULE_CHOICE - 1))]}"
dir="${entry#*:}"
name="${entry%%:*}"

echo
echo "==> terraform ${ACTION[*]} in $name ($dir)"
cd "$dir"

if [ "${ACTION[0]}" != "init" ]; then
  terraform init -input=false
fi

terraform "${ACTION[@]}"
