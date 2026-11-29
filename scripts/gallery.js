let galleryImagesContainer = document.querySelector(
    ".document-section .body .topic.gallery",
);

if (galleryImagesContainer) {
    async function loadGallery() {
        const IMAGES_JSON = await fetch("/configs/gallery-images.json");
        if (!IMAGES_JSON.ok) {
            return;
        }
        const IMAGES = await IMAGES_JSON.json();
        if (!IMAGES) {
            return;
        }
        const IMAGE_PATH_PREFIX = "/images/gallery/";

        let galleryImages = await loadImages(IMAGES, IMAGE_PATH_PREFIX);
        galleryImages.reverse();
        
        for (let imagePath of galleryImages) {
            let image = createViewableImage();
            image.setAttribute("loading", "lazy");
            image.src = imagePath;
            galleryImagesContainer.appendChild(image);
        }
    }
    loadGallery();
}
