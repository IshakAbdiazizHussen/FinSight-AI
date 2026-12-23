#!/bin/sh
set -eu
umask 077
set -C
{
  while IFS='=' read -r key value; do
    secret=$(openssl rand -hex 32)
    printf '%s=%s\n' "$key" "$secret"
  done < .env.example
} > .env
