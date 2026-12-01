// The iPhone Shortcut owns the local-network upload and read-back verification.
// A completed share sheet is only a handoff, never proof of a device update.
export const X3_HANDOFF_MESSAGE='Shared with iPhone. Wait for the Update X3 Shortcut to verify the file on your reader.';
export async function shareBMPToX3(blob,platform=navigator){
 if(blob.type!=='image/bmp')throw Error('Select one BMP page to send to X3.');
 const file=new File([blob],'sleep.bmp',{type:'image/bmp'});
 if(!platform.canShare?.({files:[file]}))throw Error('This browser cannot share BMP files. Open the app in Safari on your iPhone, or save the BMP and share it from Files.');
 await platform.share({files:[file]});
 return {status:'handed-off'};
}
