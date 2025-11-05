import express from "express";
import {filterImageFromURL, deleteLocalFiles, filterImageFromURLSafe} from "../../util/util.js";


const router = express.Router();

// GET /filteredimage?image_url={{URL}}
router.get( "/filteredimage", async ( req, res ) => {
    const { image_url } = req.query;
    if (!image_url) {
        return res.status(400).send({ message: "Image URL is required" });
    }

    try {
        ////////////////////////////////////////////////
        //STUDENT NOTE: I had to use a fallback function that is wrapper around the original helper
        //function, as the helper function provided failed to process the test URL provided, see util.js.
        ///////////////////////////////////////////////
        let filteredImagePath = await filterImageFromURLSafe(image_url);
        res.sendFile(filteredImagePath, {}, (error) => {
            if (error) {
                console.error("Error sending file:", error);
                res.status(500).send({ message: "Error sending filtered image" });
            }

            deleteLocalFiles([filteredImagePath]);
        })

    } catch (error) {
        console.error("Error processing image:", error);

        res.status(500).send({ message: "An unexpected error occurred while processing image" });
    }
});

export default router;
