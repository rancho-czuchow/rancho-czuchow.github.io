function getCookie(name) {
    const cookie = document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith(`${name}=`));

    return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

function setCookie(name, value, maxAge) {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}
let themeURLS = {
    light: "/styles/themes/light.css",
    dark: "/styles/themes/dark.css",
    green: "/styles/themes/green.css",
};
let themeURLOrder = ["light", "dark", "green"];
let selectedTheme = null;
async function setTheme() {
    let themeStyleSheet = document.querySelector(".theme-style-sheet");
    if (selectedTheme) {
        setCookie("theme", selectedTheme, 307584000);
    } else {
        selectedTheme = "dark";
        let savedTheme = getCookie("theme");
        if (savedTheme) {
            selectedTheme = savedTheme;
        } else {
            if (window.matchMedia("(prefers-color-scheme: light)").matches) {
                selectedTheme = "light";
            }
        }
    }
    themeStyleSheet.href = themeURLS[selectedTheme];
}
setTheme();
let mainToolbarThemeButton = document.querySelector(
    ".main-toolbar .main-toolbar-button.theme",
);
function toggleTheme() {
    selectedTheme =
        themeURLOrder[themeURLOrder.indexOf(selectedTheme) + 1] ||
        themeURLOrder[0];
    setTheme();
}
mainToolbarThemeButton.addEventListener("click", toggleTheme);

let backgroundImagesCache = [];
async function loadImages(imageList, imagePathPrefix) {
    const promises = imageList.map((imagePath) => {
        const imageLoader = new Image();
        backgroundImagesCache.push(imageLoader);
        return new Promise((resolve) => {
            imageLoader.onload = () => resolve(imagePathPrefix + imagePath);
            imageLoader.onerror = () => resolve(null);
            imageLoader.src = imagePathPrefix + imagePath;
        });
    });

    const results = await Promise.all(promises);

    return results.filter((imagePath) => imagePath !== null);
}

let mainBackground = document.querySelector(".main-background");

if (mainBackground) {
    async function animateMainBackground() {
        const IMAGES_JSON = await fetch("/configs/background-images.json");
        if (!IMAGES_JSON.ok) {
            return;
        }
        const IMAGES = await IMAGES_JSON.json();
        if (!IMAGES) {
            return;
        }
        const IMAGE_CHANGE_COOLDOWN = IMAGES.imageChangeCooldown;
        if (!IMAGE_CHANGE_COOLDOWN) {
            return;
        }
        const IMAGE_PATH_PREFIX = "/images/main-background-images/";

        let pcImages = await loadImages(IMAGES.pc, IMAGE_PATH_PREFIX);
        let mobileImages = await loadImages(IMAGES.mobile, IMAGE_PATH_PREFIX);

        let background = {
            pc: null,
            mobile: null,
        };
        let lastBackground = {
            pc: null,
            mobile: null,
        };
        async function changeBackground(animated) {
            mainBackground.style.setProperty(
                "--pc-image",
                `url("${background.pc}")`,
            );
            mainBackground.style.setProperty(
                "--mobile-image",
                `url("${background.mobile}")`,
            );
            mainBackground.style.setProperty(
                "--last-pc-image",
                `url("${lastBackground.pc}")`,
            );
            mainBackground.style.setProperty(
                "--last-mobile-image",
                `url("${lastBackground.mobile}")`,
            );
            if (animated) {
                let animationDuration = parseFloat(
                    getComputedStyle(mainBackground).getPropertyValue(
                        "--animation-duration",
                    ),
                );
                mainBackground.classList.add("animated");
                let ended = await new Promise((resolve) => {
                    setTimeout(() => {
                        mainBackground.classList.remove("animated");
                        resolve();
                    }, animationDuration);
                });
            }
        }

        function randomizeBackground() {
            const RANDOM = Math.random();
            lastBackground = { ...background };
            background.pc = pcImages[Math.floor(RANDOM * pcImages.length)];
            background.mobile =
                mobileImages[Math.floor(RANDOM * mobileImages.length)];
        }
        randomizeBackground();
        changeBackground(false);
        setInterval(() => {
            randomizeBackground();
            changeBackground(true);
        }, IMAGE_CHANGE_COOLDOWN);
    }
    animateMainBackground();
}
function toggleDocumentTopic(topic) {
    if (topic.classList.contains("hidden")) {
        topic.classList.remove("hidden");
    } else {
        topic.classList.add("hidden");
    }
}
document.querySelectorAll(".topic.collapsible").forEach((topic) => {
    let header = topic.querySelector("h1");
    header.addEventListener("click", () => {
        toggleDocumentTopic(topic);
    });
});

let createViewableImage;
function imageViewing() {
    let viewingBox = document.createElement("div");
    viewingBox.classList.add("image-viewing");

    let imageView = document.createElement("img");

    let bottomActions = document.createElement("div");
    bottomActions.classList.add("bottom-actions");

    let hideButton = document.createElement("button");
    hideButton.classList.add("hide");
    hideButton.innerText = "⨉";

    let leftImageNav = document.createElement("button");
    leftImageNav.classList.add("image-nav", "left");
    leftImageNav.innerText = "<";

    let rightImageNav = document.createElement("button");
    rightImageNav.classList.add("image-nav", "right");
    rightImageNav.innerText = ">";

    bottomActions.appendChild(leftImageNav);
    bottomActions.appendChild(hideButton);
    bottomActions.appendChild(rightImageNav);

    viewingBox.appendChild(imageView);
    viewingBox.appendChild(bottomActions);

    document.body.appendChild(viewingBox);
    

    let currentImage;

    function stopViewing() {
        currentImage = null;
        viewingBox.classList.remove("viewing");
        imageView.src = "";
    }
    function view(image) {
        currentImage = image;
        imageView.src = image.src;
        viewingBox.classList.add("viewing");
    }
    function changeImage(button) {
        let viewableImages = [...document.querySelectorAll("img.viewable")];
        let currentIndex = viewableImages.indexOf(currentImage);
        let nextIndex =
            currentIndex +
            1 -
            2 * ((button.classList.contains("left") && 1) || 0);
        if (viewableImages.length - 1 < nextIndex) {
            nextIndex = 0;
        } else if (0 > nextIndex) {
            nextIndex = viewableImages.length - 1;
        }
        view(viewableImages[nextIndex]);
    }
    viewingBox.addEventListener("click", (event) => {
        if (event.target == event.currentTarget) stopViewing();
    });
    viewingBox.querySelectorAll("button.hide").forEach((button) => {
        button.addEventListener("click", (event) => {
            if (event.target == event.currentTarget) {
                stopViewing();
            }
        });
    });
    document.querySelectorAll("img.viewable").forEach((image) => {
        image.addEventListener("click", () => {
            view(image);
        });
    });
    [leftImageNav, rightImageNav].forEach((button) => {
        button.addEventListener("click", (event) => {
            changeImage(button);
        });
    });
    createViewableImage = function () {
        let image = new Image();
        image.classList.add("viewable");
        image.addEventListener("click", () => {
            view(image);
        });
        return image;
    };
}

imageViewing();
