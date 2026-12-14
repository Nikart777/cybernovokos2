"use client";

import { useEffect, useRef } from "react";
import { makeCase } from "./case-mesh";
import r from "./reveal.module.css";

// Small articulated model, no textures or external engine. Joint transforms and
// camera travel share one clock, so dropped frames never slow the ceremony down.
const vertexSource = `
attribute vec3 pos, norm, color;
attribute vec2 surface;
uniform float time;
varying vec3 N, V, rgb, world;
varying float material;
mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
void main() {
    float t=time, part=surface.y;
    float u=smoothstep(.17,.72,t), stop=smoothstep(.69,1.,t);
    vec3 p=pos, n=norm;
    if(part==1.) {
        mat2 hinge=turn(radians(-110.*u+6.*stop));
        p.yz=hinge*(p.yz-vec2(1.38,0.))+vec2(1.38,1.22);
        n.yz=hinge*n.yz;
    } else if(part==2. || part==3.) {
        float q=smoothstep(.032,.238,t-(part-2.)*.08);
        mat2 flip=turn(radians(162.*q+6.*sin(6.283*q)));
        p.yz=flip*p.yz;
        n.yz=flip*n.yz;
        p+=vec3(part==2. ? -1.76 : 1.76,-1.558,.806);
    } else if(part==4.) {
        float v=smoothstep(.525,.94,t);
        mat2 rx=turn(radians(72.*smoothstep(.535,.935,t)));
        mat2 ry=turn(radians(7.*v-10.*sin(3.142*v)));
        p*=1.+.09*v;
        p.yz=rx*p.yz; n.yz=rx*n.yz;
        p.xz=ry*p.xz; n.xz=ry*n.xz;
        p+=vec3(0.,-.12*v,1.139+1.69*v-.09*smoothstep(.92,1.,t));
    }
    p.z+=-.044*sin(3.1416*smoothstep(.08,.38,t))+.037*sin(3.1416*smoothstep(.52,1.,t));
    vec3 eye=vec3(2.18-2.7*u, -14.1-.98*u+1.05*stop,6.12+2.25*u);
    vec3 forward=normalize(vec3(0.,0.,1.21+.65*u)-eye);
    vec3 right=normalize(cross(forward,vec3(0.,0.,1.)));
    vec3 up=cross(right,forward);
    float z=dot(forward,p-eye);
    float focal=(74.-5.*u+4.*stop)/18.;
    gl_Position=vec4(dot(right,p-eye)*focal,dot(up,p-eye)*focal*1.19,z*1.06-2.06,z);
    V=eye-p;N=n;rgb=color;material=surface.x;world=p;
}`;
const fragmentSource = `
precision mediump float;
varying vec3 N,V,rgb,world;
varying float material;
float lobe(float x,float power){return pow(max(x,0.),power);}
void main() {
    if(material>2.5) { gl_FragColor=vec4(min(rgb*1.32+.13,1.),1.); return; }
    vec3 view=normalize(V);
    vec3 n=normalize(N);
    if(dot(n,view)<0.) n=-n;
    vec3 R=reflect(-view,n);
    float rim=pow(1.-clamp(dot(n,view),0.,1.),2.);
    float key=dot(n,normalize(vec3(-.6,-.65,.86)));
    float light=.48+.60*max(0.,key)+.17*max(0.,n.z);
    float top=lobe(dot(R,normalize(vec3(-.48,-.64,.77))),14.);
    float kicker=lobe(dot(R,normalize(vec3(.71,.64,.41))),23.);
    float stripe=lobe(1.-abs(R.z-.29)*.46,36.);
    float side=lobe(1.-abs(R.x-.36)*.38,25.);
    vec3 edge=mix(vec3(.03,.78,1.),vec3(1.,.04,.28),smoothstep(-2.,2.,world.x));
    float trim=smoothstep(2.42,3.05,abs(world.x));
    vec3 result=rgb*light;
    if(material<.5) {
        float hatch=sin(224.*(world.x*.64+world.y*.34+world.z*.51));
        result+=vec3(.014*hatch+.065*top);
    } else if(material<1.5) {
        float spec=.27*top+.11*side+.18*stripe+.12*max(0.,n.z);
        result+=vec3(.86,.89,1.)*spec+vec3(.97,.3,.44)*kicker*.6;
        result+=edge*trim*max(0.,abs(n.x)*.5);
    } else {
        float glint=lobe(1.-abs(R.x+.54)*.27,29.)*.55+.85*top+.38*stripe;
        result=rgb*(.39+.68*key+.07*n.z)+vec3(.88,.81,.94)*glint*.81+vec3(.20,.01,.105)*(1.-max(0.,key));
        result+=vec3(1.,.33,.55)*rim*.65;
    }
    float seam=max(0.,1.-abs(world.z-1.21)*6.);
    result+=vec3(1.,.035,.16)*seam*seam*.25;
    result+=edge*(.23+trim*.64)*rim;
    gl_FragColor=vec4(result,1.);
}`;

function renderer(canvas: HTMLCanvasElement) {
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"low-power",depth:true});
    if(!gl) return null;
    const program=gl.createProgram();
    if(!program) return null;
    const attach=(type:number,source:string)=>{
        const sh=gl.createShader(type);
        if(!sh) return;
        gl.shaderSource(sh,source);
        gl.compileShader(sh);
        gl.attachShader(program,sh);
        gl.deleteShader(sh);
    };
    attach(gl.VERTEX_SHADER,vertexSource);
    attach(gl.FRAGMENT_SHADER,fragmentSource);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
    }
    gl.useProgram(program);
    const {vertices,indices}=makeCase();
    const buffer=gl.createBuffer(),index=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    ["pos","norm","color","surface"].forEach((key,i)=>{
        const loc=gl.getAttribLocation(program,key);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,i===3?2:3,gl.FLOAT,false,44,i*12);
    });
    const timer=gl.getUniformLocation(program,"time");
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearColor(0,0,0,0);
    return {
        draw(progress:number) {
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            gl.uniform1f(timer,progress);
            gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
        },
        dispose(){
            gl.deleteBuffer(buffer);
            gl.deleteBuffer(index);
            gl.deleteProgram(program);
        },
    };
}

export default function CaseModel({ unlocked }: { unlocked: boolean }) {
    const canvas=useRef<HTMLCanvasElement>(null);
    const model=useRef<ReturnType<typeof renderer>>(null);
    const progress=useRef(0);

    useEffect(()=>{
        const el=canvas.current!;
        const paint=()=>{
            const width=Math.min(1220,Math.round(el.clientWidth*Math.min(devicePixelRatio || 1,1.85)));
            if(width<1 || !model.current) return;
            if(el.width!==width) { el.width=width; el.height=Math.round(width*.84); }
            model.current.draw(progress.current);
            el.dataset.ready="true";
        };
        const restore=()=>{
            try { model.current=renderer(el); paint(); }
            catch { delete el.dataset.ready; }
        };
        const lost=(event:Event)=>{
            event.preventDefault();
            model.current=null;
            delete el.dataset.ready;
        };
        el.addEventListener("webglcontextlost",lost);
        el.addEventListener("webglcontextrestored",restore);
        restore();
        const resize=new ResizeObserver(paint);
        resize.observe(el);
        return ()=>{
            resize.disconnect();
            el.removeEventListener("webglcontextlost",lost);
            el.removeEventListener("webglcontextrestored",restore);
            model.current?.dispose();
            model.current=null;
        };
    },[]);
    useEffect(()=>{
        if(!unlocked) return;
        let id=0;
        const start=performance.now();
        let last=-100;
        const animate=(now:number)=>{
            if(now-last<1000/48) { id=requestAnimationFrame(animate); return; }
            last=now;
            progress.current=Math.max(0,Math.min(1,(now-start)/1330));
            model.current?.draw(progress.current);
            if(progress.current<1) id=requestAnimationFrame(animate);
        };
        id=requestAnimationFrame(animate);
        return ()=>cancelAnimationFrame(id);
    },[unlocked]);

    return <span className={r.box} aria-hidden>
        <canvas ref={canvas} width="680" height="571"/>
        <svg viewBox="0 0 640 538" fill="#222137" stroke="#08080e" strokeWidth="5" strokeLinejoin="round">
            <path d="M37 249 62 206H578L603 249V412L580 430H60L37 412Z"/>
            <path fill="#ff3778" d="M42 266H598V302H42Z"/>
            <path fill="#080810" d="M37 291H603V410L580 425H60L37 410Z"/>
            <path fill="#ff316f" d="M245 309H291L320 339L349 309H395L350 360L395 407H349L320 378L291 407H245L290 360Z"/>
            <g className={r.spareLid}>
                <path d="M37 280V201L82 155H558L603 201V280Z" stroke="#beb8e3"/>
                <path d="M37 201H603M37 275H603" stroke="#fc447e"/>
                <path d="M85 220H139V337H85ZM501 220H555V337H501Z" fill="#696779" stroke="#c9cadb"/>
                <path d="M101 243H123V302H101ZM517 243H539V302H517Z" fill="#08080e"/>
                <path stroke="#ff548a" fill="#ae064c" d="M292 285V199C158 253 105 93 183 78C228 66 284 127 320 158C410 61 465 52 485 113C513 193 407 230 348 199V285Z"/>
                <path d="M295 166Q173 106 192 155Q215 190 295 166M345 166Q469 99 448 155Q425 190 345 166"/>
                <rect x="287" y="146" width="66" height="58" rx="14" fill="#ff316f"/>
            </g>
            <path d="M65 327V382M575 327V382" stroke="#51e6ff" strokeWidth="10"/>
        </svg>
    </span>;
}
