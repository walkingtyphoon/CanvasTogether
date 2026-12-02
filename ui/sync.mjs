// The transport is injected: tests exercise this without pretending to be Codex.
export class CanvasSync {
 constructor(transport,{onDocument=()=>{},onStatus=()=>{}}={}){this.transport=transport;this.onDocument=onDocument;this.onStatus=onStatus;this.current=null;this.pending=null;this.running=null;this.blocked=null}
 bind(envelope){this.current=envelope;this.onDocument(envelope.document);this.onStatus('saved')}
 queue(snapshot){this.pending=structuredClone(snapshot);this.onStatus('dirty')}
 async flush(){if(this.blocked)throw this.blocked;if(this.running)return this.running;this.running=(async()=>{while(this.pending){const snapshot=this.pending;this.pending=null;try{const next=await this.transport.save(this.current,snapshot);this.current=next;if(!this.pending)this.onStatus('saved')}catch(error){this.pending??=snapshot;this.blocked=error;this.onStatus('blocked',error);throw error}}})();try{await this.running}finally{this.running=null}}
 async poll(){if(!this.current||this.pending||this.running||this.blocked)return;const before=this.current;const next=await this.transport.read(before);if(this.current!==before||this.pending||this.running||this.blocked)return;if(next.contentHash!==before.contentHash){this.current=next;this.onDocument(next.document);this.onStatus('saved')}}
 async reload(){if(this.running)await this.running.catch(()=>{});const latest=await this.transport.read(this.current);this.pending=null;this.blocked=null;this.bind(latest)}
 async submit(annotations){await this.flush();if(!this.current)throw Error('Open a project first');await this.transport.send(this.current,annotations)}
}
