import re
import os

path = r"c:\Users\shash\Desktop\TRAE\launchpad.html"

with open(path, "r", encoding="utf-8") as f:
    html = f.text if hasattr(f, 'text') else f.read()

# Palette mappings (Dark -> Light)
replacements = {
    "#09090b": "#f8fafc", # App background -> Slate 50
    "#18181b": "#ffffff", # Card background -> White
    "#27272a": "#e2e8f0", # Borders -> Slate 200
    "#3f3f46": "#cbd5e1", # Inputs/Hover Borders -> Slate 300
    "#52525b": "#64748b", # Muted text -> Slate 500
    "#71717a": "#475569", # Secondary text -> Slate 600
    "#a1a1aa": "#334155", # Tertiary text -> Slate 700
    "#d4d4d8": "#1e293b", # Primary text off -> Slate 800
    "#e4e4e7": "#0f172a", # Primary text -> Slate 900
    "#fafafa": "#020617", # Brightest text -> Slate 950
    "rgba(9,9,11,0.95)": "rgba(255,255,255,0.95)",
    "rgba(9,9,11,0.5)": "rgba(255,255,255,0.8)",
    "rgba(24,24,27,0.5)": "rgba(248,250,252,0.9)",
    "rgba(24,24,27,0.85)": "rgba(255,255,255,0.95)",
    "rgba(39,39,42,0.5)": "rgba(241,245,249,0.8)",
    "rgba(39,39,42,0.3)": "rgba(241,245,249,0.5)",
    "rgba(39,39,42,0.4)": "rgba(241,245,249,0.7)",
    "rgba(255,255,255,0.1)": "rgba(0,0,0,0.1)",
    "rgba(0,0,0,0.5)": "rgba(0,0,0,0.05)",
    "rgba(0,0,0,0.6)": "rgba(15,23,42,1)", # Terminal header
}

for old, new in replacements.items():
    html = html.replace(old, new)

# A few specific overrides
html = html.replace('background: "#000"', 'background: "#0f172a"') # Terminal body -> Slate 900
html = html.replace('color: "#fff"', 'color: "#ffffff"') # Keep button text white
html = html.replace('color: "#52525b", flex: 1', 'color: "#94a3b8", flex: 1') # Terminal header text
html = html.replace('color: "#52525b", marginRight', 'color: "#64748b", marginRight') # Terminal numbers
html = html.replace('color: "#fca5a5"', 'color: "#ef4444"') # Error text
html = html.replace('border: "2px dashed #e2e8f0"', 'border: "2px dashed #cbd5e1"')
html = html.replace('boxShadow: "0 20px 40px rgba(0,0,0,0.5)"', 'boxShadow: "0 20px 40px rgba(0,0,0,0.08)"')

# Inject vibrant background
html = html.replace('background: "#f8fafc", color: "#020617"', 'background: "linear-gradient(135deg, #f8fafc, #e2e8f0)", color: "#020617"')

with open(path, "w", encoding="utf-8") as f:
    f.write(html)
    
print("Theme successfully converted to Light Mode!")
