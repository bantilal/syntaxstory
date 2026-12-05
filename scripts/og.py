from PIL import Image, ImageDraw, ImageFont
im = Image.new('RGB', (1200, 630), '#E8ECF3'); d = ImageDraw.Draw(im)
d.text((100, 220), 'QuickToolBox', font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 96), fill='#1B2A41')
d.text((104, 370), 'Free online tools that just work', font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 40), fill='#0F766E')
im.save('public/og/default.png')
