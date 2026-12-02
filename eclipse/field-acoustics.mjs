export function soundObscured(listener,source,rest){
  const dx=source.x-listener.x,dz=source.z-listener.z,length=dx*dx+dz*dz;
  if(length<2.2)return false;
  for(const object of rest??[]){
    if(!Number.isFinite(object.radius)||object.radius<.34)continue;
    const along=((object.x-listener.x)*dx+(object.z-listener.z)*dz)/length;
    if(along<=.10||along>=.91)continue;
    const x=listener.x+dx*along-object.x,z=listener.z+dz*along-object.z;
    if(x*x+z*z<(object.radius*.80)**2)return true;
  }
  return false;
}
