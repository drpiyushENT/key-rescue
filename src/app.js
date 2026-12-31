'use strict';
const VERSION='3.0';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
function el(tag,props,...kids){const e=document.createElement(tag);
 for(const k in props||{}){const v=props[k];if(v==null||v===false)continue;
  if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.slice(0,2)==='on')e[k]=v;else e.setAttribute(k,v===true?'':v)}
 kids.flat().forEach(c=>c!=null&&c!==false&&e.append(c));return e}

/* ---------- keyboard data: code, label, scancode, width, normal char, shifted char ---------- */
const K={};
function k(code,label,sc,w=1,n,s){K[code]={code,label,sc,w,n,s};return code}
const ltr=(str,scs)=>[...str].map((c,i)=>k('Key'+c,c,scs+i,1,c.toLowerCase(),c));
const num=[['Backquote','`',0x29,'`','~'],...[..."1234567890"].map((d,i)=>['Digit'+d,d,2+i,d,"!@#$%^&*()"[i]]),['Minus','-',0x0C,'-','_'],['Equal','=',0x0D,'=','+']].map(a=>k(a[0],a[1],a[2],1,a[3],a[4]));
const main=[
 [k('Escape','Esc',1),...Array.from({length:12},(_,i)=>k('F'+(i+1),'F'+(i+1),i<10?0x3B+i:0x57+i-10))],
 [...num,k('Backspace','⌫',0x0E,2)],
 [k('Tab','Tab',0x0F,1.5),...ltr('QWERTYUIOP',0x10),k('BracketLeft','[',0x1A,1,'[','{'),k('BracketRight',']',0x1B,1,']','}'),k('Backslash','\\',0x2B,1.5,'\\','|')],
 [k('CapsLock','Caps',0x3A,1.75),...ltr('ASDFGHJKL',0x1E),k('Semicolon',';',0x27,1,';',':'),k('Quote',"'",0x28,1,"'",'"'),k('Enter','Enter',0x1C,2.25)],
 [k('ShiftLeft','Shift',0x2A,2.25),...ltr('ZXCVBNM',0x2C),k('Comma',',',0x33,1,',','<'),k('Period','.',0x34,1,'.','>'),k('Slash','/',0x35,1,'/','?'),k('ShiftRight','Shift',0x36,2.75)],
 [k('ControlLeft','Ctrl',0x1D,1.25),k('MetaLeft','Win',0xE05B,1.25),k('AltLeft','Alt',0x38,1.25),k('Space','Space',0x39,6.25,' ',' '),k('AltRight','Alt',0xE038,1.25),k('MetaRight','Win',0xE05C,1.25),k('ContextMenu','Menu',0xE05D,1.25),k('ControlRight','Ctrl',0xE01D,1.25)]];
const nav=[[k('PrintScreen','PrtSc',0xE037),k('ScrollLock','ScrLk',0x46),k('Pause','Pause',0x45)],
 [k('Insert','Ins',0xE052),k('Home','Home',0xE047),k('PageUp','PgUp',0xE049)],
 [k('Delete','Del',0xE053),k('End','End',0xE04F),k('PageDown','PgDn',0xE051)],[],
 [null,k('ArrowUp','↑',0xE048),null],[k('ArrowLeft','←',0xE04B),k('ArrowDown','↓',0xE050),k('ArrowRight','→',0xE04D)]];
const np=(c,l,sc,w,ch)=>k(c,l,sc,w,ch,ch);
const pad=[[],[k('NumLock','Num',0xE045),np('NumpadDivide','/',0xE035,1,'/'),np('NumpadMultiply','*',0x37,1,'*'),np('NumpadSubtract','-',0x4A,1,'-')],
 [np('Numpad7','7',0x47,1,'7'),np('Numpad8','8',0x48,1,'8'),np('Numpad9','9',0x49,1,'9'),np('NumpadAdd','+',0x4E,1,'+')],
 [np('Numpad4','4',0x4B,1,'4'),np('Numpad5','5',0x4C,1,'5'),np('Numpad6','6',0x4D,1,'6')],
 [np('Numpad1','1',0x4F,1,'1'),np('Numpad2','2',0x50,1,'2'),np('Numpad3','3',0x51,1,'3'),k('NumpadEnter','Ent',0xE01C)],
 [np('Numpad0','0',0x52,2,'0'),np('NumpadDecimal','.',0x53,1,'.')]];
const OPTIONAL=/^(PrintScreen|ScrollLock|Pause|Insert|ContextMenu|MetaRight|Num)/;
const CORE=Object.keys(K).filter(c=>!OPTIONAL.test(c));

/* ---------- state ---------- */
const DEF={st:{},map:{},showNum:false,layer:'CapsLock',on:{},f:{},rb:{},rows:[{a:'',t:''}],capsAlone:'toggle',tricks:{}};
let S=JSON.parse(JSON.stringify(DEF));
try{const o=JSON.parse(localStorage.getItem('kintsugi3')||localStorage.getItem('keyrescue1'));if(o)Object.assign(S,o)}catch(e){}
const save=()=>{try{localStorage.setItem('kintsugi3',JSON.stringify(S))}catch(e){}};
const LONG={Backspace:'Backspace',CapsLock:'Caps Lock',Escape:'Esc',ArrowUp:'Up arrow',ArrowDown:'Down arrow',ArrowLeft:'Left arrow',ArrowRight:'Right arrow',PrintScreen:'Print Screen'};
const name=c=>{if(LONG[c])return LONG[c];const x=K[c];if(!x)return c;const side=/Left$/.test(c)&&!/Arrow|Bracket/.test(c)?'Left ':/Right$/.test(c)&&!/Arrow|Bracket/.test(c)?'Right ':/^Numpad/.test(c)?'Numpad ':'';return side+x.label};
const isDead=c=>S.st[c]==='bad';
const dead=()=>Object.keys(K).filter(c=>isDead(c)&&(S.showNum||!/^Num/.test(c)));
let tab='home',recording=null,rebinding=null,sh=false,capsOn=false;

/* ---------- repair planning (carried over from Key Rescue 2.0) ---------- */
const LAYERS=['CapsLock','AltRight','ControlRight'];
const isMod=c=>/^(Shift|Control|Alt|Meta)/.test(c);
const srcText=m=>!m?'not set':(m.layer?name(m.layer)+' + ':'')+name(m.key);
const used=(m,except)=>Object.entries(S.map).some(([d,v])=>d!==except&&isDead(d)&&v.key===m.key&&v.layer===m.layer);
function problem(d,m){
 if(isDead(m.key)||(m.layer&&isDead(m.layer)))return 'uses a dead key';
 if(m.layer&&m.layer===m.key)return 'layer and key are the same';
 if(m.layer&&isMod(d))return 'Shift, Ctrl, Alt and Win need a single spare key';
 if(used(m,d))return 'already used for another key';
 if(!K[m.key]||m.key==='Pause')return 'that key cannot be used';
 return ''}
const TWIN={ShiftLeft:'ShiftRight',ShiftRight:'ShiftLeft',ControlLeft:'ControlRight',ControlRight:'ControlLeft',AltLeft:'AltRight',AltRight:'AltLeft',MetaLeft:'MetaRight',MetaRight:'MetaLeft'};
const twinOK=d=>TWIN[d]&&!isDead(TWIN[d]);
const POS={};main.forEach((r,y)=>{let x=0;r.forEach(c=>{POS[c]=[x+K[c].w/2,y];x+=K[c].w})});
const PICK=Object.keys(POS).filter(c=>/^(Key|Digit)|^(Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Minus|Equal|Backquote)$/.test(c));
const dist=(a,b)=>{const p=POS[a],q=POS[b]||[14,1];return Math.hypot(p[0]-q[0],(p[1]-q[1])*1.5)};
function suggest(){
 if(isDead(S.layer))S.layer=LAYERS.find(c=>!isDead(c))||S.layer;
 const list=dead();
 Object.keys(S.map).forEach(d=>{if(!isDead(d))delete S.map[d]});
 list.forEach(d=>{const m=S.map[d];if(m&&(problem(d,m)||(m.layer&&m.layer!==S.layer)))delete S.map[d]});
 list.forEach(d=>{if(S.map[d]||d==='Pause'||twinOK(d))return;
  const tries=isMod(d)?['ControlRight','ContextMenu','AltRight','ScrollLock','Insert'].filter(c=>c!==S.layer).map(c=>({key:c,layer:null}))
   :[...PICK].sort((a,b)=>dist(a,d)-dist(b,d)||POS[a][0]-POS[b][0]).map(c=>({key:c,layer:S.layer}));
  const m=tries.find(m=>m.key!==d&&!problem(d,m));if(m)S.map[d]=m});
 save()}
const hx=v=>v.toString(16).toUpperCase().padStart(2,'0');
const ahkSC=c=>{if(c==='NumLock')return 'SC145';const v=K[c].sc;return 'SC'+(v>0xFF?'1':'0')+hx(v&0xFF)};
const good=()=>dead().filter(d=>S.map[d]&&!problem(d,S.map[d])&&d!=='Pause').map(d=>[d,S.map[d]]);
function reg(){const s=good().filter(([d,m])=>!m.layer);if(!s.length)return '';
 const le=(v,len)=>Array.from({length:len},(_,i)=>hx((v>>>(8*i))&255));
 const sc=c=>c==='NumLock'?0x45:K[c].sc;
 const b=[...le(0,4),...le(0,4),...le(s.length+1,4),...s.flatMap(([d,m])=>[...le(sc(d),2),...le(sc(m.key),2)]),...le(0,4)];
 return 'Windows Registry Editor Version 5.00\r\n\r\n[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\Keyboard Layout]\r\n"Scancode Map"=hex:'+b.join(',').toLowerCase()+'\r\n'}
const UNDO='Windows Registry Editor Version 5.00\r\n\r\n[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\Keyboard Layout]\r\n"Scancode Map"=-\r\n';

/* ---------- power-up catalogue ---------- */
const CATS=[
 ['type','Type less','Type a short code, then a space. The code turns into the full text.'],
 ['text','Fix text in one press','Select some text first, then press the shortcut.'],
 ['clip','Clipboard','Copy and paste with more control.'],
 ['find','Search','Look things up without opening a browser first.'],
 ['win','Windows and screen','Control the window you are in.'],
 ['open','Open things fast','One shortcut for the things you open every day.'],
 ['caps','Caps Lock becomes a power key','Hold Caps Lock and press another key. Your hands stay on the letters.'],
 ['mouse','Mouse','Small upgrades for the scroll wheel.'],
 ['well','Focus and breaks','Timers that look after you.']];
const keyP=(id,cat,title,desc,keys,o)=>Object.assign({id,cat,title,desc,type:'keys',keys,tpl:id},o);
const hsP=(id,cat,title,desc,items,o)=>Object.assign({id,cat,title,desc,type:'hs',items},o);
const capsP=(id,title,desc,items,o)=>Object.assign({id,cat:'caps',title,desc,type:'caps',items},o);
const exp=(id,code,title,label,ph,area)=>hsP(id,'type',title,'Type the code and a space. Your text appears.',[{a:code,field:'text',what:title}],{fields:[{id:'text',label,ph,area,req:true}]});
const date=(id,code,title,x,eg)=>hsP(id,'type',title,'Example: '+eg,[{a:code,x,what:title}]);
const slot=n=>keyP('slot'+n,'open','Open my favourite '+n,'A website, a folder or a program. Put its address or path in the box.',['ca:Digit'+n],{tpl:'slot',fields:[{id:'target',label:'What to open',ph:n===1?'https://mail.google.com':n===2?'C:\\Users\\You\\Documents':'notepad.exe',req:true}]});
const SYMS='right →|left ←|up ↑|down ↓|deg °|tm ™|copy ©|reg ®|eur €|gbp £|inr ₹|yen ¥|pm ±|ne ≠|le ≤|ge ≥|approx ≈|inf ∞|micro µ|tick ✓|cross ✗|dot •|dash —|half ½|sq ²|cube ³|sec §|star ★|heart ♥|times ×|div ÷|shrug ¯\\_(ツ)_/¯'.split('|').map(s=>{const i=s.indexOf(' ');return{a:s.slice(0,i),t:s.slice(i+1),what:s.slice(i+1)}});
const pairs=s=>s.split(' ').map(p=>{const [a,t]=p.split('>');return{a,t:t.replace(/_/g,' '),what:t.replace(/_/g,' ')}});
const TYPOS=pairs('teh>the adn>and taht>that thier>their recieve>receive seperate>separate definately>definitely definitly>definitely occured>occurred untill>until wich>which becuase>because beleive>believe acheive>achieve accomodate>accommodate adress>address alot>a_lot arguement>argument begining>beginning calender>calendar collegue>colleague comming>coming commitee>committee completly>completely concious>conscious enviroment>environment existance>existence familar>familiar foriegn>foreign goverment>government happend>happened immediatly>immediately independant>independent knowlege>knowledge neccessary>necessary occassion>occasion peice>piece posession>possession prefered>preferred realy>really recomend>recommend refered>referred succesful>successful suprise>surprise tommorow>tomorrow tounge>tongue truely>truly wierd>weird writting>writing yuo>you freind>friend wiht>with thnak>thank tahnk>thank');
const CONTR=pairs("dont>don't doesnt>doesn't didnt>didn't isnt>isn't arent>aren't wasnt>wasn't werent>weren't hasnt>hasn't havent>haven't hadnt>hadn't cant>can't couldnt>couldn't wouldnt>wouldn't shouldnt>shouldn't wont>won't ive>I've youre>you're youve>you've youll>you'll theyre>they're theyve>they've theyll>they'll weve>we've thats>that's whats>what's heres>here's theres>there's");
const lay=(key,send,what)=>({key,send,what});
const PU=[
 keyP('help','ctl','Show my shortcuts','',['ca:KeyH'],{always:true}),
 keyP('pause','ctl','Pause or resume everything','',['ca:F12'],{always:true}),
 exp('x_email','em','My email address','Your email address','you@example.com'),
 exp('x_phone','ph','My phone number','Your phone number','+91 98765 43210'),
 exp('x_addr','ad','My address','Your address','House, street, city, PIN',true),
 exp('x_sig','sig','My sign-off','Your sign-off','Kind regards,\nYour Name',true),
 exp('x_ty','ty','A phrase I type a lot','Your phrase','Thank you for your message.'),
 {id:'x_custom',cat:'type',title:'My own short codes',desc:'Make as many as you like. Letters and numbers only for the code.',type:'rows'},
 date('d_dd','dd',"Today's date",'FormatTime(, "dd MMM yyyy")','31 Dec 2026'),
 date('d_ds','ds',"Today's date for file names",'FormatTime(, "yyyy-MM-dd")','2026-12-31'),
 date('d_tt','tt','The time now','FormatTime(, "HH:mm")','14:05'),
 date('d_dt','dt','Date and time together','FormatTime(, "dd MMM yyyy, HH:mm")','31 Dec 2026, 14:05'),
 date('d_tom','tom',"Tomorrow's date",'FormatTime(DateAdd(A_Now, 1, "Days"), "dd MMM yyyy")','01 Jan 2027'),
 date('d_day','day','The day of the week','FormatTime(, "dddd")','Thursday'),
 date('d_hi','hi','A greeting that fits the hour','(A_Hour < 12 ? "Good morning" : A_Hour < 17 ? "Good afternoon" : "Good evening")','Good afternoon'),
 hsP('p_symbols','type','Symbols pack','Arrows, currency, maths and marks that are not on the keyboard.',SYMS,{raw:true,pack:true}),
 hsP('p_typos','type','Fix common typos as I type',TYPOS.length+' everyday misspellings corrected the moment you make them.',TYPOS,{plain:true,pack:true}),
 hsP('p_contr','type','Add the apostrophe for me',"Type dont, get don't. Ideal when the apostrophe key is dead.",CONTR,{plain:true,pack:true}),
 keyP('upper','text','MAKE IT UPPERCASE','',['ca:KeyU']),
 keyP('lower','text','make it lowercase','',['ca:KeyL']),
 keyP('title','text','Make It Title Case','',['ca:KeyK']),
 keyP('sentence','text','Make it sentence case','Capital letter at the start of each sentence, the rest lowercase.',['ca:KeyS']),
 keyP('join','text','Join broken lines','Turns text copied from a PDF back into one clean paragraph.',['ca:KeyJ']),
 keyP('tidy','text','Remove extra spaces','',['ca:KeyR']),
 keyP('sort','text','Sort lines A to Z','',['cas:KeyS']),
 keyP('unique','text','Remove duplicate lines','Keeps the first of each line, in the same order.',['cas:KeyD']),
 keyP('number','text','Number the lines','Adds 1. 2. 3. to the start of each line.',['cas:KeyN']),
 keyP('bullets','text','Bullet the lines','Adds a bullet to the start of each line.',['cas:KeyB']),
 keyP('wrapq','text','Wrap in "quotes"','',['ca:Digit8']),
 keyP('wrapp','text','Wrap in (brackets)','',['ca:Digit9']),
 keyP('count','text','Count words and characters','Shows the count next to your pointer.',['ca:KeyW']),
 keyP('plain','clip','Paste as plain text','Pastes the words only, without the font, colour or size they came with.',['ca:KeyV']),
 keyP('clip2','clip','A second clipboard','Keep one thing in the normal clipboard and another here.',['ca:KeyC','ca:KeyB'],{helpRows:l=>[[l[0],'Copy to clipboard 2'],[l[1],'Paste clipboard 2']]}),
 keyP('append','clip','Add to what I copied','Collect several pieces of text, then paste them all at once.',['ca:KeyA']),
 keyP('searchsel','find','Search the web for the selected text','Opens a Google search in your browser. The selected text is sent to Google.',['ca:KeyG']),
 keyP('searchbox','find','Search box from anywhere','A small box appears. Type, press Enter, the results open.',['ca:Space']),
 keyP('ontop','win','Pin this window on top','Press again to unpin. Good for a calculator, a video or notes.',['ca:KeyT']),
 keyP('opacity','win','Make this window see-through','Press again to make it solid.',['ca:KeyO']),
 keyP('center','win','Centre this window','',['ca:Enter']),
 keyP('minim','win','Minimise this window','',['ca:KeyM']),
 keyP('maxim','win','Make this window full size, or back','',['ca:KeyZ']),
 keyP('close','win','Close this window','Handy when Alt or F4 is dead.',['ca:KeyX']),
 keyP('screenoff','win','Turn the screen off now','Move the mouse to wake it.',['ca:Backspace']),
 keyP('snip','win','Screenshot part of the screen','Opens the Windows snipping tool. Handy when Print Screen is dead or missing.',['ca:KeyP']),
 slot(1),slot(2),slot(3),slot(4),slot(5),
 keyP('downloads','open','Open my Downloads folder','',['ca:KeyD']),
 keyP('notepad','open','Open Notepad','',['ca:KeyN']),
 keyP('calc','open','Open the calculator','',['ca:Equal']),
 keyP('settings','open','Open Windows Settings','',['ca:Comma']),
 keyP('quicknote','open','Save a quick note','Type one line and it is saved, with the date, to "Kintsugi notes.txt" in Documents.',['ca:KeyI','cas:KeyI'],{helpRows:l=>[[l[0],'Save a quick note'],[l[1],'Open my notes']]}),
 capsP('c_arrows','Arrow keys under my right hand','Caps Lock + I, J, K, L move up, left, down, right. Add Shift to select.',[lay('KeyI','{Up}','Up'),lay('KeyJ','{Left}','Left'),lay('KeyK','{Down}','Down'),lay('KeyL','{Right}','Right')]),
 capsP('c_jump','Jump to the start or end','Caps Lock + U and O for line start and end. Y and H for page up and page down.',[lay('KeyU','{Home}','Start of line'),lay('KeyO','{End}','End of line'),lay('KeyY','{PgUp}','Page up'),lay('KeyH','{PgDn}','Page down')]),
 capsP('c_del','Delete forwards','Caps Lock + Backspace deletes the letter after the cursor.',[lay('Backspace','{Del}','Delete')]),
 capsP('c_media','Volume and music keys','Caps Lock + arrows for volume and next or previous track. Space plays or pauses. M mutes. The scroll wheel changes volume.',[lay('ArrowUp','{Volume_Up}','Volume up'),lay('ArrowDown','{Volume_Down}','Volume down'),lay('ArrowRight','{Media_Next}','Next track'),lay('ArrowLeft','{Media_Prev}','Previous track'),lay('Space','{Media_Play_Pause}','Play or pause'),lay('KeyM','{Volume_Mute}','Mute'),{raw:'WheelUp',send:'{Volume_Up}',what:'Volume up',label:'Wheel up'},{raw:'WheelDown',send:'{Volume_Down}',what:'Volume down',label:'Wheel down'}],{noBlind:true}),
 capsP('c_fkeys','F1 to F12 on the number row','Caps Lock + 1 is F1, and so on to = for F12. For dead or missing F keys.',['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'].map((c,i)=>lay(c,'{F'+(i+1)+'}','F'+(i+1)))),
 {id:'c_alone',cat:'caps',title:'When I press Caps Lock on its own',desc:'Stop typing IN CAPITALS by accident.',type:'radio',opts:[['toggle','Turn capitals on and off, as usual'],['esc','Act as the Esc key'],['off','Do nothing']]},
 {id:'taskvol',cat:'mouse',title:'Scroll over the taskbar to change volume',desc:'Point at the bar along the bottom of the screen and roll the wheel.',type:'auto',tpl:'taskvol',help:[['Wheel over taskbar','Volume']]},
 {id:'hwheel',cat:'mouse',title:'Shift + wheel scrolls sideways',desc:'For wide spreadsheets and timelines.',type:'auto',tpl:'hwheel',help:[['Shift + wheel','Scroll sideways']]},
 {id:'break',cat:'well',title:'Remind me to take a break',desc:'A small notice near the clock. Nothing is blocked.',type:'auto',tpl:'break',fields:[{id:'mins',label:'Every how many minutes',def:'30',num:true,req:true}],help:[['Automatic','Break reminder']]},
 keyP('focus','well','Focus timer','Asks how many minutes, then tells you when the time is up.',['ca:KeyF'])];
const PUID=Object.fromEntries(PU.map(p=>[p.id,p]));
const PRESET={essentials:['plain','ontop','searchsel','clip2','count','d_dd','p_symbols','snip','c_arrows','taskvol'],
 writer:['upper','lower','title','sentence','join','tidy','sort','unique','number','bullets','wrapq','wrapp','count','plain','append','p_typos','p_contr','p_symbols','d_dd','d_tt'],
 all:PU.filter(p=>!p.always&&p.type!=='radio').map(p=>p.id)};
const TRICKS=[
 ['Win + V','Clipboard history: paste any of the last 25 things you copied. Turn it on the first time you press it.'],
 ['Win + .','Emoji and symbol picker.'],
 ['Win + H','Voice typing: speak and Windows types. Useful when many keys are dead.'],
 ['Win + Ctrl + O','The Windows on-screen keyboard. It also works on the sign-in screen (Accessibility icon).'],
 ['Win + Shift + S','Screenshot any part of the screen.'],
 ['Win + Left or Right','Snap a window to half the screen.'],
 ['Win + D','Show the desktop. Press again to bring everything back.'],
 ['Win + E','Open File Explorer.'],
 ['Win + L','Lock the computer.'],
 ['Win + 1, 2, 3…','Open the first, second, third app pinned on the taskbar.'],
 ['Win + Tab','See every open window and desktop.'],
 ['Win + Ctrl + Left or Right','Move between virtual desktops.'],
 ['Win + Shift + Left or Right','Send a window to the other monitor.'],
 ['Alt + Tab','Switch to the last window you used.'],
 ['Ctrl + Shift + T','Reopen the browser tab you just closed.'],
 ['Ctrl + L','Jump to the browser address bar.'],
 ['Ctrl + Backspace','Delete a whole word.'],
 ['Ctrl + Shift + Esc','Open Task Manager to close a frozen app.'],
 ['F2','Rename the selected file.'],
 ['Shift five times','Sticky Keys: press Shift, Ctrl or Alt one at a time instead of holding them.'],
 ['Ctrl + Esc','Open the Start menu when the Win key is dead.'],
 ['PowerToys (free, from Microsoft)','Keyboard Manager remaps keys with no script. FancyZones, PowerRename and Text Extractor are worth a look too.']];

/* ---------- shortcut helpers ---------- */
const MODSYM={ctrl:'^',alt:'!',shift:'+',win:'#'},MODNAME={ctrl:'Ctrl',alt:'Alt',shift:'Shift',win:'Win'},MODORDER=['ctrl','alt','shift','win'];
const MODKEYS={ctrl:['ControlLeft','ControlRight'],alt:['AltLeft','AltRight'],shift:['ShiftLeft','ShiftRight'],win:['MetaLeft','MetaRight']};
const AHKNAME={Space:'Space',Enter:'Enter',Backspace:'BackSpace',Tab:'Tab',Escape:'Esc',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn',Insert:'Ins',Delete:'Del',ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right'};
const ahkKey=c=>/^Key[A-Z]$/.test(c)?c[3].toLowerCase():/^Digit\d$/.test(c)?c[5]:/^F\d+$/.test(c)?c:AHKNAME[c]||ahkSC(c);
const parseCombo=s=>{const [m,key]=s.split(':');return{mods:[...m].map(ch=>({c:'ctrl',a:'alt',s:'shift',w:'win'})[ch]),key}};
const comboOf=(p,i)=>S.rb[p.id+':'+i]||parseCombo(p.keys[i]);
const comboLabel=c=>[...c.mods.map(m=>MODNAME[m]),name(c.key)].join(' + ');
const comboHK=c=>MODORDER.filter(m=>c.mods.includes(m)).map(m=>MODSYM[m]).join('')+ahkKey(c.key);
const isFixed=c=>good().some(g=>g[0]===c);
const modOK=m=>MODKEYS[m].some(c=>!isDead(c)||isFixed(c));
const CH={};Object.values(K).forEach(x=>{if(/^Numpad/.test(x.code))return;if(x.n!==undefined&&!(x.n in CH))CH[x.n]={c:x.code,sh:false};if(x.s!==undefined&&!(x.s in CH))CH[x.s]={c:x.code,sh:true}});
const charOK=ch=>{const m=CH[ch];return !m||(!isDead(m.c)&&(!m.sh||modOK('shift')))};
const fval=(p,id)=>{const f=(p.fields||[]).find(f=>f.id===id),v=(S.f[p.id]||{})[id];return (v===undefined?(f&&f.def)||'':v)};
const hsPrefix=()=>!isDead('Semicolon')?';':!isDead('Comma')?',':null;
const cleanCode=a=>String(a||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const isOn=p=>p.always||(p.type==='radio'?S.capsAlone!=='toggle':!!S.on[p.id]);

/* Work out, for every power-up, whether it can run on this keyboard and which shortcuts it gets. */
function plan(){
 const usedHK=new Map(),usedHS=new Set(),R={},fixes=good();
 fixes.forEach(([d,m])=>usedHK.set(m.layer?ahkSC(m.layer)+' & '+ahkSC(m.key):ahkSC(m.key),'your repair'));
 const pre=hsPrefix();
 PU.forEach(p=>{if(p.type==='keys'&&isOn(p))p.keys.forEach((_,i)=>{if(!S.rb[p.id+':'+i])usedHK.set(comboHK(parseCombo(p.keys[i])),p.title)})});
 for(const p of [...PU.filter(p=>p.type!=='rows'),...PU.filter(p=>p.type==='rows')]){
  const on=isOn(p),r=R[p.id]={on,ok:true,why:'',note:'',hks:[],labels:[],items:[],help:[]};
  const fail=w=>{r.ok=false;r.why=w};
  const missing=(p.fields||[]).find(f=>f.req&&!String(fval(p,f.id)).trim());
  if(p.type==='keys'){
   p.keys.forEach((_,i)=>{const c=comboOf(p,i),hk=comboHK(c),label=comboLabel(c);r.hks.push(hk);r.labels.push(label);
    const badMod=c.mods.find(m=>!modOK(m));
    if(isDead(c.key))fail('Needs the '+name(c.key)+' key, which is dead. Click the shortcut to choose another.');
    else if(badMod)fail('Needs '+MODNAME[badMod]+', which is dead on both sides.');
    else if(on&&usedHK.has(hk)&&usedHK.get(hk)!==p.title)fail(label+' is already used by '+usedHK.get(hk)+'. Click the shortcut to choose another.')});
   if(r.ok&&missing)fail('Fill in the box to switch this on.');
   if(r.ok&&on)r.hks.forEach(h=>usedHK.set(h,p.title));
   r.help=p.helpRows?p.helpRows(r.labels):[[r.labels[0],p.title]];
  }else if(p.type==='caps'){
   if(isDead('CapsLock'))fail('Caps Lock is dead on your keyboard.');
   else{let skipped=0;
    p.items.forEach(it=>{const hk='SC03A & '+(it.raw||ahkSC(it.key)),label='Caps Lock + '+(it.label||name(it.key));
     if(it.key&&isDead(it.key)){skipped++;return}
     if(usedHK.has(hk)){skipped++;return}
     r.items.push({hk,label,it});r.help.push([label,it.what])});
    if(!r.items.length)fail('Every key this needs is dead or used by your repair.');
    else{if(skipped)r.note=skipped+' of '+p.items.length+' left out (dead, or used by your repair).';if(on)r.items.forEach(x=>usedHK.set(x.hk,p.title))}}
  }else if(p.type==='hs'){
   const px=p.plain?'':pre;
   if(px===null)fail('Needs the ; or , key, and both are dead.');
   else{let skipped=0;
    p.items.forEach(it=>{const ab=px+it.a;
     if(![...ab].every(charOK)||usedHS.has(ab)){skipped++;return}
     r.items.push({ab,it})});
    if(!r.items.length)fail('The keys this needs are dead.');
    else if(missing)fail('Fill in the box to switch this on.');
    else{if(skipped)r.note=skipped+' of '+p.items.length+' left out (they need a dead key).';if(on)r.items.forEach(x=>usedHS.add(x.ab))}
    r.labels=p.pack?[]:r.items.map(x=>x.ab);
    r.help=p.pack?[[r.items.slice(0,3).map(x=>x.ab).join('  ')+' …',p.title+' ('+r.items.length+')']]:r.items.map(x=>[x.ab,x.it.what]);}
  }else if(p.type==='rows'){
   const px=pre;
   if(px===null)fail('Needs the ; or , key, and both are dead.');
   else{S.rows.forEach(row=>{const a=cleanCode(row.a),t=String(row.t||'');if(!a||!t.trim())return;const ab=px+a;
     if(![...ab].every(charOK)||usedHS.has(ab))return;r.items.push({ab,it:{a,text:t,what:t.split('\n')[0].slice(0,40)}});if(on)usedHS.add(ab)});
    if(!r.items.length)fail('Add at least one code and its text.');
    r.labels=r.items.map(x=>x.ab);r.help=r.items.map(x=>[x.ab,x.it.what]);}
  }else if(p.type==='radio'){
   if(isDead('CapsLock'))fail('Caps Lock is dead on your keyboard.');
   r.help=[['Caps Lock alone',S.capsAlone==='esc'?'Esc':'Nothing'],['Caps Lock + Tab','Capitals on or off']];
  }else{if(missing)fail('Fill in the box to switch this on.');r.help=p.help||[]}
  r.active=on&&r.ok;
 }
 R._fixes=fixes;R._pre=pre;R._usedHK=usedHK;return R}

/* ---------- script generator ---------- */
let TPL=null;
function templates(){if(TPL)return TPL;TPL={};let cur=null;
 $('#ahk').textContent.split(/\r?\n/).forEach(line=>{const m=/^;;; (\S+)/.exec(line);
  if(m){cur=TPL[m[1]]={use:[],lines:[]};return}
  if(!cur)return;const u=/^;;use\s*(.*)$/.exec(line);if(u){cur.use=u[1].split(/\s+/).filter(Boolean);return}
  cur.lines.push(line)});
 Object.values(TPL).forEach(t=>{while(t.lines.length&&!t.lines[t.lines.length-1].trim())t.lines.pop()});
 return TPL}
const ahkStr=s=>String(s).replace(/`/g,'``').replace(/"/g,'`"').replace(/;/g,'`;').replace(/\r?\n/g,'`n').replace(/\t/g,'`t');
const padR=(s,n)=>s+' '.repeat(Math.max(2,n-[...s].length));
function cheat(P){P=P||plan();const out=[];
 if(P._fixes.length)out.push({h:'Repaired keys',rows:P._fixes.map(([d,m])=>[srcText(m),'types '+name(d)])});
 const tw=dead().filter(d=>twinOK(d)&&!S.map[d]);
 if(tw.length)out.push({h:'Use the other side',rows:tw.map(d=>[name(TWIN[d]),'in place of '+name(d)])});
 const ctl=PU.filter(p=>p.always&&P[p.id].ok).flatMap(p=>P[p.id].help);
 if(ctl.length)out.push({h:'Control',rows:ctl});
 CATS.forEach(([id,title])=>{const rows=PU.filter(p=>p.cat===id&&P[p.id].active).flatMap(p=>P[p.id].help);if(rows.length)out.push({h:title,rows})});
 return out}
function activeCount(P){P=P||plan();return PU.filter(p=>!p.always&&P[p.id].active).length}
function script(){
 const T=templates(),P=plan(),L=[],need=new Set(),body=[];
 const fill=(p,lines)=>lines.map(l=>l.replace(/@HK(\d)@/g,(_,n)=>P[p.id].hks[n-1]).replace(/@F:(\w+)@/g,(_,f)=>ahkStr(String(fval(p,f)).trim())).replace(/@N:(\w+)@/g,(_,f)=>String(Math.max(1,Math.round(Number(fval(p,f))||30)))));
 const sendText=(ab,expr)=>[':?:'+ab+'::','{','    SendText '+expr+' A_EndChar','    Hotstring "Reset"','}'];
 let capsCombos=P._fixes.some(([d,m])=>m.layer==='CapsLock');
 for(const p of PU){const r=P[p.id];if(!(p.always?r.ok:r.active))continue;
  if(p.type==='radio')continue;
  body.push('','; --- '+p.title.replace(/[\r\n]/g,' '));
  if(p.type==='keys'||p.type==='auto'){const t=T[p.tpl];t.use.forEach(u=>need.add(u));body.push(...fill(p,t.lines))}
  else if(p.type==='caps'){capsCombos=true;r.items.forEach(x=>body.push(x.hk+'::Send "'+(p.noBlind?'':'{Blind}')+x.it.send+'"'))}
  else r.items.forEach(x=>{const it=x.it;
   if(it.field)body.push(...sendText(x.ab,'"'+ahkStr(String(fval(p,it.field)).trim())+'"'));
   else if(it.text!==undefined)body.push(...sendText(x.ab,'"'+ahkStr(it.text.trim())+'"'));
   else if(it.x)body.push(...sendText(x.ab,it.x));
   else body.push((p.raw?':?T:':'::')+x.ab+'::'+it.t.replace(/`/g,'``'))});
 }
 const alone=PUID.c_alone,ra=P.c_alone;
 if(!isDead('CapsLock')&&(capsCombos||ra.active)){const tog='SetCapsLockState !GetKeyState("CapsLock", "T")',mode=ra.active?S.capsAlone:'toggle';
  body.push('','; --- Caps Lock on its own');
  body.push(mode==='esc'?'SC03A::Send "{Esc}"':mode==='off'?'SC03A::return':'SC03A::'+tog);
  if(mode!=='toggle'&&!isDead('Tab')&&!P._usedHK.has('SC03A & SC00F'))body.push('SC03A & SC00F::'+tog+'  ; Caps Lock + Tab')}
 const sheet=cheat(P),helpHK=P.help.ok?P.help.labels[0]:null;
 L.push('#Requires AutoHotkey v2.0','#SingleInstance Force','; Made by Keyboard Kintsugi '+VERSION+'  https://github.com/drpiyushENT/key-rescue','; Plain text. Read it before you run it. To stop: right-click the green H near the clock, Exit.','');
 L.push('KK_Help := ""');
 sheet.forEach(sec=>{L.push('KK_Help .= "'+ahkStr(sec.h.toUpperCase())+'`n"');sec.rows.forEach(([a,b])=>L.push('KK_Help .= "'+ahkStr('  '+padR(a,30)+b)+'`n"'));L.push('KK_Help .= "`n"')});
 L.push(...T.core.lines.map(l=>l.replace('@START@',ahkStr(helpHK?'Press '+helpHK+' to see your shortcuts.':'Right-click the green H near the clock, then My shortcuts.'))));
 if(P._fixes.length){L.push('','; --- Repaired keys');
  P._fixes.forEach(([d,m])=>L.push(m.layer?ahkSC(m.layer)+' & '+ahkSC(m.key)+'::Send "{Blind}{'+ahkSC(d)+'}"  ; '+srcText(m)+' = '+name(d):ahkSC(m.key)+'::'+ahkSC(d)+'  ; '+name(m.key)+' becomes '+name(d)))}
 L.push(...body);
 if(need.size){L.push('','; --- Shared helpers');['sel','replace','paste','url','lines'].filter(h=>need.has(h)).forEach(h=>L.push(...T['helper:'+h].lines))}
 return L.join('\r\n')+'\r\n'}

/* ---------- small utilities ---------- */
function copy(t,btn){const done=()=>{const o=btn.textContent;btn.textContent='Copied';setTimeout(()=>btn.textContent=o,1200)};
 const old=()=>{const a=el('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();done()};
 navigator.clipboard?navigator.clipboard.writeText(t).then(done,old):old()}
function download(fn,t,bom){const a=el('a',{download:fn});a.href=URL.createObjectURL(new Blob([(bom?'\ufeff':'')+t],{type:'text/plain'}));document.body.appendChild(a);a.click();a.remove()}
const kbd=t=>el('kbd',{text:t});
const keysOf=label=>label.split(' + ').flatMap((p,i)=>i?[' + ',kbd(p)]:[kbd(p)]);

/* ---------- keyboard picture ---------- */
function build(box,mode){box.textContent='';const fixed=new Set(good().map(g=>g[0]));
 (S.showNum?[main,nav,pad]:[main,nav]).forEach(block=>{const col=el('div');
  block.forEach(r=>{const row=el('div',{class:'row'});
   r.forEach(c=>{const x=c&&K[c],b=el('button',{class:'key',type:'button'});
    if(!x)b.classList.add('gap');else{b.dataset.c=c;b.textContent=mode==='type'&&x.s&&x.s!==x.n&&sh?x.s:x.label;b.style.width=(x.w*46-4)+'px';b.title=name(c);
     const st=S.st[c];
     if(mode==='test'&&st)b.classList.add(st);
     if(mode!=='test'&&st==='bad')b.classList.add(fixed.has(c)||(twinOK(c)&&!S.map[c])?'gold':'bad');
     if(mode==='type'&&((/Shift/.test(c)&&sh)||(c==='CapsLock'&&capsOn)))b.classList.add('down');
     b.onmousedown=e=>e.preventDefault();
     b.onclick=()=>mode==='type'?typeKey(c):mode==='fix'?toggleDead(c):cycle(c)}
    row.appendChild(b)});
   col.appendChild(row)});
  box.appendChild(col)})}
function cycle(c){const v=S.st[c];if(!v)S.st[c]='ok';else if(v==='bad')delete S.st[c];else S.st[c]='bad';save();render()}
function toggleDead(c){if(isDead(c))S.st[c]='ok';else S.st[c]='bad';suggest();render()}
function typeKey(c){const x=K[c],p=$('#pad');let a=p.selectionStart,b=p.selectionEnd,ins=null;
 if(/Shift/.test(c)){sh=!sh;return render()}
 if(c==='CapsLock'){capsOn=!capsOn;return render()}
 if(c==='Enter'||c==='NumpadEnter')ins='\n';else if(c==='Tab')ins='\t';
 else if(c==='Backspace'){if(a===b&&a>0)a--;ins=''}
 else if(c==='Delete'){if(a===b)b++;ins=''}
 else if(c==='ArrowLeft'||c==='ArrowRight'){const q=Math.max(0,a+(c==='ArrowLeft'?-1:1));p.setSelectionRange(q,q);return p.focus()}
 else if(x.n!==undefined){const isL=/^Key/.test(c);ins=(isL?(sh!==capsOn):sh)?x.s:x.n}
 if(ins===null)return;
 p.setRangeText(ins,a,b,'end');p.focus();if(sh){sh=false;render()}}

/* ---------- screens ---------- */
function go(t){tab=t;recording=null;rebinding=null;$$('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('main>section').forEach(s=>s.classList.toggle('on',s.id===t));render();scrollTo(0,0)}
function renderTest(){build($('#kbTest'),'test');
 const heard=CORE.filter(c=>S.st[c]&&S.st[c]!=='bad').length;
 $('#bar>i').style.width=Math.round(100*heard/CORE.length)+'%';
 $('#heard').textContent=heard+' of '+CORE.length+' keys heard';
 $('#num').textContent=S.showNum?'Hide number pad':'My keyboard has a number pad'}
function renderFix(){const box=$('#fixBody');box.textContent='';const list=dead(),fixes=good();
 const tested=Object.keys(S.st).length;
 $('#fixKb').style.display=tested?'':'none';
 if(!list.length){box.append(el('p',{class:'big',text:tested?'Every key you tested works. Nothing to repair.':'No broken keys marked yet.'}),
   el('div',{class:'bar'},tested?null:el('button',{class:'gold',onclick:()=>go('test'),text:'Test my keyboard'}),el('button',{class:tested?'gold':'',onclick:()=>go('power'),text:'Go to power-ups'})));
  if(tested)build($('#kbFix'),'fix');$('#adv').style.display='none';return}
 box.append(el('p',{class:'big',text:list.length+(list.length===1?' key does':' keys do')+' not respond. Here is how you will type '+(list.length===1?'it':'them')+' from now on:'}));
 const ul=el('ul',{class:'fixes'});
 list.forEach(d=>{const m=S.map[d],li=el('li');li.append(kbd(name(d)),el('span',{class:'arrow',text:'→'}));
  if(d==='Pause')li.append('This key cannot be repaired here.');
  else if(m&&!problem(d,m))li.append(...(m.layer?['hold ',kbd(name(m.layer)),' and press ',kbd(name(m.key))]:['press ',kbd(name(m.key)),' instead']));
  else if(twinOK(d))li.append('use ',kbd(name(TWIN[d])),' instead. Nothing to install for this one.');
  else li.append(el('span',{class:'warn',text:'No spare key found. Choose one under "Change the plan" below.'}));
  ul.append(li)});
 box.append(ul,el('p',{class:'muted',text:'Wrong list? Click any key on the picture to switch it between broken and working.'}),
  el('div',{class:'bar'},el('button',{class:'gold',onclick:()=>go('power'),text:'Next: add power-ups'}),el('button',{onclick:()=>go('get'),text:'Skip: get my file'})));
 build($('#kbFix'),'fix');
 $('#adv').style.display='';
 const sel=$('#layer');sel.textContent='';LAYERS.forEach(c=>sel.append(el('option',{value:c,text:name(c)})));sel.value=S.layer;
 const tb=$('#rows');tb.textContent='';tb.append(el('tr',null,el('th',{text:'Dead key'}),el('th',{text:'Replacement'}),el('th')));
 list.forEach(d=>{const m=S.map[d],p=d==='Pause'?'cannot be remapped here':m?problem(d,m):'',tw=!m&&twinOK(d)?'use '+name(TWIN[d]):null;
  tb.append(el('tr',null,el('td',{text:name(d)}),el('td',{text:recording&&recording.d===d?'press the replacement key now…':tw||srcText(m)+(p?' ⚠ '+p:'')}),
   el('td',null,el('button',{text:'Use one key',onclick:()=>{recording={d,layer:null};render()}}),' ',el('button',{text:'Use '+name(S.layer)+' + a key',onclick:()=>{recording={d,layer:S.layer};render()}}),' ',el('button',{text:'Clear',onclick:()=>{delete S.map[d];recording=null;save();render()}}))))});
 const out=$('#regOut');out.textContent='';const r=reg();
 if(r){out.append(el('p',{class:'muted',text:'Registry option, for single-key replacements only. It works without AutoHotkey and on the sign-in screen. It needs administrator rights and a restart.'}),
  el('div',{class:'bar'},el('button',{text:'Download registry file',onclick:()=>download('KeyboardKintsugi-remap.reg',r)}),el('button',{text:'Download undo file',onclick:()=>download('KeyboardKintsugi-undo.reg',UNDO)})))}}
function chip(p,i,label){const active=rebinding&&rebinding.id===p.id&&rebinding.i===i;
 return el('button',{class:'chip'+(active?' rec':''),type:'button',title:'Click to choose a different shortcut',text:active?'Press the new shortcut…':label,
  onclick:e=>{e.preventDefault();rebinding=active?null:{id:p.id,i};render()}})}
function fieldRow(p,f){const v=fval(p,f.id),inp=f.area?el('textarea',{rows:3,placeholder:f.ph||''}):el('input',{type:f.num?'number':'text',placeholder:f.ph||'',min:f.num?1:null});
 inp.value=v;inp.oninput=()=>{(S.f[p.id]=S.f[p.id]||{})[f.id]=inp.value;save()};inp.onchange=()=>render();
 return el('label',{class:'field'},el('span',{text:f.label}),inp)}
function card(p,P){const r=P[p.id],on=isOn(p),id='pu_'+p.id;
 const c=el('div',{class:'pu'+(on?' on':'')+(r.ok?'':' blocked'),'data-id':p.id,'data-find':(p.title+' '+p.desc+' '+r.labels.join(' ')).toLowerCase()});
 const head=el('div',{class:'puhead'});
 if(p.type==='radio'){head.append(el('b',{text:p.title}));c.append(head,el('p',{text:p.desc}));
  p.opts.forEach(([v,t])=>{const rb=el('input',{type:'radio',name:id,value:v,disabled:!r.ok});rb.checked=S.capsAlone===v;rb.onchange=()=>{S.capsAlone=v;save();render()};c.append(el('label',{class:'opt'},rb,' '+t))});
  if(S.capsAlone!=='toggle')c.append(el('p',{class:'note',text:'Caps Lock + Tab turns capitals on and off.'}));
  if(!r.ok)c.append(el('p',{class:'why',text:r.why}));return c}
 const cb=el('input',{type:'checkbox',id});cb.checked=!!S.on[p.id];cb.onchange=()=>{S.on[p.id]=cb.checked;if(!cb.checked)delete S.on[p.id];save();render()};
 head.append(cb,el('label',{for:id,text:p.title}));
 const chips=el('span',{class:'chips'});
 if(p.type==='keys')r.labels.forEach((l,i)=>chips.append(chip(p,i,l)));
 else if(p.type==='hs'&&!p.pack)r.labels.forEach(l=>chips.append(el('span',{class:'chip static',text:l})));
 head.append(chips);c.append(head);
 if(p.desc)c.append(el('p',{text:p.desc}));
 if(p.pack)c.append(el('details',null,el('summary',{text:'See all '+r.items.length}),el('div',{class:'packlist'},r.items.map(x=>el('span',null,el('code',{text:x.ab}),' '+x.it.t)))));
 if(p.type==='caps')c.append(el('div',{class:'packlist'},r.items.map(x=>el('span',null,el('code',{text:x.label.replace('Caps Lock + ','')}),' '+x.it.what))));
 if(on||(p.fields&&!r.ok&&S.on[p.id]))(p.fields||[]).forEach(f=>c.append(fieldRow(p,f)));
 if(p.type==='rows'&&on){const wrap=el('div',{class:'rowsbox'});
  S.rows.forEach((row,i)=>{const a=el('input',{type:'text',placeholder:'code, e.g. zoom',class:'code'}),t=el('textarea',{rows:2,placeholder:'the text it becomes'});a.value=row.a;t.value=row.t;
   a.oninput=()=>{row.a=a.value;save()};t.oninput=()=>{row.t=t.value;save()};a.onchange=t.onchange=()=>render();
   wrap.append(el('div',{class:'crow'},el('span',{class:'pre',text:P._pre||';'}),a,t,el('button',{type:'button',text:'Remove',onclick:()=>{S.rows.splice(i,1);if(!S.rows.length)S.rows.push({a:'',t:''});save();render()}})))});
  wrap.append(el('button',{type:'button',text:'Add another',onclick:()=>{S.rows.push({a:'',t:''});save();render()}}));c.append(wrap)}
 if(p.type==='keys'&&p.keys.some((_,i)=>S.rb[p.id+':'+i]))c.append(el('button',{class:'link',type:'button',text:'Use the original shortcut',onclick:()=>{p.keys.forEach((_,i)=>delete S.rb[p.id+':'+i]);save();render()}}));
 if(r.note)c.append(el('p',{class:'note',text:r.note}));
 if(!r.ok&&(on||!/Fill in|Add at least/.test(r.why)))c.append(el('p',{class:'why',text:r.why}));
 return c}
function renderPower(){const P=plan(),box=$('#cats');const y=scrollY;box.textContent='';
 CATS.forEach(([id,title,blurb])=>{const ps=PU.filter(p=>p.cat===id),n=ps.filter(p=>P[p.id].active).length;
  const sec=el('div',{class:'cat','data-cat':id},el('div',{class:'cathead'},el('h3',{text:title}),el('span',{class:'count',text:n+' of '+ps.length+' on'}),
   el('button',{class:'link',type:'button',text:'All',onclick:()=>{ps.forEach(p=>{if(p.type!=='radio')S.on[p.id]=true});save();render()}}),
   el('button',{class:'link',type:'button',text:'None',onclick:()=>{ps.forEach(p=>delete S.on[p.id]);save();render()}})),
   el('p',{class:'muted',text:blurb}),el('div',{class:'grid'},ps.map(p=>card(p,P))));
  box.append(sec)});
 $('#powerCount').textContent=activeCount(P)+' power-ups chosen';
 filter();scrollTo(0,y)}
function filter(){const q=$('#find').value.trim().toLowerCase();
 $$('#cats .pu').forEach(c=>c.style.display=!q||c.dataset.find.includes(q)?'':'none');
 $$('#cats .cat').forEach(s=>s.style.display=$$('.pu',s).some(c=>c.style.display!=='none')?'':'none')}
function renderGet(){const P=plan(),n=activeCount(P),f=P._fixes.length,box=$('#getBody');box.textContent='';
 const any=n+f>0;
 box.append(el('p',{class:'big',text:any?'Your keyboard file is ready: '+f+(f===1?' repaired key':' repaired keys')+' and '+n+(n===1?' power-up.':' power-ups.'):'Nothing chosen yet. Repair a key or pick a power-up first.'}));
 if(!any){box.append(el('div',{class:'bar'},el('button',{class:'gold',onclick:()=>go('test'),text:'Test my keyboard'}),el('button',{class:'gold',onclick:()=>go('power'),text:'Pick power-ups'})));$('#sheetWrap').style.display='none';return}
 if(!/Win/i.test(navigator.platform||navigator.userAgent))box.append(el('p',{class:'warn',text:'This file works on Windows. On this device you can still use the tester and the on-screen keyboard.'}));
 const steps=el('ol',{class:'steps'},
  el('li',null,el('b',{text:'Install AutoHotkey. It is free. You only do this once.'}),el('p',{text:'Open the site, click Download, choose v2.0, run the file, click Install.'}),el('a',{class:'btn',href:'https://www.autohotkey.com/',target:'_blank',rel:'noopener',text:'Open autohotkey.com'})),
  el('li',null,el('b',{text:'Download your keyboard file.'}),el('p',null,el('button',{class:'gold huge',id:'dl',type:'button',text:'Download my keyboard file',onclick:()=>download('KeyboardKintsugi.ahk',script(),true)}))),
  el('li',null,el('b',{text:'Open your Downloads folder and double-click KeyboardKintsugi.'}),el('p',{text:'A green H appears near the clock. That means it is working. Try a shortcut.'})));
 box.append(steps,el('div',{class:'tips'},
  el('p',null,el('b',{text:'Keep it after a restart: '}),'right-click the green H, then click Start with Windows.'),
  el('p',null,el('b',{text:'Forgot a shortcut: '}),P.help.ok?'press '+P.help.labels[0]+', or ':'','right-click the green H, then My shortcuts.'),
  el('p',null,el('b',{text:'Stop it: '}),'right-click the green H, then Exit. Delete the file to remove it for good.'),
  el('p',null,el('b',{text:'Changed your mind: '}),'come back here, tick or untick, download again and double-click the new file.')));
 $('#sheetWrap').style.display='';
 const sh=$('#sheet');sh.textContent='';sh.append(el('h3',{text:'My Keyboard Kintsugi shortcuts'}));
 cheat(P).forEach(sec=>{sh.append(el('h4',{text:sec.h}),el('table',null,sec.rows.map(([a,b])=>el('tr',null,el('td',null,keysOf(a)),el('td',{text:b})))))});
 $('#code').textContent=script()}
function renderTricks(){const box=$('#trickList');box.textContent='';
 TRICKS.forEach(([keys,what],i)=>{const cb=el('input',{type:'checkbox',id:'tr'+i});cb.checked=!!S.tricks[i];cb.onchange=()=>{if(cb.checked)S.tricks[i]=1;else delete S.tricks[i];save();renderLevel()};
  box.append(el('div',{class:'trick'},cb,el('label',{for:'tr'+i},el('b',null,keysOf(keys)),el('span',{text:what}))))})}
function renderLevel(P){const pts=activeCount(P)+good().length+Object.keys(S.tricks).length;
 const lv=pts>=30?['Kintsugi master',4]:pts>=15?['Artisan',3]:pts>=5?['Journeyman',2]:pts>=1?['Apprentice',1]:['Plain keyboard',0];
 $('#level').textContent='';$('#level').append(el('b',{text:lv[0]}),el('span',{text:pts+(pts===1?' power':' powers')}),el('i',null,el('u',{style:'width:'+Math.min(100,Math.round(pts/30*100))+'%'})))}
function render(){
 if(tab==='test')renderTest();if(tab==='fix')renderFix();if(tab==='power')renderPower();if(tab==='get')renderGet();
 if(tab==='osk')build($('#kbType'),'type');if(tab==='tricks')renderTricks();
 const d=dead().length,P=plan();renderLevel(P);
 $('#homeState').textContent=d||activeCount(P)?'Saved on this device: '+d+(d===1?' broken key':' broken keys')+' marked, '+activeCount(P)+' power-ups chosen.':''}

/* ---------- keyboard events ---------- */
const held={},upAt={};
addEventListener('keydown',e=>{const c=e.code;
 if(recording){e.preventDefault();if(c==='Escape'){recording=null;return render()}if(K[c]){S.map[recording.d]={key:c,layer:recording.layer};recording=null;save();render()}return}
 if(rebinding){e.preventDefault();if(c==='Escape'&&!e.ctrlKey&&!e.altKey){rebinding=null;return render()}
  if(!K[c]||isMod(c))return;const mods=MODORDER.filter(m=>({ctrl:e.ctrlKey,alt:e.altKey,shift:e.shiftKey,win:e.metaKey})[m]);
  if(!mods.some(m=>m!=='shift')){$('#powerCount').textContent='Hold Ctrl, Alt or Win as well.';return}
  S.rb[rebinding.id+':'+rebinding.i]={mods,key:c};rebinding=null;save();return render()}
 if(tab!=='test')return;
 e.preventDefault();
 if(!K[c]){$('#status').textContent='A key Windows knows as "'+(c||e.key)+'" was heard. It is not on this picture, and that is fine.';return}
 const chatter=!e.repeat&&upAt[c]&&e.timeStamp-upAt[c]<30;
 if(!e.repeat)held[c]=Date.now();
 S.st[c]=chatter||S.st[c]==='warn'?'warn':'ok';save();renderTest();
 const b=$('#kbTest [data-c="'+c+'"]');if(b)b.classList.add('down');
 $('#status').textContent=(chatter?'Heard twice very quickly (may be double-typing): ':'Heard: ')+name(c)});
addEventListener('keyup',e=>{const c=e.code;if(tab!=='test'||!K[c])return;e.preventDefault();delete held[c];upAt[c]=e.timeStamp;
 if(!S.st[c]||S.st[c]==='bad'){S.st[c]='ok';save()}renderTest()});
setInterval(()=>{if(tab!=='test')return;for(const c in held)if(Date.now()-held[c]>5000){S.st[c]='warn';save();renderTest();$('#status').textContent='Held for over 5 seconds (may be stuck): '+name(c)}},1000);
addEventListener('blur',()=>{for(const c in held)delete held[c]});

/* ---------- wiring ---------- */
$$('.tabs button').forEach(b=>b.onclick=()=>{b.blur();go(b.dataset.t)});
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('#finish').onclick=e=>{e.target.blur();const heard=Object.values(S.st).filter(v=>v!=='bad').length;
 if(heard<10){$('#status').textContent='Press your keys first. Then click this button.';return}
 CORE.forEach(c=>{if(!S.st[c])S.st[c]='bad'});suggest();go('fix')};
$('#reset').onclick=e=>{e.target.blur();S.st={};S.map={};save();render();$('#status').textContent='Waiting for your first key.'};
$('#num').onclick=e=>{e.target.blur();S.showNum=!S.showNum;save();render()};
$('#full').onclick=async e=>{e.target.blur();try{await document.documentElement.requestFullscreen();if(navigator.keyboard&&navigator.keyboard.lock){await navigator.keyboard.lock();$('#status').textContent='Full screen is on. Hold Esc to leave.'}}catch(x){$('#status').textContent='Full screen is not available in this browser. Chrome and Edge support it.'}};
$('#layer').onchange=e=>{const old=S.layer;S.layer=e.target.value;Object.values(S.map).forEach(m=>{if(m.layer===old)m.layer=S.layer});e.target.blur();suggest();render()};
$('#find').oninput=filter;
$$('[data-preset]').forEach(b=>b.onclick=()=>{const p=b.dataset.preset;if(p==='none')S.on={};else PRESET[p].forEach(id=>S.on[id]=true);save();render()});
$('#copycode').onclick=e=>copy(script(),e.target);
$('#print').onclick=()=>print();
$('#copypad').onclick=e=>copy($('#pad').value,e.target);
$('#clearpad').onclick=()=>{$('#pad').value=''};
$('#wipe').onclick=()=>{if(!confirm('Clear every tick, test result and text box saved on this device?'))return;S=JSON.parse(JSON.stringify(DEF));save();go('home')};
window.KK={get S(){return S},set S(v){S=v},PU,PUID,PRESET,CORE,K,plan,script,cheat,suggest,good,dead,go,render,save,reg,activeCount,templates};
go('home');
