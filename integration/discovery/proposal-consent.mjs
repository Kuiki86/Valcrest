// Server-only canonical byte binding for the redacted public proposal.
import {createHash,timingSafeEqual} from 'node:crypto';
export function publicPayloadDigest(payload){
 return createHash('sha256').update(JSON.stringify(payload),'utf8').digest('hex');
}
export function verifyPublicPreview(digest,payload){
 return typeof digest==='string'&&/^[a-f0-9]{64}$/.test(digest)&&timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(publicPayloadDigest(payload),'hex'));
}
