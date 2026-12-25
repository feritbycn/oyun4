// Gökyüzü gölgelendiricisi
export const GOK = {
  vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 ust,ufuk,gunes; uniform float gece,bulut,t,yer,aurora,simsek;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
 vec3 c=mix(ufuk,ust,pow(smoothstep(0.,.62,y),.62));
 vec3 g=normalize(vec3(-.42,.2,-1.)); float s=max(dot(v,g),0.);
 c+=gunes*(pow(s,5.)*.22+pow(s,60.)*.35)*(1.-gece*.75);
 vec2 q=v.xz/(y+.16); float b=smoothstep(.45,.85,fb(q*1.15+t*.008))*bulut*smoothstep(.02,.22,y);
 c=mix(c,mix(ufuk*.8,vec3(1.)*mix(1.,.2,gece),.45+.4*s)+gunes*pow(s,8.)*.25,b*.72);
 if(gece>.5){ vec2 k=v.xz/(y+.3)*70.; float w=h(floor(k)); c+=step(.985,w)*smoothstep(.45,.0,length(fract(k)-.5))*smoothstep(.05,.3,y)*(.5+.5*sin(t*2.+w*900.));
  if(aurora>.5){ float dx=v.x*3.+sin(y*4.+t*.1)*.4, p=fb(vec2(dx*1.4+t*.03,t*.02))-.5, e=y-.3-p*.45; float a=smoothstep(-.02,.05,e)*exp(-max(e,0.)*7.); a*=.45+.9*n(vec2(dx*14.+t*.25,t*.1));
  c+=a*mix(vec3(.1,.95,.55),vec3(.45,.25,.95),smoothstep(0.,.3,e))*.75; } }
 c+=vec3(.55,.45,.9)*simsek*(.25+b*1.3);
 if(yer>.5&&v.y<0.) c=ufuk*.75;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
};
