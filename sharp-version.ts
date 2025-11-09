import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";

async function processImage(fileName: string) {
  const inputPath = `./input-images/${fileName}`;
  const p = fileName.split(".")[0];
  const dirPath = path.resolve(`./sharp-version/${p}`);

  if (!existsSync(dirPath)) await mkdir(dirPath, { recursive: true });

  const buffer = await sharp(inputPath).toBuffer();

  const tasks = [
    sharp(buffer).resize(200).toFile(`${dirPath}/thumbnail.jpg`),
    sharp(buffer).resize(800).toFile(`${dirPath}/large.jpg`),
    sharp(buffer).resize(600).toFile(`${dirPath}/medium.jpg`),
    sharp(buffer).resize(400).toFile(`${dirPath}/small.jpg`),
    sharp(buffer).grayscale().toFile(`${dirPath}/grayscale.jpg`),
  ];

  await Promise.allSettled(tasks);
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
