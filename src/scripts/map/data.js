import { url } from '../../data/url.ts';

const once = (load) => {
  let result;
  return () => (result ??= load());
};

async function get(file, how) {
  const response = await fetch(url(`/map/${file}`));
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response[how]();
}

const bytes = async (file) => new Uint8Array(await get(file, 'arrayBuffer'));

export const loadWorld = once(async () => {
  const [world, bin] = await Promise.all([get('world.json', 'json'), bytes('world.bin')]);
  return { world, bin, hero: bytes('hero.bin') };
});

export const loadLand = once(() => get('land.json', 'json'));

export const loadModel = (code) =>
  Promise.all([get(`models/${code}.json`, 'json'), bytes(`models/${code}.bin`)]);
