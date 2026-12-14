import { makeBow } from "./satin";

type Vec = [number, number, number];
type Surface = (t: number, u: number) => Vec;
type Material = [number, number];

// Position, normal, RGB, finish and joint index. The geometry is built once,
// then the GPU transforms the hinge, two clasps and gift in a single draw.
export function makeCase() {
    const data: number[] = [];
    const elements:number[] = [];
    const vertex = (p:Vec, normal:Vec, m: Material, joint:number) => {
        const [hex, finish] = m;
        data.push(...p, ...normal, (hex>>16)/255, ((hex>>8)&255)/255, (hex&255)/255, finish, joint);
    };
    const connect = (index:number, width:number) => {
        elements.push(index, index+1,index+width, index+1,index+1+width,index+width);
    };
    // Coordinates on each cube face get projected onto an inset sphere at
    // the edges. Smooth shared normals give satin corners at almost no cost.
    function block(joint:number, m:Material, p:Vec, size:Vec, radius=.025, turn=0, flat=false) {
        const points=[-1,0,0,1];
        const radiusX=Math.min(radius,...size.map(x=>x*.49));
        const c=Math.cos(turn),s=Math.sin(turn);
        const rotate=([x,y,z]:Vec):Vec=>joint===4 || flat ? [x*c-y*s,y*c+x*s,z] : [x*c-z*s,y,z*c+x*s];
        for(let axis=0;axis<3;axis++) for(const side of [-1,1]) {
            const a=(axis+1)%3,b=(axis+2)%3;
            const start=data.length/11;
            for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
                const normal:Vec=[0,0,0];
                normal[axis]=side; normal[a]=points[i]; normal[b]=points[j];
                const length=Math.hypot(...normal);
                const q:Vec=[0,0,0];
                for(let k=0;k<3;k++) {
                    normal[k]/=length;
                    const sign=k===axis ? side : (k===a?i:j)<2 ? -1 : 1;
                    q[k]=sign*(size[k]*.5-radiusX)+radiusX*normal[k];
                }
                const local=rotate(q);
                vertex([local[0]+p[0],local[1]+p[1],local[2]+p[2]], rotate(normal),m,joint);
                if(i<3 && j<3) connect(start+i*4+j,4);
            }
        }
    }

    const graphite:Material=[0x262536,0], rubber:Material=[0x121321,0], shell:Material=[0x252436,1],
        steel:Material=[0x474960,1], chrome:Material=[0x9593a1,1], dark:Material=[0x171427,1],
        silk:Material=[0xd40958,2], rose:Material=[0xba1246,1], pink:Material=[0xff236d,3],
        blue:Material=[0x40faff,3], foam:Material=[0x150f22,0];
    const sides = [-1,1];

    function border(part:number,m:Material,w:number,d:number,z:number,thickness:number,h:number) {
        for(const k of sides) {
            block(part,m,[0,k*(d-thickness)/2,z],[w,thickness,h]);
            block(part,m,[k*(w-thickness)/2,0,z],[thickness,d-1.94*thickness,h]);
        }
    }

    // Lower shell and recessed velvet tray.
    block(0,shell,[0,0,.15],[6.02,2.77,.28],.105);
    block(0,graphite,[0,0,.63],[5.98,2.8,.89],.09);
    border(0,steel,6.03,2.855,1.128,.175,.13);
    border(0,pink,6.02,2.843,1.207,.065,.037);
    block(0,foam,[0,0,1.075],[5.67,2.5,.075],.035);
    border(0,pink,5.51,2.35,1.12,.024,.024);
    block(0,steel,[0,-1.415,.246],[5.78,.036,.053],.014);
    block(0,rubber,[0,-1.417,.994],[5.76,.04,.031],.01);

    // All lid pieces share local space. The hinge is at y=1.38.
    block(1,shell,[0,0,.34],[5.98,2.835,.485],.085);
    border(1,steel,6.045,2.855,.111,.193,.18);
    block(1,foam,[0,0,.106],[5.67,2.49,.091]);
    border(1,rose,5.49,2.30,.073,.064,.067);
    border(1,pink,5.44,2.256,.044,.028,.03);
    block(1,graphite,[0,0,.586],[5.64,2.45,.032],.015);
    block(1,silk,[0,0,.613],[5.95,.356,.04],.019);
    block(1,silk,[0,0,.631],[.475,2.86,.037],.018);
    block(1,silk,[0,-1.447,.333],[.475,.036,.58],.012);

    for(const k of sides) {
        // Front X in three layers. The final pass is a bevel catching the rim light.
        block(0,rubber,[0,-1.41,.63],[1.51,.1,.325],.046,k*.65);
        block(0,rose,[0,-1.47,.63],[1.425,.09,.289],.036,k*.65);
        block(0,silk,[0,-1.52,.63],[1.37,.048,.242],.022,k*.65);
        block(1,rose,[0,0,.044],[1.48,.27,.078],.034,k*.61,true);
        block(1,silk,[k*3.012,0,.32],[.05,.36,.484]);
        for(const sign of sides) {
            block(0,shell,[k*2.83,sign*1.229,.68],[.463,.493,1.095],.082);
            block(0,steel,[k*2.81,sign*1.202,.154],[.584,.628,.307],.079);
            block(1,dark,[k*2.807,sign*1.235,.304],[.525,.525,.57],.088);
            block(1,steel,[k*2.796,sign*1.22,.55],[.514,.502,.104],.051);
        }
        for(const [joint,z] of [[0,.49],[0,.77],[1,.27]]) {
            block(joint,blue,[k*2.858,-1.498,z],[.182,.035,.054],.014,-k*.96);
        }
        for(const x of [1.01,2.304]) {
            block(1,chrome,[k*x,-1.424,.31],[.091,.028,.091],.042,.785);
            block(1,rubber,[k*x,-1.443,.31],[.049,.011,.049],.01,.785);
        }
        for(let n=0;n<3;n++) {
            block(0,n===0?rose:steel,[k*(.881+.133*n),-1.405,.632],[.065,.024,.27],.012,-.36);
            block(0,rubber,[k*(2.29+.09*n),-1.405,.597],[.046,.03,.43],.012,-.31*k);
            block(1,n===0?blue:steel,[k*(1.68+.21*n),0,.05],[.075,.64,.06],.018,.45,true);
            block(0,n===2?blue:pink,[k*(1.27+.33*n),0,1.127],[.048,1.21,.041],.015);
        }
        // Hinged latches rotate about their bottom pin, clearing the cover.
        const x=1.76*k, clasp=k===-1?2:3;
        block(0,rubber,[x,-1.444,.85],[.557,.11,.73],.048);
        block(0,steel,[x,-1.481,.85],[.47,.1,.61],.035);
        block(1,chrome,[x,-1.464,.181],[.491,.101,.297],.035);
        block(0,chrome,[x,-1.543,.806],[.516,.15,.13],.061);
        block(clasp,steel,[0,0,.205],[.37,.117,.464],.04);
        block(clasp,chrome,[0,-.074,.133],[.256,.043,.245],.015);
        for(let j=0;j<4;j++) block(clasp,dark,[0,-.103,.055+j*.048],[.19,.018,.019],.005);
        for(const sign of sides) block(clasp,chrome,[.17*sign,.005,.458],[.055,.071,.32]);
        block(clasp,chrome,[0,0,.607],[.388,.092,.084],.035);
        block(clasp,pink,[0,-.08,.352],[.193,.026,.034],.01);
        // Foil back of the card inside the case.
        block(4,rose,[0,0,.045],[1.21,.214,.051],.018,k*.61);
        block(4,pink,[0,0,.076],[1.117,.164,.039],.017,k*.61);
        for(let i=0;i<3;i++) block(4,i===1?(k===-1?pink:blue):steel,[k*(.1+.08*i),k*(.738-.067*i),.053],[.66,.044,.022],.008,.62);
    }
    block(4,pink,[0,0,0],[1.46,2.046,.051],.025);
    block(4,dark,[0,0,.023],[1.409,1.997,.035],.016);

    function surface(rows:number,cols:number,point:Surface) {
        const base=data.length/11;
        for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++) {
            const t=i/rows, u=2*j/cols-1;
            const [x,y,z]=point(t,u);
            const [a,b,c]=point(t+.0001,u);
            const [d,e,f]=point(t,u+.0001);
            const nx=(b-y)*(f-z)-(c-z)*(e-y),ny=(c-z)*(d-x)-(a-x)*(f-z),nz=(a-x)*(e-y)-(b-y)*(d-x);
            const length=Math.hypot(nx,ny,nz)||1;
            vertex([x,y,.655+z],[nx/length,ny/length,nz/length],silk,1);
            if(i<rows && j<cols) connect(base+i*(cols+1)+j,cols+1);
        }
    }
    makeBow(surface);
    return {vertices:new Float32Array(data),indices:new Uint16Array(elements)};
}
