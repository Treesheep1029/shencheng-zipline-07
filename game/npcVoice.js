// These panels keep the displayed line in a text node. Read only the dialogue
// slots, never button labels, unopened branches, arbitrary HTML or HUD counters.
import {hasTakes,findTake} from './castAudio';

const panels = [
  '.pgAnnouncer h3', '.lsLead p', '.lsSay p', '.partIntro p', '.dsAirline>span',
  '.vicQuote p', '.vicOutro', '.d17script article p', '.d17sheet blockquote', '.d17end article p',
  '.soTalk>p', '.soWon p', '.htSpeech p', '.htReceipt>p', '.htJournalText>p',
  '.ysTalk p', '.ysReceipt p', '.ysText span', '.ysArchive', '.bagRoute p', '.bagNote p', '.bagObject p',
  '.yTale .yLine', '.mtLetter p', '.ticketHalf>p', '.pwSheet>p', '.airNote>p', '.sqCopy>p',
  '.pfNote>div>p', '.pfScript:not(.pfAway)>p', '.pfFarewell article p',
  '.dsReport p', '.postLetter>p', '.letterPeek>p', '.clubFoot p', '.mvTicket article>p',
  '#twQuote', '#iaLetter', '.skyStamp~.postTail p'
].join(',');
const hudLines = '#tcTip, .yWhisper>span, .v08Ink>p, .v08Ink>i';

function lookup(node) {
  // Several layouts prepend the signature or receipt heading in a child tag.
  let text = Array.from(node.childNodes).filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
  if (!text) return;
  if (node.id === 'tcTip') text = text.replace(/^叮\s*·\s*/, '');
  if (node.id === 'iaLetter' || node.id === 'twQuote' || node.closest('.sqCopy,.letterPeek')) {
    text = text.replace(/^“(.*)”$/, '$1');
  }
  if (node.closest('.bagRoute')) text = text.replace(/^「(.*)」$/, '$1');
  const speaker = node.closest('.htReceipt') ? node.querySelector('b')?.textContent : '';
  const clip = findTake(text, speaker);
  // The story player owns the other letters on the same results screen.
  if (node.closest('.letterPeek') && !/^(cycle_receipt|mural|airpost|wind)/.test(clip?.id)) return;
  return clip;
}

export function watchNPC(g) {
  if (!hasTakes || typeof MutationObserver === 'undefined') return;
  const layer = document.getElementById('layer'), hud = document.getElementById('hud');
  if (!layer || !hud) return;
  let key = '', current, timer, frame;
  const sound = g.sound;
  function cancel() {
    clearTimeout(timer);
    if (current && (!sound.archivePlaying || sound.status().archive?.take === current.id)) sound.stopVoice('panel');
    current = null;
    key = '';
  }
  function scan() {
    frame = 0;
    const cues = [], overlay = !layer.hidden;
    const nodes = overlay ? layer.querySelectorAll(panels) : hud.hidden ? [] : hud.querySelectorAll(hudLines);
    for (const node of nodes) {
      const clip = lookup(node);
      if (!clip || node.closest('[hidden]') || !node.getClientRects().length || cues.includes(clip)) continue;
      cues.push(clip);
    }
    const id = cues.map(c => c.id).join('/');
    if (key === id) return;
    cancel();
    if (!cues.length) return;
    key = id;
    // A signed letter page can contain several speech bubbles. Advance only
    // while still on that page, and never override a newly started voice.
    function next(i) {
      if (id !== key || !sound.hasVoice) return;
      if (i && sound.archivePlaying) {
        if (sound.status().archive?.take === current.id) timer = setTimeout(() => next(i), 120);
        return;
      }
      current = cues[i];
      const seconds = sound.cue(current.text, current.who);
      if (seconds && i+1 < cues.length) timer = setTimeout(() => next(i+1), 1000*seconds + 160);
    }
    next(0);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(scan);
  }
  // Layer contents are rebuilt on navigation. Ignore live clock and score text.
  const observer = new MutationObserver(records => {
    // 云海线 mounts its HUD lazily, possibly in the same DOM batch as a panel close.
    if (records.some(r => r.target === hud && r.type === 'childList')) attachCloud();
    for (const r of records) {
      if (r.type === 'attributes') {
        if ((r.oldValue !== null) !== r.target.hidden) return schedule();
      } else if (r.target === layer || r.target.matches?.(panels+','+hudLines) ||
                 Array.from(r.addedNodes).some(n => n.nodeType === 1 && n.namespaceURI !== 'http://www.w3.org/2000/svg')) {
        return schedule();
      }
    }
  });
  const visibility = {attributes:true,attributeOldValue:true,attributeFilter:['hidden']};
  const contents = {childList:true,subtree:true};
  function attachCloud() {
    const wrap = document.getElementById('yunHud');
    const whisper = wrap?.querySelector('.yWhisper');
    if (whisper) {
      observer.observe(wrap,visibility);
      observer.observe(whisper,{...visibility,...contents});
      schedule();
    }
  }
  observer.observe(layer,{...visibility,...contents});
  observer.observe(hud,{...visibility,childList:true});
  for (const id of ['v08Post','tcTip','street17']) {
    const el = document.getElementById(id);
    if (el) observer.observe(el,id === 'street17' ? visibility : {...visibility,...contents});
  }
  attachCloud();
  schedule();
  return () => {observer.disconnect();cancelAnimationFrame(frame);cancel()};
}
