import {clips} from './audio-data.js';
import {byId} from './data.js';

const common = {
 serveur:'Qu’est-ce que tu veux manger ?', vegetarien:'Je ne mange pas de viande.',
 voudrais:'Je voudrais', avec:'avec', et:'et'
};
let context, loading, source, revision = 0;

export function stopAudio() {
 revision++;
 source?.stop();
 source = undefined;
 window.speechSynthesis?.cancel();
}

export async function playAudio(ids) {
 stopAudio();
 const request = revision;
 try {
  const Audio = window.AudioContext ?? window.webkitAudioContext;
  context ??= new Audio();
  await context.resume();
  loading ??= fetch(new URL('assets/voix.m4a',import.meta.url))
   .then(response => {
    if (!response.ok) throw new Error('Audio indisponible');
    return response.arrayBuffer();
   }).then(buffer => context.decodeAudioData(buffer));
  const audio = await loading;
  for (const id of ids) {
   if (request!==revision) return;
   const [offset,duration] = clips[id];
   const clip = context.createBufferSource();
   source = clip;
   clip.buffer = audio;
   clip.connect(context.destination);
   await new Promise(resolve => {
    clip.onended = resolve;
    clip.start(0,offset,duration);
   });
   if (source===clip) source = undefined;
  }
 } catch {
  if (request!==revision || !window.speechSynthesis) return;
  const utterance = new SpeechSynthesisUtterance(ids.map(id => common[id] ?? byId[id].phrase).join(' '));
  utterance.lang = 'fr-FR';
  utterance.rate = .85;
  window.speechSynthesis.speak(utterance);
 }
}
