// Pinhole model for the Elmwood print. Coordinates refer to the embedded 602 × 446 JPEG.
export function project(f=950, offset=17){
  const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
  const unit=a=>a.map(x=>x/Math.sqrt(dot(a,a)));
  const [x,y]=[640.394,247.689], [cx,cy]=[287,220], r=.033382;
  const F=unit([x-cx,y-cy,f]),D=unit([-r,1,(r*(x-cx)-(y-cy))/f]);
  // Positive lateral axis points left toward the depot.
  const R=D.map((_,i)=>-D[(i+1)%3]*F[(i+2)%3]+D[(i+2)%3]*F[(i+1)%3]);
  const ray=(u,v)=>[F,R,D].map(a=>dot(a,[u-cx,v-cy,f]));
  const [m,n,p,q]=[.114897,.153266,.331894,.706668];
  const rail=(s,u)=>ray(u,y+s*(x-u));
  const across=([a,b,c])=>b/c;
  const axes=[m,n,p,q].map(s=>across(rail(s,0)));
  const height=4.90/(axes[0]-axes[1]);
  const center=(axes[0]+axes[1])*height/2;
  const spacing=center-(axes[2]+axes[3])*height/2;
  const at=([a,b])=>a/b;
  const A=at(ray(199,152)),B=at(ray(296,174)),P=at(ray(121,75)),Q=at(ray(230,109));
  const length=(center+offset)*(B-A);
  const width=2*(center+offset)*(A/P-1);
  const ridge=(center+offset+width/2)*(Q-P);
  const along=([a,b,c])=>height*a/c;
  const gap=(along(rail(n,223))-along(rail(n,90)))/6;
  return {height,center,spacing,length,width,ridge,gap};
}
