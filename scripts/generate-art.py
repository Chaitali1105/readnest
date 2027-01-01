from PIL import Image, ImageDraw
import math, random
W,H=600,340
frames=[]
random.seed(33)
stars=[(random.randint(290,560),random.randint(26,235),random.random()*6.28) for _ in range(33)]
for f in range(30):
    t=2*math.pi*f/30
    im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
    for y in range(H):
        a=y/H;d.line((0,y,W,y),fill=(int(250-9*a),int(242-11*a),int(247-9*a)))
    # window, frame, night sky
    d.rounded_rectangle((300,18,570,269), radius=135, fill='#bda0b2')
    d.rounded_rectangle((307,25,563,262), radius=128, fill='#e8d9e6')
    d.rectangle((307,146,563,262),fill='#e8d9e6')
    for x,y,p in stars:
        if ((x-435)/128)**2+((y-147)/122)**2<.95:
            brightness=int(180+45*math.sin(t+p));r=1.1+0.7*math.sin(t+p)
            d.ellipse((x-r,y-r,x+r,y+r),fill=(brightness,brightness,170))
    d.ellipse((449,53,506,110),fill='#e9cb83')
    d.ellipse((463,45,514,96),fill='#e8d9e6')
    d.polygon([(308,210),(370,166),(420,204),(477,160),(561,208),(561,261),(308,261)],fill='#cbb3c6')
    d.polygon([(308,236),(373,208),(427,245),(510,194),(563,221),(563,261),(308,261)],fill='#d9c3d2')
    d.rectangle((432,28,438,261),fill='#bda0b2');d.rectangle((307,155,563,160),fill='#bda0b2')
    # shelf and books
    d.rectangle((0,260,600,340),fill='#e8d6e0')
    d.rounded_rectangle((40,277,570,290),radius=5,fill='#c5aaba');d.rectangle((50,290,560,296),fill='#b597aa')
    colors=['#d5b5c8','#e0c9d9','#ead7e0','#c5b1c9','#d3b7cb']
    for i,(w,h) in enumerate([(25,104),(32,125),(24,86),(33,118),(23,94)]):
        x=25+sum([30,37,29,38,28][:i]);y=277-h
        d.rounded_rectangle((x,y,x+w,277),radius=4,fill=colors[i]);d.rectangle((x+3,y+4,x+6,274),fill='#ffffff' if i==2 else '#ab8f9f')
        for yy in [y+13,y+19,265]:d.line((x+8,yy,x+w-4,yy),fill='#e1c997',width=2)
    # lamp
    d.ellipse((181,267,242,278),fill='#b99bab');d.rectangle((208,153,214,270),fill='#b99bab')
    d.polygon([(175,96),(246,96),(264,159),(158,159)],fill='#e6cbd9')
    d.polygon([(182,102),(239,102),(252,154),(170,154)],fill='#f4e0e9')
    d.ellipse((170,155,252,165),fill='#f9edf2')
    d.line((211,165,211,201),fill='#f9dca0',width=1)
    # open book, animated page arc
    d.ellipse((272,263,490,281),fill='#d2bacd')
    d.polygon([(277,243),(378,252),(481,237),(486,270),(379,280),(272,271)],fill='#bfa0b2')
    d.polygon([(282,229),(333,222),(378,241),(378,273),(282,258)],fill='#f3e6c9')
    d.polygon([(378,241),(425,222),(476,228),(476,258),(378,273)],fill='#dfc8a1')
    d.line((378,242,378,273),fill='#ab8a65',width=2)
    for i in range(4):
        d.line((296,235+i*5,365,249+i*4),fill='#b6a284',width=1)
        d.line((392,249+i*4,460,235+i*5),fill='#b6a284',width=1)
    # page turns smoothly up and down
    lift=(1-math.cos(t))*0.5
    d.polygon([(378,242),(round(378+85*(1-lift)),round(226-65*lift)),(round(378+92*(1-lift)),round(250-31*lift)),(378,271)],fill='#f6e9cc',outline='#d5bb94')
    # tea cup and steam
    d.ellipse((493,265,555,277),fill='#d2bacd');d.rounded_rectangle((503,229,542,268),radius=9,fill='#d9b9ca');d.arc((533,236,555,257),270,90,fill='#d9b9ca',width=5);d.ellipse((503,226,542,234),fill='#ead2df');d.ellipse((510,228,535,232),fill='#684732')
    for j in range(3):
        pts=[(521+j*5+math.sin(t+k*.26+j)*3,222-k*1.5) for k in range(18)]
        d.line(pts,fill='#ae8f9f',width=1)
    frames.append(im.quantize(colors=96))
frames[0].save('public/reading-nook.gif',save_all=True,append_images=frames[1:],duration=105,loop=0,optimize=True)
frames[0].convert('RGB').save('public/reading-nook.png')
# small original fluttering book for empty library
frames=[]
for f in range(20):
    t=2*math.pi*f/20
    im=Image.new('RGBA',(100,100),(250,242,247,255)); d=ImageDraw.Draw(im)
    y=4*math.sin(t)
    d.ellipse((20,81,80,87),fill='#e5d1db')
    d.rounded_rectangle((24,29+y,76,72+y),radius=5,fill='#ba9aae')
    d.polygon([(28,30+y),(50,37+y),(50,69+y),(28,61+y)],fill='#fff6d8')
    d.polygon([(50,37+y),(72,30+y),(72,61+y),(50,69+y)],fill='#e6d4af')
    d.polygon([(50,37+y),(50+17*math.cos(t),20+y),(50+20*math.cos(t),53+y),(50,69+y)],fill='#fff6d8')
    for x,yy in [(18,21),(81,17),(83,70)]:
        r=2+math.sin(t+x);d.line((x-r,yy,x+r,yy),fill='#b3945f',width=1);d.line((x,yy-r,x,yy+r),fill='#b3945f',width=1)
    frames.append(im.convert('P',palette=Image.Palette.ADAPTIVE))
frames[0].save('public/flutter-book.gif',save_all=True,append_images=frames[1:],duration=100,loop=0,optimize=True)
