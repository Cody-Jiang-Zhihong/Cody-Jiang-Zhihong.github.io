import {pieces as originals, inRoom as shelves, occupied as blocked} from './keepsakes.js?v=paw1';

// Keep the visitor's catalogue and collection data independent of furniture.
// Increase the distance between the typewriter and the central aisle.
export const pieces=originals.map(item=>item.id==='keys'?{...item,x:-2.35,z:6.72}:item);
export const inRoom={...shelves,hall:pieces.filter(item=>item.zone==='hall')};
export const occupied=(zone,x,z)=>zone!=='hall'?blocked(zone,x,z):
  inRoom.hall.some(item=>Math.abs(x-item.x)<item.w&&Math.abs(z-item.z)<item.d);
