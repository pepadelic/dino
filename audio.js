/* Fixed, generated recordings: no browser speech synthesis or runtime TTS service. */
const narratorAudio=new Audio();narratorAudio.preload='auto';narratorAudio.id='narrator-audio';narratorAudio.hidden=true;document.body.appendChild(narratorAudio);
let audioGeneration=0,audioCancel=null,narrationActive=false,narrationText='';
function audioKey(text,lang='cs-CZ'){return lang+'|'+String(text).trim().replace(/\s+/g,' ');}
function syncVoiceUI(){document.querySelectorAll('.choice[data-action="answer"]').forEach(el=>el.classList.toggle('is-reading-option',narrationActive&&el.getAttribute('aria-label')===narrationText));document.querySelectorAll('[data-action="read"]').forEach(el=>{el.classList.toggle('is-speaking',narrationActive);el.setAttribute('aria-pressed',String(narrationActive));});document.querySelectorAll('[data-action="stop-voice"]').forEach(el=>el.hidden=!narrationActive);document.querySelectorAll('.voice-status').forEach(el=>{el.textContent=narrationActive?'Kora právě vypráví…':'';});}
function stopSound(){audioGeneration++;narrationActive=false;narratorAudio.pause();narratorAudio.onended=null;narratorAudio.onerror=null;if(audioCancel){const cancel=audioCancel;audioCancel=null;cancel(false);}syncVoiceUI();}
async function playNarration(parts,lang='cs-CZ',force=false){if(!state.sound&&!force)return false;stopSound();const token=audioGeneration;const list=(Array.isArray(parts)?parts:[parts]).filter(Boolean);if(!list.length)return false;narrationActive=true;syncVoiceUI();
 for(const part of list){if(token!==audioGeneration)return false;const text=typeof part==='string'?part:part.text,clipLang=typeof part==='string'?lang:part.lang||lang;const src=AUDIO_SOURCES[audioKey(text,clipLang)];if(!src){console.warn('Missing narration clip',audioKey(text,clipLang));stopSound();toast('Tahle nahrávka se ještě nenačetla. Zkus znovu tlačítko Poslechnout.');return false;}
  narrationText=text;syncVoiceUI();const ok=await new Promise(resolve=>{let settled=false;const finish=value=>{if(settled)return;settled=true;audioCancel=null;resolve(value);};audioCancel=()=>finish(false);narratorAudio.onended=()=>finish(true);narratorAudio.onerror=()=>finish(false);narratorAudio.src=src;narratorAudio.playbackRate=1;try{const play=narratorAudio.play();if(play&&play.catch)play.catch(()=>finish(false));}catch{finish(false);}});
  if(token!==audioGeneration)return false;if(!ok){stopSound();toast('Ťukni na Poslechnout. Pokud je vypnutý zvuk telefonu, zapni ho.');return false;}
 }
 if(token===audioGeneration){narrationActive=false;narratorAudio.onended=null;narratorAudio.onerror=null;syncVoiceUI();}return true;
}
function speak(text,lang='cs-CZ',force=false){return playNarration([text],lang,force);}
function narrate(){if(view==='tool-reward')return playNarration(toolRewardNarration(),'cs-CZ',true);if(view==='task')return playTaskVoice(true);if(view==='reward')return playNarration(rewardNarration(),'cs-CZ',true);return speak(NARRATION[view]||NARRATION.map,'cs-CZ',true);}
