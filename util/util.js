import fs from "fs";
import Jimp from "jimp";
import axios from "axios";


// filterImageFromURL
// helper function to download, filter, and save the filtered image locally
// returns the absolute path to the local image
// INPUTS
//    inputURL: string - a publicly accessible url to an image file
// RETURNS
//    an absolute path to a filtered image locally saved file
 export async function filterImageFromURL(inputURL) {
  return new Promise(async (resolve, reject) => {
    try {
      const photo = await Jimp.read(inputURL);
      const outpath =
        "/tmp/filtered." + Math.floor(Math.random() * 2000) + ".jpg";
      await photo
        .resize(256, 256) // resize
        .quality(60) // set JPEG quality
        .greyscale() // set greyscale
        .write(outpath, (img) => {
          resolve(outpath);
        });
    } catch (error) {
      reject(error);
    }
  });
}

export async function filterImageFromURLSafe(inputURL) {
    try {
        // First, try the original provided function.
        return await filterImageFromURL(inputURL);
    } catch (primaryError) {
        console.warn(
            "Jimp.read() failed, falling back to Axios fetch. Reason:",
            primaryError.message
        );
        try {
            //Fetch manually with Axios if direct Jimp.read() fails (like in the test URL provided).
            const response = await axios.get(inputURL, {
                responseType: "arraybuffer",
                //Most probably Wikimedia assumed my request was from a scraping bot or automated downloader.
                //Let's look like a legit request from a browser.
                headers: {
                    "User-Agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                },
            });

            const imageBuffer = Buffer.from(response.data, "binary");
            const photo = await Jimp.read(imageBuffer);
            const outpath =
                "/tmp/filtered." + Math.floor(Math.random() * 2000) + ".jpg";

            await photo
                .resize(256, 256)
                .quality(60)
                .greyscale()
                .writeAsync(outpath);

            return outpath;
        } catch (secondaryError) {
            console.error("Well, both methods failed:", secondaryError.message);
            throw new Error("Failed to process image with either method.");
        }
    }
}

// deleteLocalFiles
// helper function to delete files on the local disk
// useful to cleanup after tasks
// INPUTS
//    files: Array<string> an array of absolute paths to files
 export async function deleteLocalFiles(files) {
  for (let file of files) {
    fs.unlinkSync(file);
  }
}
