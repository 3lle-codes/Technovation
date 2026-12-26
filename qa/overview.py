"""One sheet with the main pictures of qa/shots.js. python3 qa/overview.py FOLDER (needs Pillow)."""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
folder = sys.argv[1].rstrip('/') + '/'
PICK = [('01', 'The town'), ('04', 'At a door'), ('06', 'A room'), ('05', 'The helper speaks'), ('15', 'List view'), ('17', 'The plan reveal'), ('19', 'Journey Book'), ('21', 'Daily mission'), ('12', 'The stamp')]
font = ImageFont.load_default(26)
for width, name, cols, w in [(1470, '00-overview-computer', 3, 735), (390, '00-overview-phone', 5, 390)]:
    ims = [(Image.open(glob.glob(f'{folder}{n}-*-{width}.png')[0]).convert('RGB'), t) for n, t in PICK]
    h = round(ims[0][0].height * w / ims[0][0].width); rows = -(-len(ims) // cols)
    sheet = Image.new('RGB', (cols * (w + 30) + 30, rows * (h + 70) + 30), 'white'); draw = ImageDraw.Draw(sheet)
    for i, (im, text) in enumerate(ims):
        x, y = 30 + i % cols * (w + 30), 20 + i // cols * (h + 70)
        draw.text((x, y), text, fill='#1d1d22', font=font); sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 40)); draw.rectangle((x - 1, y + 39, x + w, y + 40 + h), outline='#d6dfe9')
    sheet.save(folder + name + '.png')
