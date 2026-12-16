import {boot} from './viewer.js';
import {D} from './dimensions';
const loadThree = ():Promise<typeof import('three')> => import('three');
if (D.front+D.rear+D.topLanding+(D.upperRises-1)*D.tread+D.landingDepth>=D.depth || D.ridge<=D.eave || D.eave<=D.deck || D.width/2<=D.walk+D.lowerWidth+D.upperWidth+.16 || D.lowerRises<2 || D.upperRises<=D.lowerRises) throw new Error('Incompatible deck, stair or roof dimensions');
boot(loadThree);
