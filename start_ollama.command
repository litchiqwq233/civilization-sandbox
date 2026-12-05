#!/bin/zsh

set -e
cd "$(dirname "$0")"

open -a Ollama
sleep 2
python3 server.py
