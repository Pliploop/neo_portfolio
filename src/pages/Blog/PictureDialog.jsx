import React, { useEffect, useRef, useState } from 'react';
import { defaults, pictureStyle, ratios } from './picture';

export default function PictureDialog({ picture, apply, cancel }) {
  const dialog = useRef(null);
  const [settings, setSettings] = useState(picture.settings);
  const style = pictureStyle(settings);
  const [naturalRatio, setNaturalRatio] = useState(1);
  const ratio = settings.crop ? ratios[settings.crop] : String(naturalRatio);
  const frame = {
    ...style.frame,
    aspectRatio: ratio,
    width: `min(${settings.width}%, calc((32svh - 2rem) * ${ratio}))`,
  };
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  function slider(key, name, min = 0, max = 100) {
    return <label className="meta grid gap-1">
      <span>{name} <span className="float-right text-accent-ink">{settings[key]}{key === 'radius' ? 'px' : '%'}</span></span>
      <input type="range" min={min} max={max} value={settings[key]} aria-label={name}
        onChange={e => setSettings({ ...settings, [key]: Number(e.target.value) })} />
    </label>;
  }

  return <dialog ref={dialog} onCancel={cancel} aria-label="Edit image"
    className="picture-dialog bg-paper text-ink border rule p-5 sm:p-7">
    <div className="flex justify-between items-center">
      <h2 className="heading text-2xl">Edit image</h2>
      <button className="meta link" onClick={() => setSettings(defaults)}>Reset</button>
    </div>
    <div className="picture-stage my-5">
      <span className="blog-picture" style={frame}>
        <img style={{ ...style.image, height: '100%' }} src={picture.url} alt={picture.alt}
          onLoad={({ target }) => setNaturalRatio(target.naturalWidth / target.naturalHeight)} />
      </span>
    </div>
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <label className="meta flex items-center gap-2">Crop
        <select className="bg-paper border rule rounded p-1 min-w-0 grow" value={settings.crop}
          onChange={e => setSettings({ ...settings, crop: Number(e.target.value) })}>
          {ratios.map((ratio, i) => <option key={i} value={i}>{ratio.replace(' / ', ':') || 'Original'}</option>)}
        </select>
      </label>
      {slider('zoom', 'Zoom', 100, 300)}
      {slider('x', 'Horizontal focus')}
      {slider('y', 'Vertical focus')}
      {slider('radius', 'Corners', 0, 64)}
      {slider('shadow', 'Shadow')}
      {slider('width', 'Width', 10)}
    </div>
    <div className="flex justify-end gap-4 mt-6">
      <button className="link meta" onClick={cancel}>Cancel</button>
      <button className="pill pill-solid" onClick={() => apply(settings)}>Apply</button>
    </div>
  </dialog>;
}
