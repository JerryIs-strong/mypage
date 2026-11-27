const mainWrapper = document.getElementById("main");
LinkBtnNum = 1;
let lastScrollTop = 0;
const nav = document.getElementById('nav-toolbar');
const musicBar = document.getElementById('share');

function updateMusicBarVisibility(event) {
    const rootScroller = document.scrollingElement || document.documentElement;
    const scrollContainer = event?.target === document || event?.target === document.documentElement || event?.target === document.body
        ? rootScroller
        : mainWrapper;
    const remainingScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight - scrollContainer.scrollTop;
    const isAtBottom = remainingScroll <= 32;
    musicBar.classList.toggle('is-hidden', isAtBottom);
}

mainWrapper.addEventListener('scroll', updateMusicBarVisibility, { passive: true });
document.addEventListener('scroll', updateMusicBarVisibility, { capture: true, passive: true });
window.addEventListener('resize', updateMusicBarVisibility);
updateMusicBarVisibility();

document.addEventListener('DOMContentLoaded', () => {
    const { profile, SEO, links, display } = setting;
    const { music } = display.share;
    const titlesetting = setting.display.title;
    Profile(profile, music, display, SEO, titlesetting);
    Links(links);

    if (!display.blur) {
        document.body.style.setProperty('--global-blur', 'blur(0)');
    } else {
        document.body.style.setProperty('--global-blur', 'blur(50px)');
    }

    document.documentElement.setAttribute('theme', display.theme || 'classic');

    const preloader = document.getElementById('preloader');
    const loaderPercentText = document.getElementById('loader-percent');
    const loaderBarFill = document.getElementById('loader-bar-fill');

    let loaderProgress = 6;
    let loaderInterval = null;

    const updateLoaderUI = () => {
        loaderProgress = Math.min(100, loaderProgress + Math.floor(Math.random() * 18) + 7);
        loaderPercentText.textContent = `${loaderProgress}%`;
        loaderBarFill.style.width = `${loaderProgress}%`;
    };

    loaderInterval = setInterval(updateLoaderUI, 250);

    setTimeout(() => {
        if (loaderInterval) {
            clearInterval(loaderInterval);
        }
        loaderPercentText.textContent = '100%';
        loaderBarFill.style.width = '100%';
        preloader.classList.add('preloader--hidden');
        setTimeout(() => {
            preloader.remove();
        }, 700);
    }, 1800);

    const pages = document.querySelectorAll('.page');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const pageName = entry.target.getAttribute('p-name');
                    if (pageName) {
                        document.title = `${pageName} | ${setting.profile.website_name}`;
                    }
                }
            });
        },
        {
            root: mainWrapper,
            threshold: [0.3],
        }
    );

    pages.forEach((page) => observer.observe(page));
});

function createLink(icon, target, url, linkName, onclick) {
    const LinkBtnWrapper = document.createElement('a');

    LinkBtnWrapper.id = `link_${LinkBtnNum++}`;
    LinkBtnWrapper.target = target;
    LinkBtnWrapper.title = linkName;

    if (url != false) {
        LinkBtnWrapper.href = url;
    }

    if (onclick) {
        LinkBtnWrapper.onclick = (e) => {
            e.preventDefault();
            new Function(onclick)();
        };
    }

    const LinkInfoTab = document.createElement('div');
    const LinkIconBox = document.createElement('span');
    const LinkBtnIcon = document.createElement('i');
    const LinkBtnTitle = document.createElement('div');
    LinkInfoTab.className = 'link-info-tab';
    LinkIconBox.className = 'link-icon-box';
    LinkBtnWrapper.className = 'link-btn-box';

    LinkBtnTitle.innerText = linkName;
    LinkBtnTitle.className = 'link-title';
    LinkIconBox.appendChild(LinkBtnIcon);
    LinkInfoTab.appendChild(LinkIconBox);
    LinkInfoTab.appendChild(LinkBtnTitle);
    LinkBtnWrapper.appendChild(LinkInfoTab);

    if (icon.type === "fontawesome") {
        LinkBtnIcon.className = `link-icon ${icon.fontawesome}`;
    } else if (icon.type === "auto") {
        if (icon.fontawesome) {
            LinkBtnIcon.className = `link-icon ${icon.fontawesome}`;
        } else {
            LinkBtnIcon.className = "link-icon-text";
            LinkBtnIcon.innerText = linkName.charAt(0).toUpperCase()
        }
    }

    LinkBtnWrapper.setAttribute('l-name', linkName);
    return LinkBtnWrapper;
}

function greetUser(greet) {
    const currentHour = new Date().getHours();
    const greetings = {
        morning: greet.morning || "Good morning!",
        afternoon: greet.afternoon || "Good afternoon!",
        evening: greet.evening || "Good evening!",
        night: greet.night || "Good night!"
    };

    if (currentHour >= 0 && currentHour < 12) {
        return greetings.morning;
    } else if (currentHour >= 12 && currentHour < 18) {
        return greetings.afternoon;
    } else if (currentHour >= 18 && currentHour < 21) {
        return greetings.evening;
    } else {
        return greetings.night;
    }
}

function Profile(profile, music, display, SEO, titlesetting) {
    const { icon, favicon, tags } = profile;
    const { background, nav } = display;
    const { language, description, google_verification } = SEO;
    const { music_data: musicSetting } = music;

    /* Basic HTML Elements */
    document.documentElement.lang = language || 'en';
    document.title = profile.website_name;
    document.getElementById('title').innerText = titlesetting.method === "greeting" ? greetUser(titlesetting.advanced_setting) : `HEY! ${profile.name}`;
    document.getElementById('description').innerText = profile.subtitle;
    ProfileTags(tags);

    /* Meta Tags */
    document.querySelector('meta[name="description"]')?.setAttribute('content', description || 'Powered by JerryIs-strong/Arona');
    document.querySelector('meta[name="google-site-verification"]')?.setAttribute('content', google_verification || '');
    if (favicon.default) {
        document.querySelector("link[rel='shortcut icon']").href = favicon.default;
        document.querySelector("link[rel='apple-touch-icon']").href = favicon.default;
    }

    Music(music, musicSetting);
    Background(background.url);
    HolderIcon(icon);
    NavLink(nav);
}

function ProfileTags(tags = []) {
    const tagsElement = document.getElementById('profile-tags');
    const validTags = Array.isArray(tags)
        ? tags.filter((tag) => typeof tag === 'string' || (tag && typeof tag.name === 'string'))
        : [];

    if (!tagsElement || validTags.length === 0) {
        tagsElement?.remove();
        return;
    }

    validTags.forEach((tag) => {
        const tagName = typeof tag === 'string' ? tag.trim() : tag.name.trim();
        if (!tagName) return;

        const tagElement = document.createElement('span');
        tagElement.className = 'profile-tag';
        tagElement.setAttribute('role', 'listitem');

        const iconName = typeof tag === 'object' && typeof tag.icon === 'string' && tag.icon.trim()
            ? tag.icon.trim()
            : 'tag';
        const iconElement = document.createElement('span');
        iconElement.className = 'material-symbols-outlined profile-tag-icon';
        iconElement.setAttribute('aria-hidden', 'true');
        iconElement.textContent = iconName;
        tagElement.appendChild(iconElement);

        const nameElement = document.createElement('span');
        nameElement.textContent = tagName;
        tagElement.appendChild(nameElement);
        tagsElement.appendChild(tagElement);
    });

    if (tagsElement.childElementCount === 0) {
        tagsElement.remove();
        return;
    }

    tagsElement.setAttribute('role', 'list');
}

function Music(music, musicSetting) {
    const musicElement = document.getElementById('MusicName');
    if (music.enable) {
        const musicNumber = Object.keys(musicSetting).length;
        const musicRandom = Math.floor(Math.random() * musicNumber);
        const musicKey = musicSetting[musicRandom];
        musicElement.innerText = musicKey.name;
        musicElement.href = musicKey.url;
        if (musicKey.album || musicKey.artist) {
            if (musicKey.album.length > 0) {
                var musicKeyName = `${musicKey.name} - ${musicKey.artist} • ${musicKey.album}`;
            } else {
                var musicKeyName = `${musicKey.name} - ${musicKey.artist}`;
            }
        }
        musicElement.innerText = musicKeyName;
        musicElement.title = musicKeyName;
        const currentMusic = {
            name: musicKey.name,
            artist: musicKey.artist
        }
        sessionStorage.setItem('current-music', JSON.stringify(currentMusic));
    } else {
        debug("Music function is disabled", "info")
        document.getElementById('music').remove();
    }
}

function NavLink(links) {
    const navElement = document.getElementById("nav");
    const pages = document.querySelectorAll('.page');

    pages.forEach((page) => {
        const pageName = page.getAttribute('p-name');
        
        const navLinkWrapper = document.createElement("div");
        navLinkWrapper.classList.add('nav-item');
        navLinkWrapper.innerText = pageName;

        const navLinkIcon = document.createElement("span");
        navLinkIcon.classList.add('material-symbols-outlined', 'nav-icon');
        navLinkIcon.innerText = links.custome_page_icon[pageName] || '';
        navLinkWrapper.appendChild(navLinkIcon);

        navLinkWrapper.onclick = () => navigateTo(pageName);
        navElement.appendChild(navLinkWrapper);
    });

    Object.entries(links.external_link).forEach(([linkDB, link]) => {
        const navElinkWrapper = document.createElement("div");
        navElinkWrapper.classList.add('nav-item', 'nav-elink');

        navElinkWrapper.innerText = link.name.includes("I: ") 
            ? link.name.split("I: ")[1] 
            : `${link.name} 🔗`;

        if (link.icon) {
            let navElinkIcon;
            if (link.icon.includes("/")) {
                navElinkIcon = document.createElement("img");
                navElinkIcon.classList.add('nav-icon', 'img-icon');
                navElinkIcon.src = link.icon;
            } else {
                navElinkIcon = document.createElement("span");
                navElinkIcon.classList.add('material-symbols-outlined', 'nav-icon');
                navElinkIcon.innerText = link.icon;
            }
            navElinkWrapper.appendChild(navElinkIcon);
        }

        navElinkWrapper.onclick = () => window.open(link.url, '_blank'); // Use arrow function for consistency
        navElement.appendChild(navElinkWrapper);
    });
}

function Background(backgroundUrl) {
    const homePage = document.getElementById('bg');
    if (backgroundUrl.length > 0 && backgroundUrl.includes('/')) {
        homePage.addEventListener('load', () => applyBackgroundThemeColor(homePage), { once: true });
        homePage.addEventListener('error', () => {
            console.warn('Failed to load the configured background image.');
        }, { once: true });
        homePage.src = backgroundUrl;
    } else {
        debug("Local wallpaper setting error", "warn");
    }
}

function applyBackgroundThemeColor(image) {
    const sampleSize = 48;
    const canvas = document.createElement('canvas');
    canvas.width = sampleSize;
    canvas.height = sampleSize;

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
        console.warn('Could not create a canvas to sample the background color.');
        return;
    }

    context.drawImage(image, 0, 0, sampleSize, sampleSize);

    let pixels;
    try {
        pixels = context.getImageData(0, 0, sampleSize, sampleSize).data;
    } catch (error) {
        if (error.name === 'SecurityError') {
            console.warn('Cannot sample a cross-origin background image without CORS permission.');
            return;
        }
        throw error;
    }

    const hueBins = Array.from({ length: 24 }, () => ({
        score: 0,
        red: 0,
        green: 0,
        blue: 0
    }));

    for (let index = 0; index < pixels.length; index += 4) {
        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const maximum = Math.max(red, green, blue);
        const minimum = Math.min(red, green, blue);
        const difference = maximum - minimum;
        const lightness = (maximum + minimum) / 510;
        const saturation = maximum === 0 ? 0 : difference / maximum;

        if (difference === 0 || saturation < 0.2 || lightness < 0.1 || lightness > 0.95) {
            continue;
        }

        let hue;
        if (maximum === red) {
            hue = 60 * (((green - blue) / difference) % 6);
        } else if (maximum === green) {
            hue = 60 * ((blue - red) / difference + 2);
        } else {
            hue = 60 * ((red - green) / difference + 4);
        }
        if (hue < 0) hue += 360;

        const weight = saturation * (1 - Math.abs(lightness - 0.55) * 0.5);
        const bin = hueBins[Math.floor(hue / 15) % hueBins.length];
        bin.score += weight;
        bin.red += red * weight;
        bin.green += green * weight;
        bin.blue += blue * weight;
    }

    const dominantBin = hueBins.reduce((dominant, bin) => bin.score > dominant.score ? bin : dominant);
    if (dominantBin.score === 0) {
        console.warn('The background image has no distinct color to use as a theme accent.');
        return;
    }

    const sourceRed = dominantBin.red / dominantBin.score / 255;
    const sourceGreen = dominantBin.green / dominantBin.score / 255;
    const sourceBlue = dominantBin.blue / dominantBin.score / 255;
    const sourceMaximum = Math.max(sourceRed, sourceGreen, sourceBlue);
    const sourceMinimum = Math.min(sourceRed, sourceGreen, sourceBlue);
    const sourceDifference = sourceMaximum - sourceMinimum;
    let hue = 0;
    let saturation = 0;
    let lightness = (sourceMaximum + sourceMinimum) / 2;

    if (sourceDifference !== 0) {
        saturation = sourceDifference / (1 - Math.abs(2 * lightness - 1));
        if (sourceMaximum === sourceRed) {
            hue = 60 * (((sourceGreen - sourceBlue) / sourceDifference) % 6);
        } else if (sourceMaximum === sourceGreen) {
            hue = 60 * ((sourceBlue - sourceRed) / sourceDifference + 2);
        } else {
            hue = 60 * ((sourceRed - sourceGreen) / sourceDifference + 4);
        }
        if (hue < 0) hue += 360;
    }

    saturation = Math.max(0.58, Math.min(0.82, saturation));
    lightness = Math.max(0.56, Math.min(0.7, lightness));

    const toRgb = (h, s, l) => {
        const chroma = (1 - Math.abs(2 * l - 1)) * s;
        const hueSegment = h / 60;
        const intermediate = chroma * (1 - Math.abs((hueSegment % 2) - 1));
        const offset = l - chroma / 2;
        let channels;

        if (hueSegment < 1) channels = [chroma, intermediate, 0];
        else if (hueSegment < 2) channels = [intermediate, chroma, 0];
        else if (hueSegment < 3) channels = [0, chroma, intermediate];
        else if (hueSegment < 4) channels = [0, intermediate, chroma];
        else if (hueSegment < 5) channels = [intermediate, 0, chroma];
        else channels = [chroma, 0, intermediate];

        return channels.map((channel) => Math.round((channel + offset) * 255));
    };

    const accent = toRgb(hue, saturation, lightness);
    const accentHover = toRgb(hue, Math.max(0.5, saturation - 0.08), Math.min(0.8, lightness + 0.1));
    const accentRgb = accent.join(', ');
    const accentColor = `rgb(${accentRgb})`;
    const rootStyle = document.documentElement.style;

    rootStyle.setProperty('--accent', accentColor);
    rootStyle.setProperty('--accent-rgb', accentRgb);
    rootStyle.setProperty('--accent-hover', `rgb(${accentHover.join(', ')})`);
    rootStyle.setProperty('--theme-font-color', accentColor);
    rootStyle.setProperty('--theme-border-color', accentColor);
    rootStyle.setProperty('--theme-highlight-color', `rgba(${accentRgb}, 0.34)`);
    rootStyle.setProperty('--tags-icon', accentColor);
    rootStyle.setProperty('--btn-hover-color', accentColor);
}

function HolderIcon(holderIcon) {
    const imgElement = document.getElementById('img');
    if (holderIcon.url) {
        imgElement.src = holderIcon.url;
    } else {
        debug("Profile picture setting error", "warn");
        document.getElementById('img').remove();
    }
}

function Links(linksetting) {
    const urlParams = new URLSearchParams(window.location.search);
    const linkGroup = document.getElementById('mediaBtn_wrapper');

    if (linksetting && Object.keys(linksetting).length > 0) {
        Object.entries(linksetting).forEach(([linkDB]) => {
            link = linksetting[linkDB];
            if (link.enable && link.name != urlParams.get('media')) {
                linkGroup.appendChild(createLink(link.icon, link.target, link.url, link.name, false));
            }
        });
    } else {
        debug("Link settings error", "warn");
        linkGroup.remove();
    }
}

function navigateTo(pageName) {
    const mainWrapper = document.getElementById('main');
    const targetPage = document.querySelector(`.page[p-name="${pageName}"]`);

    if (targetPage) {
        mainWrapper.scrollTo({
            top: targetPage.offsetTop - mainWrapper.offsetTop, // Adjust for wrapper offset
            behavior: 'smooth',
        });
    } else {
        console.error(`Page with name "${pageName}" not found.`);
    }

    document.getElementById('nav').classList.remove('open');
}

function toggleNav(isOpen) {
    const nav = document.getElementById('nav');
    const openBtn = document.getElementById('navOpenBtn');
    
    if (isOpen) {
        nav.classList.add('open');
        if (openBtn) openBtn.classList.add('active');
    } else {
        nav.classList.remove('open');
        if (openBtn) openBtn.classList.remove('active');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const navElement = document.getElementById('nav');
    if (navElement) {
        const navItems = navElement.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                if (!item.classList.contains('nav-elink')) {
                    toggleNav(false);
                }
            });
        });
    }
});