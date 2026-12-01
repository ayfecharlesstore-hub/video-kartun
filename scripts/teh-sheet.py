# usage: python3 scripts/teh-sheet.py out.jpg cols file1.jpg ... : lembar kontak gambar diam
import sys, os
from PIL import Image, ImageDraw
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f) for f in files]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
c = Image.new("RGB", (cols * (w + 6), rows * (h + 6)), "white")
d = ImageDraw.Draw(c)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * (w + 6), (i // cols) * (h + 6)
    c.paste(im, (x, y))
    d.rectangle([x, y, x + 62, y + 20], fill="black")
    d.text((x + 5, y + 4), os.path.basename(f)[1:-4], fill="white")
c.save(out, quality=88)
