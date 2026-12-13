// The index works as plain HTML. On larger screens, follow the reader down the page.
const sections = [...document.querySelectorAll('main > section')];
const links = [...document.querySelectorAll('nav a')];
let active, queued = false;
function updateSection() {
  queued = false;
  const section = sections.findLast(item=>item.getBoundingClientRect().top < window.innerHeight * .3) || sections[0];
  if (section === active) return;
  active = section;
  for (const link of links) {
    if (link.hash === '#' + section.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
function scheduleUpdate() {
  if (!queued) requestAnimationFrame(updateSection);
  queued = true;
}
addEventListener('scroll',scheduleUpdate,{passive:true});
addEventListener('resize',scheduleUpdate);
addEventListener('load',scheduleUpdate);
updateSection();
