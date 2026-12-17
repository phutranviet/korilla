"""
Tối ưu ảnh xe cho trang thuê xe: jpg/png -> webp, mỗi ảnh ra 3 bản:
  <prefix>-NN.webp        ảnh đầy đủ, chất lượng cao (giữ kích thước gốc, tối đa 2000px) -> dùng khi bấm xem ảnh lớn
  <prefix>-NN-md.webp     ảnh vừa (cạnh dài 800px)                                       -> ảnh chính trên trang + banner
  <prefix>-NN-thumb.webp  ảnh nhỏ (cạnh dài 320px)                                       -> dải ảnh thu nhỏ

Cách dùng (cần: pip install pillow):
  python scripts/optimize-bike-images.py <thư_mục_ảnh_gốc> <prefix> [số_bắt_đầu]
Ví dụ thêm xe mới:
  python scripts/optimize-bike-images.py ~/anh-xe-vision vision
Ảnh được sắp theo tên file (1.jpg, 2.jpg, ... theo số). Sau đó thêm xe vào js/bikes.js với danh sách ảnh in ra.
Lưu ý: không thể nét hơn ảnh gốc, nên hãy dùng ảnh gốc độ phân giải cao nhất (không dùng ảnh đã bị nén/chụp màn hình).
"""
import os, re, sys
from PIL import Image, ImageOps

def natural(s):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', s)]

def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    src, prefix = sys.argv[1], sys.argv[2]
    start = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'bikes')
    os.makedirs(out, exist_ok=True)
    files = sorted((f for f in os.listdir(src) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))), key=natural)
    paths = []
    for i, f in enumerate(files, start):
        im = ImageOps.exif_transpose(Image.open(os.path.join(src, f))).convert('RGB')
        name = f'{prefix}-{i:02d}'
        for suffix, size, q in (('', 2000, 88), ('-md', 800, 80), ('-thumb', 320, 75)):
            c = im.copy(); c.thumbnail((size, size), Image.LANCZOS)
            p = os.path.join(out, f'{name}{suffix}.webp')
            c.save(p, 'WEBP', quality=q, method=6)
            print(f'{f} -> {name}{suffix}.webp  {os.path.getsize(p)//1024}KB')
        paths.append(f"'./images/bikes/{name}.webp'")
    print('\nimages: [\n    ' + ',\n    '.join(paths) + '\n]')

main()
