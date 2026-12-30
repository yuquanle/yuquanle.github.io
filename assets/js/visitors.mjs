// Aggregate adapter. No IP, cookies, geolocation or third-party scripts.
export async function getVisitors() {
  const url=new URL('../data/visitors-demo.json',import.meta.url);
  const response=await fetch(url);
  if(!response.ok) throw Error('Local visitor sample missing');
  const data=await response.json();
  return {...data, regions:new Set(data.points.map(p=>p[0])).size};
}
