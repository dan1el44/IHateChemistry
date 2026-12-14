# -*- coding: utf-8 -*-
import os
from PIL import Image, ImageOps

SRC = 'photos'
DST = os.path.join('dist', 'photos_web')
MAX_WIDTH = 1200
QUALITY = 80

os.makedirs(DST, exist_ok=True)

total_src = total_dst = 0
count = 0
for name in sorted(os.listdir(SRC)):
    if not name.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.bmp')):
        continue
    src_path = os.path.join(SRC, name)
    dst_name = os.path.splitext(name)[0] + '.jpg'
    dst_path = os.path.join(DST, dst_name)

    img = Image.open(src_path)
    img = ImageOps.exif_transpose(img)
    if img.mode != 'RGB':
        img = img.convert('RGB')
    if img.width > MAX_WIDTH:
        h = round(img.height * MAX_WIDTH / img.width)
        img = img.resize((MAX_WIDTH, h), Image.LANCZOS)
    img.save(dst_path, 'JPEG', quality=QUALITY, optimize=True, progressive=True)

    total_src += os.path.getsize(src_path)
    total_dst += os.path.getsize(dst_path)
    count += 1

mb = lambda b: b / 1024 / 1024
print(f'Compressed {count} images')
print(f'Source: {mb(total_src):.1f} MB -> Web: {mb(total_dst):.1f} MB')
print(f'Ratio: {total_src / total_dst:.1f}x smaller')