import { readdir } from "node:fs/promises";
import path from "node:path";

import { Worker } from "node:worker_threads";

function imageProcessWorker(fileName: string) {
  return new Promise((resolve, reject) => {
    const worker = new Worker("./process-image-worker.ts", {
      workerData: fileName,
    });
    worker.on("message", resolve);
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
    });
  });
}

async function main() {
  const files = await readdir(path.resolve("./input-images"));

  const jpgs = files.filter((file) => /^.*\.jpg$/i.test(file));

  const promises = [];

  console.time("multi processor");

  for (let jpg of jpgs) {
    promises.push(imageProcessWorker(jpg));
  }

  const res = await Promise.allSettled(promises);

  console.timeEnd("multi processor");
}

main();
