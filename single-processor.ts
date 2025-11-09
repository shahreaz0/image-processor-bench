import { Jimp } from "jimp";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";

async function createDir(path: string) {
  try {
    await mkdir(path, { recursive: true });
  } catch (err) {
    console.error("Error creating directory:", err);
  }
}

async function processImage(fileName: string) {
  try {
    const image = await Jimp.read(`./input-images/${fileName}`);

    const p = fileName.split(".")[0];

    const dirPath = path.resolve(`./single-processor/${p}`);

    if (!existsSync(dirPath)) {
      await createDir(dirPath);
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

    const promises = [];
    for (let task of tasks) {
      promises.push(task.operation());
    }

    await Promise.allSettled(promises);

    return `${fileName} processed`;
  } catch (error) {
    console.log(error);
  }
}

async function main() {
  const files = await readdir(path.resolve("./input-images"));

  const jpgs = files.filter((file) => /^.*\.jpg$/i.test(file));

  const promises = [];

  console.time("single processor");

  for (let jpg of jpgs) {
    promises.push(processImage(jpg));
    // await processImage(jpg);
  }

  const res = await Promise.allSettled(promises);

  console.timeEnd("single processor");
}

main();
