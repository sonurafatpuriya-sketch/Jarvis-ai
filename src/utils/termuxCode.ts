/**
 * Complete, standalone Termux Python script for Android.
 * Uses zero pip dependencies (standard library urllib, json, subprocess, os).
 */

export const TERMUX_PYTHON_SCRIPT = `"""
JARVIS for Android Phone (Termux + Termux:API)
Requires NO pip installations — uses built-in Python standard library!

Requirements:
  1. Install Termux app & Termux:API app (both from F-Droid or GitHub Releases).
  2. In Termux, run:
       pkg update -y && pkg install -y python termux-api
  3. Android Settings > Apps > Termux:API > Permissions:
       Allow Microphone, Contacts, Phone, Camera (for torch).
  4. Set your API Key (e.g. in ~/.bashrc):
       echo 'export GEMINI_API_KEY="your-key-here"' >> ~/.bashrc && source ~/.bashrc
  5. Run:
       python jarvis_phone.py
"""

import json
import os
import re
import subprocess
import time
import urllib.parse
import urllib.request
import sys

API_KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("ANTHROPIC_API_KEY", "")
GREETING_MP3 = os.path.join(os.path.expanduser("~"), "jarvis_greeting.mp3")

SYSTEM_PROMPT = (
    "You are J.A.R.V.I.S., a calm, witty British AI butler. Address the user as 'sir'. "
    "Keep replies strictly under 3 sentences because they are spoken aloud. "
    "Reply in the language the user speaks (Hinglish or Hindi is completely fine)."
)

APPS = {
    "youtube": "com.google.android.youtube",
    "यूट्यूब": "com.google.android.youtube",
    "whatsapp": "com.whatsapp",
    "व्हाट्सएप": "com.whatsapp",
    "chrome": "com.android.chrome",
    "क्रोम": "com.android.chrome",
    "settings": "com.android.settings",
    "सेटिंग": "com.android.settings",
    "maps": "com.google.android.apps.maps",
    "मैप्स": "com.google.android.apps.maps",
    "camera": "com.android.camera2",
    "कैमरा": "com.android.camera2",
    "meet": "com.google.android.apps.meetings",
}

CALL_FILLER = {
    "call", "कॉल", "karo", "kar", "do", "ko", "to", "please", 
    "करो", "कर", "को", "dial", "lagao", "phone"
}

def run_termux_cmd(cmd_list):
    """Executes a termux-api command and returns stdout."""
    try:
        proc = subprocess.run(cmd_list, capture_output=True, text=True, check=True)
        return proc.stdout.strip()
    except Exception as e:
        return ""

def speak(text):
    """Speaks aloud via termux-tts-speak."""
    print(f"\\n[J.A.R.V.I.S.]: {text}\\n")
    # Check for Hindi characters
    has_hindi = any('\\u0900' <= char <= '\\u097f' for char in text)
    lang = "hi-IN" if has_hindi else "en-GB"
    subprocess.run(["termux-tts-speak", "-l", lang, "-p", "0.75", "-r", "0.95", text])

def get_battery_status():
    raw = run_termux_cmd(["termux-battery-status"])
    if not raw:
        return "Unable to access power telemetry, sir."
    try:
        data = json.loads(raw)
        pct = data.get("percentage", 0)
        status = data.get("status", "DISCHARGING")
        charging = status.upper() == "CHARGING"
        if charging:
            return f"Battery {pct} percent hai aur charge ho rahi hai, sir."
        return f"Battery {pct} percent hai, sir."
    except Exception:
        return "Battery data unavailable."

def set_torch(state):
    mode = "on" if state else "off"
    run_termux_cmd(["termux-torch", mode])
    return "Torch chalu kar di, sir." if state else "Torch band kar di, sir."

def open_app(command_text):
    lowered = command_text.lower()
    for name, pkg in APPS.items():
        if name in lowered:
            # Launch via Monkey tool
            subprocess.run(["monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return f"{name.capitalize()} khol raha hoon, sir."
    return "App ki pehchan nahi ho paayi, sir."

def call_contact(command_text):
    words = command_text.lower().split()
    target = " ".join([w for w in words if w not in CALL_FILLER]).strip()
    if not target:
        return "Kisko call karna hai, sir?"
    
    contacts_json = run_termux_cmd(["termux-contact-list"])
    if not contacts_json:
        return "Contacts list fetch nahi ho paayi. Termux:API permissions check kijiye."
    
    try:
        contacts = json.loads(contacts_json)
        matched_number = None
        matched_name = target
        for c in contacts:
            cname = c.get("name", "").lower()
            if target in cname:
                matched_name = c.get("name")
                matched_number = c.get("number")
                break
        
        if matched_number:
            run_termux_cmd(["termux-telephony-call", matched_number])
            return f"{matched_name} ko call lagayi jaa rahi hai, sir."
        else:
            return f"{target} contacts mein nahi mila, sir."
    except Exception:
        return "Contacts parse karne mein samasya aayi."

def query_wikipedia(topic):
    clean_topic = re.sub(r'(wikipedia|wiki|search|tell me about|who is|kya hai)', '', topic, flags=re.IGNORECASE).strip()
    if not clean_topic:
        clean_topic = topic
    url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(clean_topic)}"
    req = urllib.request.Request(url, headers={"User-Agent": "JarvisTermux/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode())
            extract = data.get("extract", "")
            if extract:
                sentences = extract.split(". ")
                return ". ".join(sentences[:2]) + "."
    except Exception:
        pass
    return f"Wikipedia par {clean_topic} ke baare mein jaankari nahi mili."

def ask_gemini(query):
    if not API_KEY:
        return "Neural core API key not detected. Export GEMINI_API_KEY in your environment, sir."
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={API_KEY}"
    payload = {
        "contents": [{"parts": [{"text": query}]}],
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]}
    }
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            res_json = json.loads(response.read().decode())
            reply = res_json["candidates"][0]["content"]["parts"][0]["text"].strip()
            return reply
    except Exception as e:
        return "Apologies sir, unable to establish communication with the neural mainframe."

def listen_voice():
    """Captures microphone speech via termux-speech-to-text."""
    print("[*] Listening for 'Jarvis' voice command...")
    out = run_termux_cmd(["termux-speech-to-text"])
    return out.strip().lower()

def handle_command(text):
    cmd = text.lower().strip()
    if "flashlight on" in cmd or "torch on" in cmd or "टॉर्च चालू" in cmd:
        speak(set_torch(True))
    elif "flashlight off" in cmd or "torch off" in cmd or "टॉर्च बंद" in cmd:
        speak(set_torch(False))
    elif "battery" in cmd or "बैटरी" in cmd or "charge" in cmd:
        speak(get_battery_status())
    elif "call" in cmd or "कॉल" in cmd or "phone" in cmd:
        speak(call_contact(text))
    elif "open" in cmd or "खोलो" in cmd:
        speak(open_app(text))
    elif "wiki" in cmd or "wikipedia" in cmd:
        speak(query_wikipedia(text))
    else:
        speak(ask_gemini(text))

def main():
    print("=" * 50)
    print("  J.A.R.V.I.S. Mobile Intelligence Terminal")
    print("  Platform: Android Termux + Termux:API")
    print("=" * 50)
    
    if os.path.exists(GREETING_MP3):
        subprocess.run(["termux-media-player", "play", GREETING_MP3],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        speak("Jarvis online and listening, sir.")
    
    while True:
        try:
            # Voice listener mode
            prompt = listen_voice()
            if prompt:
                print(f"[Heard]: {prompt}")
                if "jarvis" in prompt:
                    cleaned = prompt.replace("jarvis", "").strip()
                    if not cleaned:
                        speak("Yes, sir? How may I assist you?")
                    else:
                        handle_command(cleaned)
                elif "quit" in prompt or "exit" in prompt or "alvida" in prompt:
                    speak("Powering down tactical systems. Goodbye, sir.")
                    break
            time.sleep(0.5)
        except KeyboardInterrupt:
            speak("Systems suspended.")
            sys.exit(0)

if __name__ == "__main__":
    main()
`;

export const TERMUX_SETUP_SH = `#!/data/data/com.termux/files/usr/bin/bash
# J.A.R.V.I.S. Android Automated Installer for Termux
echo "=============================================="
echo "Initializing J.A.R.V.I.S. Environment Setup..."
echo "=============================================="

# 1. Update Termux repositories and packages
pkg update -y && pkg upgrade -y

# 2. Install Python and Termux API bridge
pkg install -y python termux-api termux-tools git

# 3. Setup internal storage access
termux-setup-storage

# 4. Download / write jarvis_phone.py
cat << 'EOF' > ~/jarvis_phone.py
${TERMUX_PYTHON_SCRIPT.replace(/\\/g, '\\\\').replace(/\$/g, '\\$')}
EOF

chmod +x ~/jarvis_phone.py

echo ""
echo "[✓] Installation Complete, sir!"
echo "Next step: export your API key:"
echo "  export GEMINI_API_KEY='your-key-here'"
echo "Then launch:"
echo "  python ~/jarvis_phone.py"
`;
