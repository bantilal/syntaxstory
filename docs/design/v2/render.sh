#!/bin/sh
# Builds the HTML from gen.py and prints it to QuickToolBox-UI-Design-v2.pdf with headless Chrome.
cd "$(dirname "$0")"
python gen.py || exit 1
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf="$(pwd -W)/QuickToolBox-UI-Design-v2.pdf" "file:///$(pwd -W)/QuickToolBox-UI-Design-v2.html" >/dev/null 2>&1
ls -la QuickToolBox-UI-Design-v2.pdf
