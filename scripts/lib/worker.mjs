// Heavy build steps that run on their own cores: drawing PNGs and packing archives.
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

export const inWorker = (job, data) => new Promise((ok, no) => {
  new Worker(fileURLToPath(import.meta.url), { workerData: { job, data } }).once('message', ok).once('error', no);
});

const jobs = {
  /** [[path, svg]] -> [[path, png]] */
  async png(list) {
    const { default: sharp } = await import('sharp');
    sharp.concurrency(1);
    const out = [];
    for (let i = 0; i < list.length; i += 64) out.push(...await Promise.all(list.slice(i, i + 64).map(async ([p, svg]) => [p, await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer()])));
    return out;
  },
  /** PNGs are already compressed, so they are stored as they are. */
  async zip({ base, files }) {
    const { zipSync } = await import('fflate');
    const mtime = new Date(2026, 0, 1);
    return zipSync(Object.fromEntries(Object.keys(files).sort().map((f) => [`${base}/${f}`, [files[f], { mtime, level: f.endsWith('.png') ? 0 : 6 }]])));
  },
};
if (!isMainThread && jobs[workerData?.job]) parentPort.postMessage(await jobs[workerData.job](workerData.data));
