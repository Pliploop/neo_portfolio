// Keep the original Markdown image, URL and title intact. Other readers ignore the comment.
export const defaults = { width: 100, radius: 0, shadow: 0, crop: 0, x: 50, y: 50, zoom: 100 };
export const ratios = ['', '1 / 1', '4 / 3', '16 / 9', '3 / 4', '2 / 3'];
const limits = { width: [10,100], radius: [0,64], shadow: [0,100], crop: [0,ratios.length-1],
  x: [0,100], y: [0,100], zoom: [100,300] };

export function decodePicture(value = '') {
  const settings = { ...defaults };
  for (const pair of value.split(' ')) {
    const [key, raw] = pair.split('=');
    const number = Number(raw);
    if (!Object.hasOwn(limits, key) || !Number.isInteger(number)) continue;
    const [min, max] = limits[key];
    if (number >= min && number <= max) settings[key] = number;
  }
  return settings;
}

export function pictureComment(settings) {
  const value = Object.keys(defaults).filter(key => settings[key] !== defaults[key])
    .map(key => key + '=' + settings[key]).join(' ');
  return value ? '<!--picture ' + value + '-->' : '';
}

export function picturePlugin() {
  function walk(node) {
    node.children?.forEach((child, index, siblings) => {
      if (child.type !== 'image' && child.type !== 'imageReference') return walk(child);
      const next = siblings[index + 1];
      const match = next?.type === 'html' && /^<!--picture ([a-z0-9= ]+)-->$/.exec(next.value);
      child.data = { ...child.data, hProperties: {
        'data-picture': match ? match[1] : '',
        'data-from': child.position.end.offset,
        'data-to': match ? next.position.end.offset : child.position.end.offset,
      } };
    });
  }
  return walk;
}

export function pictureStyle({ radius, shadow, width, crop, x, y, zoom }) {
  const focus = x + '% ' + y + '%';
  return {
    frame: {
      width: width === 100 && !crop ? 'fit-content' : width + '%',
      aspectRatio: ratios[crop] || undefined,
      borderRadius: radius + 'px',
      boxShadow: shadow ? '0 6px 18px rgb(0 0 0 / ' + shadow / 200 + ')' : undefined,
    },
    image: {
      width: '100%', height: crop ? '100%' : 'auto', objectFit: 'cover',
      objectPosition: focus, transformOrigin: focus, transform: 'scale(' + zoom / 100 + ')',
    },
  };
}
