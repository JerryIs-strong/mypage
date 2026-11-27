function init() {
    var css_link = document.createElement('link');
    css_link.rel = 'stylesheet';
    css_link.href = 'src/data/style/hko_waning.css';
    document.head.appendChild(css_link);
    styleInfo("[Plugins] HKO weather warning:", "Resources initialized", '#98f3d8', "auto");
}

async function getData() {
    const url = 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=warnsum&lang=tc';
    // const url = '/src/data/testing_data.json';
    try {
        const response = await fetch(url);
        const json = await response.json();
        const container = document.getElementById('warning_sign');
        const keyElement = document.getElementById('navKey');
        const warnings = Object.values(json).filter((warning) => warning.code);

        if (warnings.length === 0) {
            keyElement.setAttribute('warning_status', 'false');
            container.remove();
            return;
        }

        keyElement.setAttribute('warning_status', 'true');
        container.classList.add('hko-warning-list');
        container.setAttribute('role', 'list');
        container.setAttribute('aria-label', 'Active Hong Kong Observatory weather warnings');

        warnings.forEach((warning) => {
            const warningElement = document.createElement('img');
            warningElement.className = 'hko-warning-sign';
            warningElement.alt = warning.name || warning.code;
            warningElement.title = `${warning.name || warning.code}現正生效 - 資訊來自data.gov.hk`;
            warningElement.src = `./src/data/warning_sign/morden/dark/${warning.code}.png`;
            warningElement.setAttribute('role', 'listitem');
            container.appendChild(warningElement);
        });
    } catch (error) {
        console.error(error.message);
    }
}

init();
getData();