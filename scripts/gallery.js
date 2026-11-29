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
        
        for (imagePath of galleryImages) {
            let image = new Image();
            image.src = imagePath;
            image.classList.add("viewable");
            image.setAttribute("loading", "lazy");
            galleryImagesContainer.appendChild(image);
        }
    }
    loadGallery();
}
