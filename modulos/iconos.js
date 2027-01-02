/* Iconos propios: cada emoji de la app se ve como un símbolo de línea del mismo estilo.
   El texto no cambia (el emoji queda oculto dentro del icono), así nada de la app se rompe.
   También aplica la traducción cuando otro módulo la registra (GRIco.texto). */
(function(){
'use strict';
if(window.GRIco)return;

/* formas: "o cx cy r" círculo · "r x y w h radio" rectángulo · lo demás es un trazo · "*" = relleno */
const D={
box:'M12 3l8 4.5v9L12 21l-8-4.5v-9z;M4 7.5l8 4.5 8-4.5M12 12v9;M8 5.2l8 4.6',
star:'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',
crown:'M4 18h16;M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z',
clapper:'r3 9 18 11 2;M3 9l1-4 16-1 .4 3.4;M8 5l3 3.6M14 4.6l3 3.6',
sparkle:'M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8z;M19 15v5M16.5 17.5h5',
videocam:'r3 7 13 11 2;M16 11l5-3v9l-5-3;o7.5 11 1.2',
drop:'M12 3s6.5 6.8 6.5 11.2a6.5 6.5 0 01-13 0C5.5 9.8 12 3 12 3z',
pipette:'M15 4l5 5-2 2-5-5z;M13 8l-8 8v3h3l8-8',
bolt:'M13 3L5 13.5h5.5L10 21l8.5-11H13z',
ratio:'M4 20V5l15 15z;M7.5 16.5v-4l4 4z',
pencil:'M4 20l1-4.5L16 4.5a2.1 2.1 0 013 3L8 18.5z;M14 6.5l3 3',
fullscreen:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
film:'r3 5 18 14 2;M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4',
speaker:'M4 9h4l5-4v14l-5-4H4z;M16.5 9a4.5 4.5 0 010 6M19 6.5a8 8 0 010 11',
factory:'M3 21V10l6 4v-4l6 4V4h4l2 17z;M7 18h2M12 18h2',
plus:'M12 5v14M5 12h14',
scissors:'o6 6.5 2.5;o6 17.5 2.5;M8 8l12 10M8 16L20 6',
stopwatch:'o12 14 7.5;M12 10v4l2.5 1.5M9 3h6M12 3v3.5M18.5 7l1.5-1.5',
wand:'M4 20L15 9;M13 7l4 4;M17 3v3M21 7h-3M20 3.5l-1.8 1.8',
mic:'r9 3 6 11 3;M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7',
trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13;M10 11v5M14 11v5',
search:'o10.5 10.5 6.5;M15.5 15.5L21 21',
puzzle:'M5 7h4a2.5 2.5 0 115 0h4v5a2.5 2.5 0 110 5v3H5z',
type:'M3 18L8 6l5 12M4.8 14h6.4;o17.5 15 3;M20.5 11.5V18',
bone:'M8.5 15.5l7-7;M8.5 15.5a2.3 2.3 0 11-3.2 3.2 2.3 2.3 0 11.5-4.2 2 2 0 012.7 1zM15.5 8.5a2.3 2.3 0 113.2-3.2 2.3 2.3 0 11-.5 4.2 2 2 0 01-2.7-1z',
eye:'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z;o12 12 3',
gradient:'r4 4 16 16 3;M4 10h16;M4 14h16;M4 17.5h16',
sunrise:'M3 18h18M6 21h12;M7 18a5 5 0 0110 0;M12 7V3.5M5 11l-1.8-1.2M19 11l1.8-1.2M9.5 6L12 3.5 14.5 6',
melt:'M4 5h16v6c0 2-2 2-2 4v2a1.8 1.8 0 01-3.6 0v-3c0-2-3-2-3 0v6a1.8 1.8 0 01-3.6 0v-6c0-2-3.8-1-3.8-3z',
chart:'M4 4v16h16;M7 16l4-5 3 3 5-7',
circle:'o12 12 8',
dot:'*o12 12 6.5',
shadow:'o12 12 8;*M12 4a8 8 0 010 16z',
lock:'r5 11 14 9 2;M8 11V8a4 4 0 018 0v3;M12 14.5v2.5',
unlock:'r5 11 14 9 2;M8 11V8a4 4 0 017.6-1.7;M12 14.5v2.5',
tag:'M3 4h8l10 10-8 8L3 12z;o7.5 8.5 1.5',
joystick:'o12 6 3;M12 9v7;r4 16 16 5 2;M16 13h2',
person:'o12 5 2.5;M12 8v7M7 11l5-1.5 5 1.5M12 15l-3.5 6M12 15l3.5 6',
masks:'M3 5h10v6a5 5 0 01-10 0z;M6 9h.5M9.5 9h.5M6 12.5c1.2 1 2.8 1 4 0;M14 9h7v5a5 5 0 01-8.5 3.6;M17 13h.5',
fog:'M4 9h13M7 13h13M4 17h10M9 5h8',
refresh:'M20 12a8 8 0 11-2.4-5.7;M20 3.5V8h-4.5',
ball:'o12 12 8.5;M3.5 12h17M12 3.5v17;M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12',
clock:'o12 12 8.5;M12 7v5l3.5 2',
flag:'M5 21V4;M5 4h11l-2 4 2 4H5',
finish:'M5 21V4;r5 4 14 9 1;*r5 4 4.7 4.5 0;*r14.3 4 4.7 4.5 0;*r9.7 8.5 4.6 4.5 0',
door:'M5 21h14M7 21V3h10v18;o14 12 .9',
telescope:'M3 11l13-7 3 5-13 7z;M10 13.5L7 21M12 12.5L17 21',
diamond:'M12 3l8 9-8 9-8-9z',
fan:'M12 20L3 8a13 13 0 0118 0z;M12 20L8 5.5M12 20l4-14.5',
flip:'M12 3v18;M8 7l-5 5 5 5zM16 7l5 5-5 5z',
invader:'M7 9V7h2V5h2v2h2V5h2v2h2v2h2v6h-2v-2h-1v2h-2v2h-2v-2h-2v2H8v-2H7v-2H6v2H4V9h2V7;o10 11 .9;o14 11 .9',
spiral:'M12 12a2 2 0 112 2 4 4 0 11-4-4 6 6 0 016-6 8 8 0 018 8',
waves:'M3 8c3-3 5-3 8 0s7 3 10 0M3 13c3-3 5-3 8 0s7 3 10 0M3 18c3-3 5-3 8 0s7 3 10 0',
book:'M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v14',
books:'r3 4 4.5 16 1;r9 4 4.5 16 1;M15 5l3.8-1 3 15-3.8 1z',
gem:'M6 4h12l4 6-10 11L2 10z;M2 10h20M9 4l-2 6 5 11 5-11-2-6',
wind:'M3 9h11a2.8 2.8 0 10-2.8-2.8M3 13h15a2.8 2.8 0 11-2.8 2.8M3 17h7',
hole:'M3 13a9 4.5 0 1018 0 9 4.5 0 10-18 0z;*M7 13a5 2.2 0 1010 0 5 2.2 0 10-10 0z',
burst:'M12 2l2 6 6-3-3 6 5 3-6 1 2 6-5-3-3 5-1-6-6 2 3-5-4-4 6-.5z',
forward:'*M4 5.5l8 6.5-8 6.5zM12 5.5l8 6.5-8 6.5z',
rewind:'*M20 5.5L12 12l8 6.5zM12 5.5L4 12l8 6.5z',
elastic:'o12 16 5;M12 11V3M9.5 3h5;o12 16 1.2',
rocket:'M12 3c4 2.5 5 7 3.5 12h-7C7 10 8 5.500 12 3z;o12 9.5 1.8;M8.5 13L5 16v3l4-2M15.5 13L19 16v3l-4-2M12 17v4',
heart:'M12 20S3.5 14.8 3.5 9A4.5 4.5 0 0112 6.5 4.5 4.5 0 0120.5 9c0 5.8-8.5 11-8.5 11z',
nib:'M12 3l5 9-3 7h-4l-3-7z;M12 3v9;o12 13 1.5;M9 21h6',
brush:'M20 4c-4 2-9 6-11 10l2 2c4-2 8-7 9-12z;M9 14c-3 0-4 2-4 4l-2 2c3 1 8 .500 8-4',
stripes:'r4 4 16 16 3;M8 4L4 8M15 4L4 15M20 6L6 20M20 13l-7 7',
tent:'M3 20L12 5l9 15zM12 5V2.5M12 12l-4 8M12 12l4 8',
tv:'r3 7 18 13 2;M8 3l4 4 4-4',
burstlines:'M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5',
mirror:'r6 3 12 15 6;M12 18v3M8 21h8;M9 10l3-3M10 13l5-5',
flame:'M12 3c1 4 6 5.5 6 11a6 6 0 01-12 0c0-2.5 1-4 2.5-5 0 2 1 3 2 3C12 10 10 7 12 3z',
torch:'M7 3h10v4l-2.5 3v11h-5V10L7 7zM7 7h10;M12 13v2.5',
fist:'M6 11V8a1.6 1.6 0 013.2 0V7a1.6 1.6 0 013.2 0v.5a1.6 1.6 0 013.2 0V9a1.5 1.5 0 013 0v5a7 7 0 01-7 7c-3 0-5-2-6.500-5L4 13a1.6 1.6 0 012-2z',
page:'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5',
card:'r5 3 14 18 2;M12 8l3 4-3 4-3-4z',
carousel:'r8 6 8 12 1;M5 8v8M2.500 10v4M19 8v8M21.500 10v4',
tvoff:'r3 7 18 13 2;M8 3l4 4 4-4;M4 4l16 17',
bubbles:'o8.500 14.500 5;o17 8 3.500;o17.500 17.500 2',
bricks:'r3 5 18 14 1;M3 9.700h18M3 14.300h18M9 5v4.700M15 9.700v4.600M9 14.300V19',
turtle:'M5 15a7 6 0 0114 0z;M19 13h2.500v-2M7 15v3M16 15v3M3 15h2;M9 10l3 5 3-5',
rabbit:'o12 15.500 5;M10 11C8 7 7 3 9 3s3 4 3 7.500M14 11c2-4 3-8 1-8s-3 4-3 7.500;o10.500 14.500 .6;o13.500 14.500 .6',
vibrate:'r8 4 8 16 2;M4 8l-1.500 2L4 12l-1.500 2L4 16M20 8l1.500 2-1.500 2 1.500 2-1.500 2',
sliders:'M5 4v6M5 14v6M12 4v10M12 18v2M19 4v2M19 10v10;o5 12 2;o12 16 2;o19 8 2',
link:'M9.500 14.500l5-5M10.500 6.500l2-2a4.200 4.200 0 016 6l-2 2M13.500 17.500l-2 2a4.200 4.200 0 01-6-6l2-2',
mountain:'M2 19L9 7l4 6 2.500-3.500L22 19z;o17 6 1.800',
globe:'o12 12 9;M3 12h18M12 3c3 2.500 3 15.500 0 18M12 3c-3 2.500-3 15.500 0 18',
earth:'o12 12 9;M4 8l4 1 2 3-1 3 2 2 .500 3M14 3.500l-1 3 3 2 4-.500M20 14l-3 .500-1 3 1 2',
elevator:'r5 3 14 18 2;M12 3v18;M7.500 10l1.500-2 1.500 2zM13.500 8l1.500 2 1.500-2z',
gradcap:'M2 9l10-5 10 5-10 5z;M6 11v5c3 3 9 3 12 0v-5;M22 9v6',
party:'M4 20l5-12 7 7z;M14 4v3M19 5l-2 3M21 11h-3M11 4l.500 1M20 16l-1 .500',
glove:'M7 12V7a5 5 0 0110 0v1a3 3 0 010 6l-1 3H8l-1-5zM8 20h8M11 9v4',
face:'o12 12 9;M8 9h.500M15.500 9h.500M7.500 14c2.500 3 6.500 3 9 0;M13 16.500v2a1.500 1.500 0 003 0v-2.500',
smile:'o12 12 9;M8.500 9.500h.100M15.500 9.500h.100M8 14c2 2.500 6 2.500 8 0',
gamepad:'M7 8h10a5 5 0 015 5v2a3 3 0 01-5.500 1.500L15 15H9l-1.500 1.500A3 3 0 012 15v-2a5 5 0 015-5z;M7.500 10.500v3M6 12h3;o16 11 .8;o18 13 .8',
steps:'M8 4c2 0 3 2 3 4.500S10 13 8.500 13 6 11 6 8.500 6.500 4 8 4zM7 15.500h3M16 9c-1.500 0-2.500 2-2.500 4.500S14.500 18 16 18s2.500-2 2.500-4.500S17.500 9 16 9zM14.500 20.500h3',
cloud:'M7 18a4.500 4.500 0 01-.500-9 6 6 0 0111.500 1.500A3.800 3.800 0 0117 18z',
rain:'M7 14a4 4 0 01-.500-8 5.500 5.500 0 0110.500 1.500A3.300 3.300 0 0116.500 14z;M8 17l-1 3M12.500 17l-1 3M17 17l-1 3',
storm:'M7 14a4 4 0 01-.500-8 5.500 5.500 0 0110.500 1.500A3.300 3.300 0 0116.500 14z;M12 13l-2.500 4h3L10 21.500',
cloudsun:'o8 7 3;M8 1.500v1M2.500 7h1M4 3l.800.800M12 3l-.800.800;M9 20a3.500 3.500 0 010-7 5 5 0 019.500 1.300A2.900 2.900 0 0117.500 20z',
home:'M3 11l9-7 9 7;M5 10v10h14V10;M10 20v-5h4v5',
car:'M3 16v-4l2-1 2-4h9l3 4 2 1v4h-2M3 16h2M9 16h6;o7 16.500 2;o17 16.500 2;M7 11h11',
ghost:'M5 21V11a7 7 0 0114 0v10l-2.300-2-2.300 2-2.400-2-2.400 2-2.300-2z;o9.500 10.500 1;o14.500 10.500 1',
check:'M4.500 12.500l5 5L19.500 7',
checkbox:'r4 4 16 16 3;M8 12l3 3 5-6',
key:'o8 8 4.500;M11.500 11.500L20 20M16 16l2-2M18.500 18.500l2-2',
square:'r5 5 14 14 2',
fsquare:'*r5 5 14 14 2',
snow:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4l2.500 2 2.500-2M9.500 20l2.500-2 2.500 2',
orb:'o12 10.500 7.500;M7 21h10M8.500 17.500L7 21M15.500 17.500L17 21;M9 8a4 4 0 013-2',
sun:'o12 12 4.500;M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800',
moon:'M19 14.500A8 8 0 019.500 5a8 8 0 109.500 9.500z',
image:'r3 4 18 16 2;o9 10 1.800;M21 16l-5-5-9 9',
camera:'M3 8h4l2-3h6l2 3h4v12H3z;o12 13.500 3.800',
flash:'M3 8h4l2-3h6l2 3h4v12H3z;M13 10l-3 4h4l-3 4',
pulse:'M2.500 12h4l2.500-7 4.500 14 2.500-7h5.500',
target:'o12 12 8.500;o12 12 4.500;*o12 12 1.400',
palette:'M12 3a9 9 0 100 18c1.500 0 2-1 2-2s-1-2 0-3 7 1 7-4c0-5-4-9-9-9z;o7.500 11.500 1.200;o10 7.500 1.200;o15 7.500 1.200',
snail:'o13 11 5.500;o13 11 2;M3 19h16a3 3 0 003-3v-4M7 16.500V9L4.500 5M7 9l2-3',
drum:'M4 10a8 3 0 1016 0 8 3 0 10-16 0z;M4 10v7c0 4 16 4 16 0v-7;M3 3l8 6M21 3l-8 6',
people:'o9 8 3;o17 9 2.400;M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M15 14.200c3 0 6 1.600 6 5.800',
glasses:'o7 14 3.800;o17 14 3.800;M10.800 13.500c.800-1 1.600-1 2.400 0M3.200 14L5 7h2M20.800 14L19 7h-2',
brightness:'o12 12 4;*M12 8a4 4 0 010 8z;M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800',
bulb:'M9 18h6M10 21h4;M12 3a6 6 0 00-3.500 10.900c.700.600 1 1.300 1 2.100h5c0-.800.300-1.500 1-2.100A6 6 0 0012 3z',
cassette:'r2.500 6 19 13 2;o8 12 2;o16 12 2;M10 12h4M7 19l1.500-3h7L17 19',
pause:'*r6 5 4 14 1;*r14 5 4 14 1',
play:'*M7 5l12 7-12 7z',
playleft:'*M17 5L5 12l12 7z',
stop:'*r6 6 12 12 2',
skipback:'*M19 5l-10 7 10 7z;M6 5v14',
skipfwd:'*M5 5l10 7-10 7z;M18 5v14',
save:'M5 3h11l4 4v12a2 2 0 01-2 2H5a1 1 0 01-1-1V4a1 1 0 011-1z;M8 3v5h7V3M8 21v-7h8v7',
folder:'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z',
folderopen:'M3 18V7a2 2 0 012-2h4l2 2h7a2 2 0 012 2v1;M3 19l3-9h16l-3 9z',
folders:'M8 6h4l1.500 2H21v9H8zM3 10v10h13',
dice:'r4 4 16 16 3;*o8.800 8.800 1.300;*o15.200 15.200 1.300;*o12 12 1.300;*o15.200 8.800 1.300;*o8.800 15.200 1.300',
upbox:'r4 4 16 16 3;M8 14l4-4 4 4',
robot:'r4 8 16 12 3;M12 8V4;o12 3.500 1;o9 13 1.400;o15 13 1.400;M9 17h6M2 12v4M22 12v4',
minus:'M5 12h14',
equals:'M5 9h14M5 15h14',
warning:'M12 3l10 17H2z;M12 10v4.500M12 17.200v.100',
ban:'o12 12 9;M5.600 5.600l12.800 12.800',
eraser:'M7 20h13;M5 13l8-8a2 2 0 012.800 0l3.200 3.200a2 2 0 010 2.800L11 19H8l-3-3a2 2 0 010-3zM9 9l6 6',
note:'M9 18V5l11-2v13;o6.500 18 2.500;o17.500 16 2.500',
clipboard:'r5 5 14 16 2;r9 3 6 4 1;M9 12h6M9 16h4',
pin:'M9 3h6l-1 6 3 4H7l3-4zM12 13v8',
loop:'M4 11V9a3 3 0 013-3h11M15 3l3 3-3 3M20 13v2a3 3 0 01-3 3H6M9 21l-3-3 3-3',
hash:'M9 4L7 20M17 4l-2 16M4 9h17M3 15h17',
backpack:'M7 8a5 5 0 0110 0v0H7z;r5 8 14 13 3;r8 13 8 5 1;M9 5.500V4h6v1.500',
hourglass:'M6 3h12M6 21h12;M8 3v3c0 3 4 4 4 6s-4 3-4 6v3M16 3v3c0 3-4 4-4 6s4 3 4 6v3',
toolbox:'r3 8 18 12 2;M9 8V5h6v3;M3 13h18M10 11v4M14 11v4',
fish:'M3 12c3-5 10-7 15 0-5 7-12 5-15 0zM18 12l3.500-4v8z;o7.500 10.500 .8',
skull:'M12 3a8 8 0 00-5 14v3h10v-3a8 8 0 00-5-14z;o9 11 1.800;o15 11 1.800;M10.500 20v-2M13.500 20v-2',
radiation:'o12 12 9;*o12 12 2;*M12 12L8.500 6a7 7 0 017 0zM12 12h7a7 7 0 01-3.500 6zM12 12l-3.500 6A7 7 0 015 12z',
paw:'*M12 12c3 0 5 3.500 5 5.500S15 20 12 19s-5 1.500-5-1.500S9 12 12 12z;o5.500 11 2;o9 6.500 2;o15 6.500 2;o18.500 11 2',
clover:'M12 12C8 12 5 9.500 7 7s5-.500 5 5c0-5.500 3-7.500 5-5s-1 5-5 5c4 0 7 2.500 5 5s-5 .500-5-5c0 5.500-3 7.500-5 5s1-5 5-5zM12 12l3 9',
arrowr:'M4 12h16M14 6l6 6-6 6',
arrowl:'M20 12H4M10 6l-6 6 6 6',
arrowu:'M12 20V4M6 10l6-6 6 6',
arrowd:'M12 4v16M6 14l6 6 6-6',
download:'M12 4v11M7 11l5 5 5-5M5 20h14',
upload:'M12 16V4M7 9l5-5 5 5M5 20h14',
close:'M6 6l12 12M18 6L6 18',
cone:'M10 3h4l4.500 16h-13zM3 20h18M8.500 10h7M7 15h10',
tap:'M9 12V5a1.700 1.700 0 013.400 0v6l4.600 1a2 2 0 011.600 2.300L17.500 21h-7L6 15.500c-1-1.500.800-3 2-2z',
bandage:'r2 8.500 20 7 3.500;M8.500 8.500v7M15.500 8.500v7;*o11 11 .6;*o13 13 .6;*o13 11 .6;*o11 13 .6',
road:'M8 3L4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3',
hop:'M4 20c1-9 5-12 8-12s7 3 8 12;o12 4.500 2;M17 17l3 3 2-4',
swords:'M4 4l12 12M20 4L8 16M13 19l6-6M5 13l6 6M16 16l4 4M8 16l-4 4',
axe:'M5 21L15 7;M12 3c5 0 8 3 8 8l-4-1-5-4z',
hammer:'M4 21l9-11;M10 6l4-3 7 7-3 3-2-2-2 1-4-4z',
pickaxe:'M5 21L16 7;M6 5c6-3 12 0 15 7-5-4-9-5-15-7z',
shield:'M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6z',
blaster:'M3 7h17v5h-7l-1 3H9l-2 5H3l2-8H3zM13 12v2',
chair:'M7 3v18M7 13h11v8M7 7h3',
armchair:'M6 11V6a3 3 0 013-3h6a3 3 0 013 3v5;M3 11h4v4h10v-4h4v8H3zM5 19v2M19 19v2',
bed:'M3 6v14M3 11h18v9M3 17h18;r5.500 7.500 6 3.500 1.500',
tree:'o12 9 6.500;M12 10v11M12 14l-3-2.500M12 12.500l3-2.500M8.500 21h7',
pine:'M12 3l5 6h-2.500l4.500 6H5l4.500-6H7zM12 15v6',
rock:'M3 19l3-8 6-4 6 3 3 9zM9 13l3-2 4 2',
mushroom:'M3 12a9 8 0 0118 0z;M9 12l-1 8h8l-1-8;*o8.500 8 1.200;*o15 7.500 1.200',
castle:'M4 21V5h3v3h3V5h4v3h3V5h3v16zM10 21v-4a2 2 0 014 0v4',
pail:'M4 9h16l-2 11H6zM4 9a8 6 0 0116 0',
barrel:'M7 3h10c3 5 3 13 0 18H7C4 16 4 8 7 3zM5 9h14M5 15h14',
coin:'o12 12 9;o12 12 5.500;M12 9.500v5',
flask:'M9 3h6M10 3v6L4.500 19a1.500 1.500 0 001.400 2h12.200a1.500 1.500 0 001.400-2L14 9V3;M7.500 15h9',
bomb:'o10.500 14 6.500;M15 9.500l2.500-2.500M17.500 7c0-2 1.500-3 3.500-3M8 11.500a4 4 0 012-1.500',
candle:'r9 11 6 10 1;M12 11V9M12 3c2 2.500 2.500 6 0 6s-2-3.500 0-6z',
moto:'o5.500 16 3.500;o18.500 16 3.500;M5.500 16l4-6h6l3 6M9.500 10L8 7H5.500M15.500 10l1-3H19',
bike:'o6 16 4;o18 16 4;M6 16l4-8h6l2 8M10 8l4 8H6M9 5h3M16 8l-1-3h2.500',
bus:'r4 4 16 14 3;M4 11h16M12 4v7;o8 15 1;o16 15 1;M7 18v3M17 18v3',
copter:'M3 5h18M12 5v4;M7 9h7a6 6 0 016 6H9a4 4 0 01-4-4zM3 10l3 2;M9 19h9M11 15v4M16 15v4',
mappin:'M12 21s-7-6-7-11.500a7 7 0 0114 0C19 15 12 21 12 21z;o12 9.500 2.500',
chat:'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5',
monitor:'r3 4 18 12 2;M8 20h8M12 16v4',
phone:'r7 2.500 10 19 2;M10.500 18.500h3',
bird:'M16 7a3.500 3.500 0 013.500 3.500c0 5-4 8.500-9.500 8.500H3l5-4c-2-3-1-9 3-9M19 9.500l3 1-3 1.500;o15.500 10 .7;M9 12c2 2 5 1.500 6-.500',
runner:'o15 4.500 2;M13 8l-3 5 4 3-1.500 5M13 8l4 3 3-.500M13 8L9 8 6.500 11M10 13l-2 4-4 .500',
acrobat:'o12 19 2;M12 16V9M12 9L6 3M12 9l6-6M12 13L6 11M12 13l6-2',
sunset:'M3 18h18M6 21h12;M7 18a5 5 0 0110 0;M12 3v6M9.500 6.500L12 9l2.500-2.500M5 11l-1.800-1.200M19 11l1.800-1.200',
stadium:'M3 9a9 4 0 1018 0 9 4 0 10-18 0z;M3 9v7c0 5 18 5 18 0V9;M8 12.500V19M16 12.500V19;M12 2v3M12 2h4l-1.500 1.500',
move:'M12 3v18M3 12h18M12 3L9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
thumb:'M3 11h4v10H3zM7 12l4-8a2 2 0 013 2l-1 4h6a2 2 0 012 2.500l-2 7a2 2 0 01-2 1.500H7',
hand:'M8 12V5.500a1.500 1.500 0 013 0V11V4a1.500 1.500 0 013 0v7V5.500a1.500 1.500 0 013 0V13v-3a1.500 1.500 0 013 0v5a6 6 0 01-6 6h-2c-3 0-4.500-2-6-4.500L4 13a1.600 1.600 0 012.500-1.800z',
hat:'M7 17V5h10v12M3 17h18v3H3zM7 13h10',
clip:'M8 7v9a4 4 0 008 0V6a2.500 2.500 0 00-5 0v9.500a1 1 0 002 0V8',
handshake:'M2 8l4-2 5 3-3 3c1 2 3 1 5-1l6 6-3 3-2-1-1 1-2-1-1 1-6-5H2z;M22 8l-4-2-5 2',
bell:'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 20.500a2.200 2.200 0 004 0',
cabinet:'r5 3 14 18 2;M5 9h14M5 15h14M10 6h4M10 12h4M10 18h4',
fireworks:'M8 3v4M8 11v4M2 9h4M10 9h4M4 5l2.500 2.500M9.500 10.500L12 13M12 5L9.500 7.500M6.500 10.500L4 13;M18 14v2M18 20v1M14.500 17.500h2M20 17.500h2M15.500 15l1 1M19.500 19l1 1',
antenna:'M12 11v10M8 21h8;o12 9 2;M7.500 13.500a6.500 6.500 0 010-9M16.500 4.500a6.500 6.500 0 010 9M4.700 16a10 10 0 010-14M19.300 2a10 10 0 010 14',
plug:'M9 3v5M15 3v5;M6 8h12v3a6 6 0 01-12 0zM12 17v4',
noentry:'o12 12 9;M7 12h10',
scroll:'M6 4h11a2 2 0 012 2v12a3 3 0 01-3 3H7a3 3 0 01-3-3v-2h11v2a2 2 0 002 2M6 16V6a2 2 0 00-2-2h2;M9 8h6M9 12h6',
letters:'M3 18L7 6l4 12M4.500 14h5;M14 6v12h3.500a3 3 0 000-6H14h3a3 3 0 000-6z',
triangle:'M12 4l9 16H3z',
triangledn:'M12 20L3 4h18z',
gear:'o12 12 3.200;M10.500 2.500h3l.500 2.800 2 .800 2.400-1.600 2.100 2.100L18.900 9l.800 2 2.800.500v3l-2.800.500-.800 2 1.600 2.400-2.100 2.100-2.400-1.600-2 .800-.500 2.800h-3l-.500-2.800-2-.800-2.400 1.600-2.100-2.100L5.100 17l-.800-2-2.800-.500v-3l2.800-.500.800-2-1.600-2.400 2.100-2.100L8 6.100l2-.800z',
magnet:'M5 3h4v9a3 3 0 006 0V3h4v9a7 7 0 01-14 0zM5 7h4M15 7h4',
dancer:'o13 4 2;M13 7l-2 6 4 3v5M11 13l-3 7M12 8L7 10 5 7M13 8l4 3 3-3',
inbox:'M4 13h4l1.500 3h5l1.500-3h4v7H4zM4 13l3-9h10l3 9;M12 6v6M9.500 9.500L12 12l2.500-2.500',
cylinder:'M5 6a7 2.800 0 1014 0 7 2.800 0 10-14 0z;M5 6v12c0 3.700 14 3.700 14 0V6',
coneshape:'M12 3l7 15M12 3L5 18;M5 18a7 2.800 0 1014 0 7 2.800 0 10-14 0z',
torus:'o12 12 9;o12 12 3.500',
capsule:'r7 2.500 10 19 5;M7 12h10',
mouse:'r6 3 12 18 6;M12 3v7M6 10h12',
volcano:'M2 20l6-11h8l6 11z;M8 9l2 3 2-2 2 3 2-4;M10 6V3M14 6l2-2.500',
planet:'o12 12 6;M4.500 15.500c-4 2.500-2 3.500 4 1.500s12-6 12.500-9c.300-2-2-2-4.500-1',
lantern:'M9 3h6v3H9zM7 6h10l1.500 12h-13zM8 18h8v3H8z;M12 9c1.500 2 1.500 5 0 5s-1.500-3 0-5z',
wrench:'M14.500 6.500a4.500 4.500 0 00-6 5.600L3 17.600 6.400 21l5.500-5.500a4.500 4.500 0 005.600-6l-3 3-3-.500-.500-3z',
leaf:'M4 20C4 9 11 4 21 4c0 10-5 16-13 16M4 20c3-6 7-9 12-11',
fountain:'M4 16h16l-2 5H6zM12 16V6;M12 6C9 2 5 4 5 9M12 6c3-4 7-2 7 3',
octopus:'M6 11a6 6 0 0112 0v3H6zM6 14c0 4-2 3-3 6M10 14c0 4-1 5-2 7M14 14c0 4 1 5 2 7M18 14c0 4 2 3 3 6;o10 10 .8;o14 10 .8',
dino:'M13 3h7v6h-5v2h3v2h-3l-2 4v4h-2v-3l-2-1-2 4H5l1-6-4-5 5 3 6-2z;o15.500 5.500 .6',
frog:'M4 14a8 6 0 0016 0c0-3-3-5-8-5s-8 2-8 5z;o7.500 8 2.500;o16.500 8 2.500;M8.500 15c2 1.500 5 1.500 7 0',
window:'r4 4 16 16 2;M12 4v16M4 12h16',
info:'o12 12 9;M12 11v6M12 7.500v.100',
zombie:'o12 12 9;M7.500 9l3 3M10.500 9l-3 3;o15.500 10.500 1.500;M8 17l1.500-1.500L11 17l1.500-1.500L14 17l1.500-1.500',
broom:'M20 3l-9 9;M9 10l5 5-3 6c-3 0-7-3-8-7zM6 15l2.500 3M9 13.500l3 3.500',
eject:'*M12 5l7 9H5z;*r5 17 14 2.500 1',
shuffle:'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3',
octagon:'M8 3h8l5 5v8l-5 5H8l-5-5V8z;M9 12h6',
ruler:'r2 8 20 8 1.500;M6 8v3.500M10 8v5M14 8v3.500M18 8v5',
undo:'M9 14L4 9l5-5;M4 9h10a6 6 0 010 12h-3',
redo:'M15 14l5-5-5-5;M20 9H10a6 6 0 000 12h3',
rotl:'M4 12a8 8 0 102.400-5.700;M4 3.500V8h4.500',
rotr:'M20 12a8 8 0 11-2.400-5.700;M20 3.500V8h-4.500',
donut:'o12 12 9;o12 12 3.500;M6 9l2 1M11 5.500l.500 2M17 9l-2 1.200M16 16l-1.500-1.500',
fish2:'M3 12c3-5 10-7 15 0-5 7-12 5-15 0z',
sofa:'M4 12V8a2 2 0 012-2h12a2 2 0 012 2v4;M2 12h4v3h12v-3h4v7H2z',
menu:'M4 7h16M4 12h16M4 17h16',
dots:'*o5.500 12 1.700;*o12 12 1.700;*o18.500 12 1.700',
chevd:'M6 9l6 6 6-6',
user:'o12 8 4;M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7',
video:'r3 5 18 14 3;*M10 9l5 3-5 3z',
stick:'o12 5 2.800;M12 8v7.500M6.500 12L12 10l5.500 2M12 15.500L8 21M12 15.500l4 5.500',
cube:'M12 3l8 4.500v9L12 21l-8-4.500v-9z;M12 12l8-4.500M12 12v9M12 12L4 7.500',
pixels:'M5 5h4v4H5zM15 5h4v4h-4zM9 9h6v6H9zM5 15h4v4H5zM15 15h4v4h-4z',
fontA:'M5 19l7-15 7 15M8 13.500h8',
particles:'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z;M19 16l.800 2.200L22 19l-2.200.800L19 22l-.800-2.200L16 19l2.200-.800z',
newfile:'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M12 11v6M9 14h6',
bone2:'o6 6 2.500;o18 18 2.500;M8 8l8 8',
lang:'M3 5h10M8 3v2c0 5-2 8-5 10M5 9c1.500 3 4 5 7 6;M13 21l4.500-10L22 21M14.500 17.500h6',
copy:'r8 8 12 12 2;M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3',
onion:'o9 12 6;o15 12 6',
grid:'M3 9h18M3 15h18M9 3v18M15 3v18',
cursor:'M5 3l14 8-6 1.500L10 19z',
layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
keyboard:'r2 6 20 12 2;M6 10h.500M10 10h.500M14 10h.500M18 10h.500M7 14h10',
help:'o12 12 9;M9.500 9.500a2.600 2.600 0 015 .800c0 1.800-2.500 2.200-2.500 4M12 17.500v.100',
zoomin:'o10.500 10.500 6.500;M15.500 15.500L21 21M10.500 7.500v6M7.500 10.500h6',
zoomout:'o10.500 10.500 6.500;M15.500 15.500L21 21M7.500 10.500h6',
lattice:'r4 4 16 16 2;M4 12c4-3 12 3 16 0M12 4c-3 4 3 12 0 16;*o4 4 1.800;*o20 4 1.800;*o4 20 1.800;*o20 20 1.800',
sculpt:'M4 20c0-6 3-8 5-8V6a2 2 0 014 0v4c3 0 6 1 6 5v5z;M15 4l4 4M19 3v3h-3'
};

/* emoji → icono (sin el selector de variante) */
const M={};
('🕸lattice 🗿sculpt 📦box ⭐star 👑crown 🎬clapper ✨sparkle 🎥videocam 💧drop ⚡bolt 📐ratio ✏pencil ⛶fullscreen 🎞film 🔊speaker 🏭factory ➕plus ✂scissors ⏱stopwatch 🪄wand 🎙mic 🗑trash 🔍search '+
'🧩puzzle 🔤type 🦴bone 👁eye 🌈gradient 🌅sunrise 🫠melt 📈chart 🌑shadow 🔒lock 🏷tag 🕹joystick 🧍person ⬅arrowl ➡arrowr ⬆upload ⬇download 🎭masks ⚫dot ⚪circle 🔵dot ◢ratio 🌫fog 🔄refresh '+
'🏀ball 🕐clock 🏁finish 🚪door 🔭telescope 🔶diamond 🪭fan 🔃flip 👾invader 🌀spiral 🌊waves 📖book 💎gem 💨wind 🕳hole ✴burst 🌟burst ⏩forward 🔎search 🪀elastic 📹videocam 🚀rocket '+
'❤heart 🖋nib 🖌brush 🦓stripes 🎪tent 📺tv 💢burstlines 🪞mirror 🔥flame 🔦torch 💥burst 👊fist 📄page 🧊cube 🃏card 🎠carousel 📴tvoff 🫧bubbles 🧱bricks 🐢turtle 🐇rabbit 📳vibrate '+
'✓check ✔check 🎚sliders 🔗link 🏔mountain 🔓unlock 🌐globe 🛗elevator 🎓gradcap ⏪rewind 🎉party 🥊glove 🤪face 🎮gamepad 👣steps 🌧rain 🏠home 🚗car 👻ghost ✅checkbox 🔑key 💖heart 🌩storm '+
'🟩fsquare ❄snow 🔮orb 🌤cloudsun 🖼image ☀sun 💠diamond 💓pulse 🔷diamond 🎨palette 🐌snail 🥁drum 👥people 🎯target 🕶glasses 🟤dot 🔆brightness 💡bulb 🔴dot 📼cassette 🟦fsquare 💜heart '+
'⏸pause ▶play ◀playleft ✕close 💾save 📂folderopen ⏮skipback 🎲dice 🔼upbox 🤖robot ⬜square ➖minus 🟰equals ☑checkbox 📁folder ⚠warning 🚫ban 🧽eraser 🎵note 🗂folders ✎pencil 📚books '+
'📋clipboard 📌pin 🔁loop 🔢hash 🎒backpack 🌍earth ⏳hourglass 📷camera 🧰toolbox 🐠fish 💀skull 😀smile ☢radiation 🐾paw 🍀clover ❌close 🚧cone 👆tap 🩹bandage 🛤road 🦘hop ⚔swords 🪓axe '+
'🔨hammer ⛏pickaxe 🛡shield 🔫blaster 🪑chair 💺armchair 🛏bed 🌳tree 🌲pine 🪨rock 🍄mushroom 🏰castle 🪣pail 🛢barrel 🪙coin 🧪flask 🗝key 💣bomb 🕯candle ⚽ball 🏍moto 🚲bike 🚌bus 🚁copter '+
'📍mappin 💬chat 🖥monitor 📱phone 🐦bird 🏃runner 🤸acrobat 🌙moon ⏹stop ⏺dot 🌇sunset 🏟stadium ✥move 👍thumb ✋hand 🤚hand 🎩hat 🧷clip 🤝handshake 🔔bell 🗄cabinet 🎆fireworks 📡antenna '+
'🔌plug 🚩flag ⛔noentry 📜scroll 🔠letters 🔺triangle ⚙gear ⭕circle 🧲magnet 📸flash 🕺dancer 📥inbox 🟢dot 🟡dot 🥫cylinder 🍦coneshape 🍩torus 💊capsule 🖱mouse 🌋volcano 🪐planet ⏭skipfwd '+
'🏮lantern ⬛fsquare 🛠wrench 🎛sliders 🍃leaf ⛲fountain 🐙octopus 🦖dino 🐸frog 🪟window 🔻triangledn ℹinfo 🧟zombie 🧹broom ⏏eject 🔀shuffle 🛑octagon 📏ruler ↶undo ↷redo ↺rotl ↻rotr ⚠warning '+
'☁cloud ⛈storm 🌨snow 🌦cloudsun 🔕bell 🔇speaker 🔉speaker 🔈speaker 📢speaker 📣speaker 🎶note 🎧speaker 👤user 🙂smile 😎glasses 👋hand 🙌hand 👏hand 💪fist ✊fist 👀eye 🧠orb 🔧wrench 🔩gear '+
'📊chart 📝pencil 📃page 📑page 🗒clipboard 📆clock 📅clock ⏰clock ⌛hourglass 🆕sparkle 💯check ❗warning ❓help ❔help ❕warning 🏆crown 🥇crown 🎁box 🛒box 💰coin 💲coin 🔐lock 🔏lock '+
'🐶paw 🐱paw 🦊paw 🐻paw 🐼paw 🐰rabbit 🦆bird 🐍spiral 🐉dino 🦋sparkle 🌸clover 🌼clover 🌻sun 🌵tree 🌴tree 🍂leaf 🍁leaf 🌱leaf 🌿leaf 🍎drop 🍕triangledn ☕flask 🍺flask '+
'🟨fsquare 〰waves 🏈ball 🏐ball 🎾ball 🎳ball 🥅cabinet 🛹moto 🚕car 🚓car 🚑car 🚒car 🚚car 🚜car ✈rocket 🛸orb ⛵triangle 🚢box 🚂bus 🚆bus 🗺road 🧭target 🔗link 📎clip 🖇clip 📤upload 📨inbox 📩inbox ✉inbox 📧inbox '+
'🗡swords 🏹target 🔪swords 🧨bomb 🪚swords 🪛wrench 🧯cylinder 🪜road 🚽pail 🛁pail 🚿rain 🪠pail 🧸paw 🪆person 🧙person 🧛person 🧚person 🦸person 🦹person 👽invader 👹masks 👺masks 🤡face 💩rock '+
'🖊pencil 🖍pencil 🆔hash 🔟hash ⏫upload ⏬download ⏯play 🔽download ↩undo ↪redo ⤴upload ⤵download 🔅brightness 🌞sun 🌝moon 🌚moon 🌛moon 🌜moon 🌠sparkle 🌌sparkle 🌄sunrise 🌃moon 🌆sunset '+
'🏙castle 🏗factory 🏢castle 🏡home 🏥home 🏦castle 🏪home 🏫home 🗼castle 🗽person ⛪home 🕌home '+
'🧑person 👨person 👩person 🧒person 👶person 🗣chat 💭chat 🗨chat 🔖tag 🪪card 💳card 🎟card 🎫card 🀄card ♻loop ⚗flask 🧬pulse 🔬search 🩺pulse 💉pipette 🌡pipette 🧴flask 🧵spiral 🧶spiral 🪡pencil 👕person 👑crown').split(/\s+/).forEach(par=>{
  const m=par.match(/^(\p{Extended_Pictographic}|[✓✔✕◀▶↶↷↺↻⬅➡⬆⬇◢✥〰])(.+)$/u);if(m&&!M[m[1]])M[m[1]]=m[2]});
M['⬇']='download';M['⬆']='upload';M['⬅']='arrowl';M['➡']='arrowr';
const TINTE={'👑':'#ffcf33','⭐':'#ffcf33','🟢':'#6fdc8c','🟡':'#ffd54a','🔴':'#ff5d6c','🔵':'#6db3ff','🟩':'#6fdc8c','🟦':'#6db3ff','🟤':'#b98a5e','🔥':'#ff9a4a','❤':'#ff6b8a','💖':'#ff6b8a','💜':'#b9a6f2','🔶':'#ffa94d','🔷':'#6db3ff'};

const NUM=/-?\d*\.?\d+/g;
function camino(s){
  const c=s[0],n=(s.slice(1).match(NUM)||[]).map(Number);
  if(c==='o'){const[x,y,r]=n;return`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`}
  if(c==='r'){const[x,y,w,h,q=0]=n;return q?`M${x+q} ${y}h${w-2*q}a${q} ${q} 0 0 1 ${q} ${q}v${h-2*q}a${q} ${q} 0 0 1 ${-q} ${q}h${2*q-w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2*q-h}a${q} ${q} 0 0 1 ${q} ${-q}z`:`M${x} ${y}h${w}v${h}h${-w}z`}
  return s}
const HECHO={};
function partes(nombre){
  if(HECHO[nombre])return HECHO[nombre];
  let linea='',lleno='';
  for(let s of (D[nombre]||D.diamond).split(';')){const f=s[0]==='*';if(f)s=s.slice(1);const d=camino(s);if(f)lleno+=d;else linea+=d}
  return HECHO[nombre]=[linea,lleno]}
const NS='http://www.w3.org/2000/svg';
function svg(nombre){
  const[l,f]=partes(nombre),s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
  if(l){const p=document.createElementNS(NS,'path');p.setAttribute('d',l);s.append(p)}
  if(f){const p=document.createElementNS(NS,'path');p.setAttribute('d',f);p.setAttribute('class','f');s.append(p)}
  return s}
const plantillas={};
function icono(nombre,emoji){
  const k=nombre+(emoji||'');let e=plantillas[k];
  if(!e){e=document.createElement('gr-i');e.dataset.n=nombre;e.append(svg(nombre));
    if(emoji){const s=document.createElement('s');s.textContent=emoji;e.append(s);const t=TINTE[emoji.replace(/\uFE0F/g,'')];if(t)e.style.color=t}
    plantillas[k]=e}
  return e.cloneNode(true)}

const RE=/(?:\p{Extended_Pictographic}|[✓✔✕◀▶↶↷↺↻⬅➡⬆⬇✥〰])(?:\uFE0F|\uFE0E|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic})*/gu;
const HAY=/[\u2139-\u303F\uD83C-\uDBFF]/;
const clave=e=>e.replace(/[\uFE0F\uFE0E]|\uD83C[\uDFFB-\uDFFF]/g,'').split('\u200D')[0];
const sin=s=>HAY.test(s)?s.replace(RE,m=>M[clave(m)]?'':m).replace(/^\s+|\s+$/g,'').replace(/ {2,}/g,' '):s;

const GRIco=window.GRIco={texto:null,D,M,icono:(n,e)=>icono(n,e),svg,sin,
  nombre:e=>M[clave(e)]||null,
  /* para dibujar un símbolo en un lienzo */
  lienzo(ctx,nombre,x,y,lado,color){const[l,f]=partes(M[clave(nombre)]||nombre);ctx.save();ctx.translate(x-lado/2,y-lado/2);ctx.scale(lado/24,lado/24);
    ctx.lineWidth=2;ctx.lineCap='round';ctx.lineJoin='round';if(color){ctx.strokeStyle=ctx.fillStyle=color}else ctx.strokeStyle=ctx.fillStyle;
    if(l)ctx.stroke(new Path2D(l));if(f)ctx.fill(new Path2D(f));ctx.restore()}};

/* lo que escribe la persona no se toca */
const NO='gr-i,script,style,textarea,noscript,[contenteditable=""],[contenteditable=true],[data-usuario]';
const ATR=['title','placeholder','aria-label','data-nom','data-tip','alt'];
function textoDe(n){
  const p=n.parentNode;if(!p||p.nodeType!==1)return;
  if(p.closest(NO))return;
  let s=n.nodeValue;
  /* lo ya traducido no se vuelve a traducir */
  if(GRIco.texto&&n.__tr!==s){const t=GRIco.texto(s,p);if(t!==s){n.__tr=t;n.nodeValue=s=t}}
  if(!HAY.test(s))return;
  const tag=p.nodeName;
  if(tag==='OPTION'||tag==='TITLE'||p.namespaceURI===NS){const t=sin(s);if(t!==s)n.nodeValue=t;return}
  RE.lastIndex=0;let m,ult=0,frag=null;
  while((m=RE.exec(s))){const nom=M[clave(m[0])];if(!nom)continue;
    frag=frag||document.createDocumentFragment();
    if(m.index>ult)frag.append(s.slice(ult,m.index));
    frag.append(icono(nom,m[0]));ult=m.index+m[0].length}
  if(!frag)return;
  if(ult<s.length)frag.append(s.slice(ult));
  if(GRIco.texto)for(const x of frag.childNodes)if(x.nodeType===3)x.__tr=x.nodeValue;
  p.replaceChild(frag,n)}
function atributo(el,a){
  const v=el.getAttribute(a);if(!v)return;
  let t=v;
  if(GRIco.texto&&!(el.__tr&&el.__tr[a]===v)){t=GRIco.texto(v,el);if(t!==v){(el.__tr||(el.__tr={}))[a]=t=sin(t)}}
  t=sin(t);if(t!==v)el.setAttribute(a,t)}
function atributos(el){for(const a of ATR)atributo(el,a)}
function arbol(n){
  if(n.nodeType===3)return textoDe(n);
  if(n.nodeType!==1||n.nodeName==='GR-I'||n.nodeName==='SCRIPT'||n.nodeName==='STYLE')return;
  atributos(n);
  if(!n.firstChild)return;
  const w=document.createTreeWalker(n,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT),L=[];let x;
  while((x=w.nextNode()))L.push(x);
  for(const y of L){if(y.nodeType===3){if(y.parentNode)textoDe(y)}else if(y.nodeName!=='GR-I')atributos(y)}}
const mirar=new MutationObserver(ms=>{
  for(const m of ms){
    if(m.type==='childList'){for(const n of m.addedNodes)if(n.isConnected)arbol(n)}
    else if(m.type==='characterData'){if(m.target.isConnected)textoDe(m.target)}
    else atributo(m.target,m.attributeName)}});
mirar.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATR});
GRIco.repasar=()=>{arbol(document.documentElement);document.title=sin(GRIco.texto?GRIco.texto(document.title,document.documentElement):document.title)};
addEventListener('DOMContentLoaded',()=>GRIco.repasar());

/* las ventanas del navegador no aceptan dibujos: van sin emojis */
for(const k of ['alert','confirm','prompt']){const o=window[k].bind(window);window[k]=(msg,...r)=>{if(typeof msg==='string'){if(GRIco.texto)msg=GRIco.texto(msg,document.body);msg=sin(msg)}return o(msg,...r)}}

const css=document.createElement('style');
css.textContent='gr-i{display:inline-block;width:1.18em;height:1.18em;vertical-align:-.23em;flex:none;line-height:1;font-style:normal;pointer-events:none}'+
'gr-i>svg{display:block;width:100%!important;height:100%!important;fill:none!important;stroke:currentColor!important;stroke-width:1.9!important;stroke-linecap:round;stroke-linejoin:round;overflow:visible;margin:0!important}'+
'gr-i>svg>.f{fill:currentColor!important;stroke-width:1!important}gr-i>s{display:none!important}';
(document.head||document.documentElement).append(css);

/* el portugués solo se carga si es el idioma elegido */
/* la primera vez todavía no hay nada elegido: manda el idioma del navegador */
try{const L=localStorage.getItem('tp-lang')||(/^pt/i.test(navigator.language||'')?'pt':/^en/i.test(navigator.language||'')?'en':'');if(L==='en')document.documentElement.lang='en';
  if(L==='pt'||L==='en'){const yo=document.currentScript.src.replace(/iconos\.js.*$/,'idioma-'+L+'.js');
  document.write('<script src="'+yo+'"><\/script>')}}catch(e){}
})();
