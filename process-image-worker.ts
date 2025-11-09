import { Jimp } from "jimp";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";

const { parentPort, workerData } = require("worker_threads");

async function createDir(path: string) {
  try {
    await mkdir(path, { recursive: true });
  } catch (err) {
    console.error("Error creating directory:", err);
  }
}

async function processImage() {
  const fileName = workerData;

  try {
    const image = await Jimp.read(`./input-images/${fileName}`);

    const p = fileName.split(".")[0];

    const dirPath = path.resolve(`./multi-processor/${p}`);

    if (!existsSync(dirPath)) {
      createDir(dirPath);
    }

    const tasks = [
      {
        name: "thumbnail",
        operation: async () => {
          const cloned = image.clone();
          cloned.resize({ w: 200 });
          await cloned.write(
            path.join(dirPath, "thumbnail.jpg") as `${string}.${string}`
          );
        },
      },
      {
        name: "large",
        operation: async () => {
          const cloned = image.clone();
          cloned.resize({ w: 800 });
          await cloned.write(path.join(dirPath, "large.jpg") as `${string}.${string}`);
        },
      },
      {
        name: "medium",
        operation: async () => {
          const cloned = image.clone();
          cloned.resize({ w: 600 });
          await cloned.write(path.join(dirPath, "medium.jpg") as `${string}.${string}`);
        },
      },
      {
        name: "small",
        operation: async () => {
          const cloned = image.clone();
          cloned.resize({ w: 400 });
          await cloned.write(path.join(dirPath, "small.jpg") as `${string}.${string}`);
        },
      },
      {
        name: "grayscale",
        operation: async () => {
          const cloned = image.clone();
          cloned.greyscale();
          await cloned.write(
            path.join(dirPath, "thumbnail.jpg") as `${string}.${string}`
          );
        },
      },
    ];

    for (let task of tasks) {
      await task.operation();
    }

    return `${fileName} processed`;
  } catch (error) {
    console.log(error);
  }
}

const res = await processImage();

parentPort.postMessage(res);
