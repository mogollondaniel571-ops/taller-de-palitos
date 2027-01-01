/* Interfaces: convierte el diseño en un LocalScript de Roblox (StarterPlayerScripts o StarterGui). */
(()=>{
const num=v=>{const r=Math.round(v*1000)/1000;return String(r===0?0:r)};
const cad=s=>'"'+String(s).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\r/g,'').replace(/\n/g,'\\n')+'"';
const rgb=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'')||[0,'ffffff'],n=parseInt(m[1],16);return'Color3.fromRGB('+(n>>16)+', '+((n>>8)&255)+', '+(n&255)+')'};
const FUENTE={Gotham:['GothamBold','Gotham'],Fredoka:['FredokaOne','FredokaOne'],Pixel:['Arcade','Arcade'],Serif:['Merriweather','Merriweather'],Codigo:['RobotoMono','RobotoMono']};
const SIMBOLO={moneda:'🪙',corazon:'❤',estrella:'★',gema:'💎',rayo:'⚡',escudo:'🛡',play:'▶',pausa:'⏸',x:'✕',mas:'✚',flecha:'➜',casa:'🏠',engrane:'⚙',mochila:'🎒',carrito:'🛒',calavera:'💀',reloj:'⏱',candado:'🔒',usuario:'👤'};

/* quién está dentro de qué: la pieza queda dentro del marco más chico (de los de abajo) que la contiene */
function arbol(els){
  const padre=new Map();
  els.forEach((e,i)=>{const cx=e.x+e.w/2,cy=e.y+e.h/2;let mejor=null;
    for(let j=0;j<i;j++){const m=els[j];if(m.tipo!=='marco'||cx<m.x||cx>m.x+m.w||cy<m.y||cy>m.y+m.h||m.w*m.h<e.w*e.h)continue;if(!mejor||m.w*m.h<=mejor.w*mejor.h)mejor=m}
    if(mejor)padre.set(e.id,mejor.id)});
  return padre}
/* cada pieza suelta se pega a la esquina, borde o centro de la pantalla que le quede más cerca */
function ancla(e,W,H){
  const cx=(e.x+e.w/2)/W,cy=(e.y+e.h/2)/H,t=v=>v<1/3?0:v>2/3?1:.5;
  if(e.w>=W*.96&&e.h>=H*.96)return[.5,.5];
  return[t(cx),t(cy)]}
function nombres(els){
  const usados=new Set(['Relleno','Escala','MiInterfaz']),out=new Map();
  for(const e of els){let base=String(e.nombre||e.tipo).trim().slice(0,30)||e.tipo,n=base,i=2;while(usados.has(n))n=base+' '+i++;usados.add(n);out.set(e.id,n)}
  return out}

function generar(doc){
  const{w:W,h:H}=doc,els=doc.els,padre=arbol(els),nom=nombres(els),idx=new Map(els.map((e,i)=>[e.id,i])),vars=new Map(els.map((e,i)=>[e.id,'P['+(i+1)+']']));
  const L=[],l=s=>L.push(s);
  l('-- Interfaz hecha con Game Resources Creator');
  l('-- Dónde va: StarterPlayer > StarterPlayerScripts > LocalScript (pega todo y dale Play).');
  l('-- Las imágenes necesitan tu propio ID: busca "rbxassetid://0" y cambia el 0.');
  l('');
  l('local Players = game:GetService("Players")');
  l('local TweenService = game:GetService("TweenService")');
  l('local playerGui = Players.LocalPlayer:WaitForChild("PlayerGui")');
  l('');
  l('local anterior = playerGui:FindFirstChild("MiInterfaz")');
  l('if anterior then anterior:Destroy() end');
  l('');
  l('local gui = Instance.new("ScreenGui")');
  l('gui.Name = "MiInterfaz"');
  l('gui.ResetOnSpawn = false');
  l('gui.IgnoreGuiInset = true');
  l('gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling');
  l('gui.Parent = playerGui');
  l('');
  l('local DISENO = Vector2.new('+W+', '+H+')');
  l('local escalas = {}');
  l('local P, S, F = {}, {}, {} -- piezas, soportes y rellenos (en tablas para no pasar el límite de variables)');
  l('');
  l('local function crear(clase, padre, props)');
  l('\tlocal o = Instance.new(clase)');
  l('\tfor nombre, valor in pairs(props) do');
  l('\t\to[nombre] = valor');
  l('\tend');
  l('\to.Parent = padre');
  l('\treturn o');
  l('end');
  l('');
  l('-- soporte invisible: mantiene cada pieza pegada a su esquina en cualquier pantalla');
  l('local function soporte(nombre, ax, ay, capa, padre)');
  l('\tlocal f = crear("Frame", padre, { Name = nombre, BackgroundTransparency = 1, Size = UDim2.new(0, 0, 0, 0),');
  l('\t\tPosition = UDim2.new(ax, 0, ay, 0), ZIndex = capa })');
  l('\ttable.insert(escalas, crear("UIScale", f, { Name = "Escala" }))');
  l('\treturn f');
  l('end');
  if(els.some(e=>e.borde>0||e.radio>0||(e.c2&&e.c2!==e.c1))){
    l('');
    l('local function esquinas(o, radio)');
    l('\tcrear("UICorner", o, { CornerRadius = UDim.new(0, radio) })');
    l('end');
    l('local function borde(o, grosor, color)');
    l('\tcrear("UIStroke", o, { Thickness = grosor, Color = color, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })');
    l('end');
    l('local function degradado(o, arriba, abajo)');
    l('\tcrear("UIGradient", o, { Color = ColorSequence.new(arriba, abajo), Rotation = 90 })');
    l('end')}

  const llenos=new Set();
  els.forEach((e,i)=>{
    const v=vars.get(e.id),p=padre.get(e.id),n=cad(nom.get(e.id)),op=e.op==null?1:e.op;
    l('');l('-- '+nom.get(e.id).replace(/\n/g,' '));
    let padreVar,px,py,tam='UDim2.new(0, '+num(e.w)+', 0, '+num(e.h)+')';
    const m=p?els[idx.get(p)]:null,libre=!m||llenos.has(m.id);
    if(libre&&e.tipo==='marco'&&e.w>=W*.96&&e.h>=H*.96){llenos.add(e.id);padreVar=m?vars.get(p):'gui';px='UDim2.new(0.5, 0, 0.5, 0)';tam='UDim2.new(1, 0, 1, 0)'}
    else if(!libre){padreVar=vars.get(p);px='UDim2.new(0, '+num(e.x+e.w/2-m.x)+', 0, '+num(e.y+e.h/2-m.y)+')'}
    else{const[ax,ay]=ancla(e,W,H);padreVar='S['+(i+1)+']';
      l(padreVar+' = soporte('+n+', '+num(ax)+', '+num(ay)+', '+(i+1)+', '+(m?vars.get(p):'gui')+')');
      px='UDim2.new(0, '+num(e.x+e.w/2-ax*W)+', 0, '+num(e.y+e.h/2-ay*H)+')'}
    const base=['Name = '+n,'AnchorPoint = Vector2.new(0.5, 0.5)','Position = '+px,'Size = '+tam,'ZIndex = '+(i+1)];
    if(e.vis===false)base.push('Visible = false');
    const fuente=(FUENTE[e.fuente]||FUENTE.Gotham)[e.peso==='normal'?1:0];
    const letras=(t,tam,color,extra)=>{const a=['Text = '+cad(t),'TextColor3 = '+rgb(color),'TextSize = '+Math.round(Math.max(6,Math.min(tam||28,100))),'Font = Enum.Font.'+fuente,'TextWrapped = true','TextTransparency = '+num(1-op)];
      if(e.alinear==='izq')a.push('TextXAlignment = Enum.TextXAlignment.Left');if(e.alinear==='der')a.push('TextXAlignment = Enum.TextXAlignment.Right');
      if(e.sombra)a.push('TextStrokeColor3 = Color3.fromRGB(0, 0, 0)','TextStrokeTransparency = '+num(Math.max(.4,1-op)));return a.concat(extra||[])};
    const degr=e.c2&&e.c2!==e.c1;
    const fondo=c=>['BackgroundColor3 = '+(degr?'Color3.new(1, 1, 1)':rgb(c)),'BackgroundTransparency = '+num(1-op),'BorderSizePixel = 0'];
    const crea=(clase,props)=>l(v+' = crear("'+clase+'", '+padreVar+', { '+props.join(', ')+' })');
    const adornos=(o,conDegr)=>{if(e.radio>0)l('esquinas('+o+', '+num(e.radio)+')');if(e.borde>0)l('borde('+o+', '+num(e.borde)+', '+rgb(e.cb)+')');if(conDegr&&degr)l('degradado('+o+', '+rgb(e.c1)+', '+rgb(e.c2)+')')};

    if(e.tipo==='marco'){crea('Frame',base.concat(fondo(e.c1)));adornos(v,true)}
    else if(e.tipo==='boton'){
      /* el texto va en una etiqueta aparte para que el degradado no lo tiña */
      crea('TextButton',base.concat(fondo(e.c1),['Text = ""','AutoButtonColor = false']));adornos(v,true);
      if(e.texto)l('crear("TextLabel", '+v+', { Name = "Texto", Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, ZIndex = '+(i+1)+', '+letras(e.texto,e.tam,e.ct).join(', ')+' })');
    }else if(e.tipo==='texto'){crea('TextLabel',base.concat(['BackgroundTransparency = 1'],letras(e.texto||'',e.tam,e.ct)))}
    else if(e.tipo==='barra'){
      crea('Frame',base.concat(['BackgroundColor3 = '+rgb(e.fondo||'#14121a'),'BackgroundTransparency = '+num(1-op),'BorderSizePixel = 0']));adornos(v,false);
      const val=num(Math.max(0,Math.min(100,e.valor))/100);
      l('F['+(i+1)+'] = crear("Frame", '+v+', { Name = "Relleno", Size = UDim2.new('+val+', 0, 1, 0), ZIndex = '+(i+1)+', '+fondo(e.c1).join(', ')+' })');
      if(e.radio>0)l('esquinas(F['+(i+1)+'], '+num(e.radio)+')');if(degr)l('degradado(F['+(i+1)+'], '+rgb(e.c1)+', '+rgb(e.c2)+')');
      if(e.texto)l('crear("TextLabel", '+v+', { Name = "Texto", Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, ZIndex = '+(i+1)+', '+letras(e.texto,e.tam,e.ct).join(', ')+' })');
      l('-- para cambiarla desde tu juego: '+v+':SetAttribute("Valor", 40)');
      l(v+':SetAttribute("Valor", '+num(e.valor)+')');
      l(v+':GetAttributeChangedSignal("Valor"):Connect(function()');
      l('\tlocal parte = math.clamp(('+v+':GetAttribute("Valor") or 0) / 100, 0, 1)');
      l('\tF['+(i+1)+'].Visible = parte > 0');
      l('\tTweenService:Create(F['+(i+1)+'], TweenInfo.new(0.25), { Size = UDim2.new(parte, 0, 1, 0) }):Play()');
      l('end)');
    }else if(e.tipo==='icono'){
      l('-- icono en texto; si prefieres el dibujo exacto, descarga el ZIP de piezas y súbelo como imagen');
      crea('TextLabel',base.concat(['BackgroundTransparency = 1','Text = '+cad(SIMBOLO[e.icono]||'★'),'TextScaled = true','Font = Enum.Font.GothamBold','TextColor3 = '+rgb(e.c1),'TextTransparency = '+num(1-op)]));
    }else if(e.tipo==='imagen'){
      const id=String(e.rbx||'').replace(/\D/g,'')||'0';
      crea('ImageLabel',base.concat(['Image = "rbxassetid://'+id+'"','ScaleType = Enum.ScaleType.Fit','BackgroundTransparency = 1','ImageTransparency = '+num(1-op)]));
      if(e.radio>0)l('esquinas('+v+', '+num(e.radio)+')');
    }
  });

  const botones=els.filter(e=>e.tipo==='boton');
  if(botones.length){
    l('');l('-- los botones crecen un poquito al pasar el mouse');
    l('for _, boton in ipairs({ '+botones.map(b=>vars.get(b.id)).join(', ')+' }) do');
    l('\tlocal escala = crear("UIScale", boton, { Name = "Escala" })');
    l('\tlocal function a(tamano)');
    l('\t\tTweenService:Create(escala, TweenInfo.new(0.12), { Scale = tamano }):Play()');
    l('\tend');
    l('\tboton.MouseEnter:Connect(function() a(1.06) end)');
    l('\tboton.MouseLeave:Connect(function() a(1) end)');
    l('\tboton.MouseButton1Down:Connect(function() a(0.94) end)');
    l('\tboton.MouseButton1Up:Connect(function() a(1.06) end)');
    l('end')}
  const acciones=botones.filter(b=>b.accion&&b.accion!=='nada'&&vars.has(b.destino));
  for(const b of acciones){
    const d=vars.get(b.destino);
    l('');l(vars.get(b.id)+'.Activated:Connect(function()');
    l('\t'+d+'.Visible = '+(b.accion==='abrir'?'true':b.accion==='cerrar'?'false':'not '+d+'.Visible'));
    l('end)')}
  const sueltos=botones.filter(b=>!acciones.includes(b));
  for(const b of sueltos){
    l('');l(vars.get(b.id)+'.Activated:Connect(function()');
    l('\t-- escribe aquí lo que hace "'+nom.get(b.id).replace(/[\n"]/g,' ')+'"');
    l('end)')}

  l('');l('-- se achica o se agranda según la pantalla del jugador');
  l('local camara = workspace.CurrentCamera');
  l('local function ajustar()');
  l('\tlocal v = camara.ViewportSize');
  l('\tlocal s = math.min(v.X / DISENO.X, v.Y / DISENO.Y)');
  l('\tfor _, escala in ipairs(escalas) do');
  l('\t\tescala.Scale = s');
  l('\tend');
  l('end');
  l('camara:GetPropertyChangedSignal("ViewportSize"):Connect(ajustar)');
  l('ajustar()');
  return L.join('\n')+'\n'}
window.GRIULua={generar,arbol,ancla,nombres,SIMBOLO};
})();
