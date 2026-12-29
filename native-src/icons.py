# Redraws every launcher icon and splash image in the Android project
import glob
from PIL import Image, ImageDraw
NAVY=(10,15,36,255)
def mark(n, bg=True):
    s=1024; grad=Image.new('RGBA',(2,2))
    grad.putdata([(168,85,247,255),(103,92,241,255),(103,92,241,255),(37,99,235,255)])
    grad=grad.resize((s,s),Image.BILINEAR)
    d=ImageDraw.Draw(grad)
    d.arc((232,232,792,792),-90,180,fill='white',width=76)
    d.line([(512,350),(512,525),(640,605)],fill='white',width=76,joint='curve')
    for x,y in [(512,270),(270,512),(512,350),(640,605)]: d.ellipse((x-38,y-38,x+38,y+38),fill='white')
    if not bg: return grad.resize((n,n),Image.LANCZOS)
    m=Image.new('L',(s,s),0); ImageDraw.Draw(m).rounded_rectangle((0,0,s-1,s-1),230,fill=255); grad.putalpha(m)
    return grad.resize((n,n),Image.LANCZOS)
for f in glob.glob('android/app/src/main/res/**/*.png',recursive=True):
    w,h=Image.open(f).size
    if 'foreground' in f:
        im=Image.new('RGBA',(w,h)); n=int(w*.6); m=mark(n); im.paste(m,((w-n)//2,(h-n)//2),m)
    elif 'splash' in f:
        im=Image.new('RGBA',(w,h),NAVY); n=min(w,h)//3; m=mark(n); im.paste(m,((w-n)//2,(h-n)//2),m)
    else: im=mark(w)
    im.save(f)
