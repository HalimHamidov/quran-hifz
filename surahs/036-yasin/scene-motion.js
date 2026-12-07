// The still underneath never moves. A feathered region borrows its pixels from the decoded photo.
export function animateScene(figure, finished) {
  const frame = figure.querySelector('.scene-frame');
  const effect = figure.dataset.effect;
  const layer = document.createElement('span');
  layer.className = 'scene-motion';
  layer.style.backgroundImage = 'url("' + frame.querySelector('img').src + '")';
  const effects = {
    water: ['ellipse 62% 25% at 52% 80%', 'translate(0.35%, -0.3%) scaleX(1.007)'],
    boat:  ['ellipse 49% 41% at 51% 58%', 'rotate(-0.45deg) translateY(-0.38%)'],
    leaves:['ellipse 52% 36% at 53% 32%', 'rotate(0.45deg) translateX(0.32%)'],
    cloud: ['ellipse 53% 28% at 52% 23%', 'translateX(0.75%)'],
    light: ['ellipse 46% 38% at 50% 49%', 'scale(1.009)']
  };
  const [mask, movement] = effects[effect];
  layer.style.maskImage = 'radial-gradient(' + mask + ', black 44%, transparent 98%)';
  frame.append(layer);
  const animation = layer.animate([
    {transform:'none', filter:'brightness(1)'},
    {transform:movement, filter:'brightness(1.025)'},
    {transform:'none', filter:'brightness(1)'}
  ], {duration:4200, iterations:2, easing:'ease-in-out'});
  animation.onfinish = finished;
  return () => { animation.onfinish = null; animation.cancel(); layer.remove(); };
}
