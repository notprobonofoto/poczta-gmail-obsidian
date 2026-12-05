from PIL import Image, ImageDraw, ImageFont
# foto: szary awatar
im = Image.new("RGB", (300, 300), (205, 210, 220)); d = ImageDraw.Draw(im)
d.ellipse((105, 55, 195, 145), fill=(150, 158, 175)); d.ellipse((50, 165, 250, 380), fill=(150, 158, 175))
im.save("foto.jpg", quality=88)
# logo: prosty znak + napis, przezroczyste tło
lg = Image.new("RGBA", (600, 160), (0, 0, 0, 0)); d = ImageDraw.Draw(lg)
d.rounded_rectangle((10, 20, 130, 140), 24, fill=(60, 90, 150, 255)); d.polygon([(45, 110), (70, 50), (95, 110)], fill=(255, 255, 255, 255))
try:
    f = ImageFont.truetype("arialbd.ttf", 56)
except Exception:
    f = ImageFont.load_default()
d.text((155, 48), "Przykład", font=f, fill=(60, 90, 150, 255))
lg.save("logo.png")
