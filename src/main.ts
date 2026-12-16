import {boot} from './viewer.js';
import {D} from './dimensions';
const loadThree = ():Promise<typeof import('three')> => import('three');
if (D.front+D.rear+D.run>=D.depth || D.ridge<=D.eave || D.eave<=D.deck || D.width/2<=D.walk+1 || D.steps<1) throw new Error('Incompatible deck, stair or roof dimensions');
boot(loadThree);
