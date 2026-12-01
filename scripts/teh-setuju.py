# usage: python3 scripts/teh-setuju.py out.jpg "1:file" "2:file" ... : lembar persetujuan 4 kolom, tiap gambar diberi nomor bagian
import sys
from PIL import Image, ImageDraw, ImageFont
out, items = sys.argv[1], [a.split(":", 1) for a in sys.argv[2:]]
ims = [Image.open(f) for _, f in items]
w, h = ims[0].size
cols, bar = 4, 46
rows = (len(ims) + cols - 1) // cols
c = Image.new("RGB", (cols * w + (cols - 1) * 10, rows * (h + bar) + (rows - 1) * 10), "white")
d = ImageDraw.Draw(c)
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
for i, ((label, _), im) in enumerate(zip(items, ims)):
    x, y = (i % cols) * (w + 10), (i // cols) * (h + bar + 10)
    d.rectangle([x, y, x + w - 1, y + bar - 1], fill="#241726")
    d.text((x + w / 2, y + bar / 2), label, fill="#ffd83d", font=font, anchor="mm")
    c.paste(im, (x, y + bar))
c.save(out, quality=90)
print(c.size)
