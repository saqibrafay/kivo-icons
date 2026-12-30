"""Places Kivo PNGs on a small report. Usage: python report.py <archive root>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(sys.argv[1])
page = Image.new("RGBA", (420, 120), "white")
draw = ImageDraw.Draw(page)
for i, style in enumerate(("rounded", "sharp", "solid", "duotone")):
    icon = Image.open(root / f"png/{style}/48/bell.png").convert("RGBA")
    page.paste(icon, (24 + i * 100, 24), icon)
    draw.text((24 + i * 100, 84), style, fill="#251d20")
page.convert("RGB").save("report.png")
print("Wrote report.png")
