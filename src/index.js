// require these so they get webpacked
require('./index.html');
require('./index.scss');

// require leaflets
require('./leaflet-topojson.js');
require('./leaflet-layerpicker.scss');
require('./leaflet-layerpicker.js');
require('./leaflet-singleclick.js');
require('./leaflet.pattern.js');
require('./printing-leaflet-easyPrint.js');


const SITE_CONSTANTS = {
    ctaid: 34, // Starting state for site to start up
    stateName: "New Jersey", // The name of your state, project, or cancer registry. Commonly used with the phrase "Cancer Maps" after it, indicating the name of this website.
    numOfCancerSites: "23", // The number of cancer sites by which data may be searched. Usually the same as the number of SEARCHOPTIONS_CANCERSITE entries.
    numOfZones: "150", // The number of zones for your state.
    minZonePop: "50,676", // The minimum population of a zone in your state/registry catchment area. Used in a statement describing zones.
    maxZonePop: "97,265", // The maximum population of a zone in your state/registry catchment area. Used in a statement describing zones.
    minTractsPerZone: "11", // The minimum number of census tracts forming any zone. Used in a statement describing zones.
    maxTractsPerZone: "32", // The maximum number of census tracts forming any zone. Used in a statement describing zones.
    raceList: [
        "non-Hispanic White",
        "non-Hispanic Black",
        "non-Hispanic Asian/Pacific Islander",
        "Hispanic"
    ], // A list of the races/ethnicities by which data may be displayed. This should reflect the SEARCHOPTIONS_RACE entries.
    reportingMinCases: "15", // The minimum number of cancer cases in a zone to be reported (i.e., suppression threshold).
    registry: "New Jersey State Cancer Registry", //Name of registry that will be listed under “Project Team” in the About section.
    registryLink: "https://www.nj.gov/health/ces/reporting-entities/njscr/", //A hyperlink URL to this website's parent agency, cancer registry, etc. The URL associated with the text specified in ‘registry’ field above.
    fundingSource: "Cancer data used in this study were provided by the New Jersey State Cancer Registry, Cancer Epidemiology Services, New Jersey Department of Health, which is funded by the National Cancer Institute under contract #75N91021D00009, the National Program of Cancer Registries (NPCR), Centers for Disease Control and Prevention under grant #5NU58DP007117, as well as the State of New Jersey and the Rutgers Cancer Institute.", //A statement/description of who funded the website. Displayed in the About section.
    citationInfo: "New Jersey State Cancer Registry", //A statement/description of how this website should be cited in literature.
    nationalCancerDataSource: "this is your national cancer data source info", //A statement/description of the national cancer data source, including data years. This should be reviewed with subsequent data updates to verify whether it needs to be updated as well (e.g., during annual data updates). An example of this statement applicable to national cancer data through 2018 is: "National incidence data come from the National Program of Cancer Registries and Surveillance, Epidemiology, and End Results SEER*Stat Database: U.S. Cancer Statistics Incidence Analytic file - 1998-2018. United States Department of Health and Human Services, Centers for Disease Control and Prevention. Released June 2021, based on the 2020 submission."
    aboutBlurb: "This is your about blurb", //A statement/description of the website, in "What is the XXX Cancer Registry" section of the FAQ.
    incidenceDataDate: "2016", //Last year of available incidence data. Used in one of the FAQs.
    sociodemographicDataDateRange: "2012-2016", //Data range for ACS data used. Used in one of the FAQs.
    MAP_BBOX: [[38.93, -75.56], [41.36, -73.89]],  // [[s, w], [n, e]] Starting Location
    MIN_ZOOM: 6,
    MAX_ZOOM: 15,
};

var MAP;

// for the geocoder: our Bing API key
var BING_API_KEY = 'AqmUJHuT9QJE5A0m1Kf48g2vxBND3cJ0_jJI3jJQIv9oE11VIG9WZbhq2owRSUZK';

// Our data
var DATA_URL_CANCER = 'static/data/allCancerRatesData.csv';
var DATA_URL_DEMOGS = 'static/data/allDemographics.csv';

// Our JSON files
var DATA_URL_CTAGEOM = 'static/data/cta.json'; // zones
var DATA_URL_COUNTYGEOM = 'static/data/countybounds.json'; // counties
var DATA_URL_PLACEGEOM = 'static/data/placebounds.json'; // zones

// These files are updated by running the python scripts
var DATA_URL_CTACITY = 'static/data/cities_by_cta.csv'; // zones
var DATA_URL_CTACOUNTY = 'static/data/counties_by_cta.csv'; // counties

var SEARCHOPTIONS_TYPE = [ // filter values for zone or county
    { value: 'Zone', label: "Zone" },
    { value: 'County', label: "County" },
]

var SEARCHOPTIONS_TIME = [  // filter values for "years" field
    { value: '05yrs', label: "5-Year: 2018-2022" },
    { value: '01yr', label: "1-Year: 2022"}, // added the 1 year value as initValidateDemographicDataset () was looking for 3 rows #CC25
    { value: '10yrs', label: "10-Year: 2013-2022" },
];

var SEARCHOPTIONS_CANCERSITE = [  // filter values for "cancer" field
    { value: 'AllSite', label: "All Cancer Sites" },
    { value: 'Prostate', label: "Prostate Cancer" },
    { value: 'Lung', label: "Lung and Bronchus Cancer" },
    { value: 'Breast', label: "Breast Cancer" },
    { value: 'CRC', label: "Colorectal Cancer" },
    { value: 'Kidney', label: "Kidney and Renal Pelvis Cancer" },
    { value: 'NHL', label: "Non-Hodgkin Lymphoma" },
    { value: 'Urinary', label: "Urinary Bladder Cancer" },
    { value: 'Mela', label: "Melanoma of the Skin" },
    { value: 'Pancreas', label: "Pancreatic Cancer" },
    { value: 'Leuks', label: "Leukemias" },
    { value: 'Oral', label: "Oral Cavity and Pharynx Cancer" },
    { value: 'Thyroid', label: "Thyroid Cancer" },
    { value: 'Uterine', label: "Uterine Corpus Cancer" },
    { value: 'Liver', label: "Liver Cancer" },
    { value: 'Stomach', label: "Stomach Cancer" },
    { value: 'Myeloma', label: "Myeloma" },
    { value: 'Brain', label: "Brain Cancer" },
    { value: 'Larynx', label: "Larynx Cancer" },
    { value: 'Ovary', label: "Ovarian Cancer" },
    { value: 'Esoph', label: "Esophageal Cancer" },
    { value: 'Cervix', label: "Cervix Uteri" },
    { value: 'HL', label: "Hodgkin Lymphoma" },
    { value: 'Testis', label: "Testis" },
];
var SEARCHOPTIONS_SEX = [  // filter values for "sex" field
    { value: 'Both', label: "Male and Female" },
    { value: 'Male', label: "Male" },
    { value: 'Female', label: "Female" },
];

var SEARCHOPTIONS_RACE = [  // field prefix for AAIR, LCI, UCI fields within the incidence row
    { value: '', label: "All Races/Ethnicities" },
    { value: 'W', label: "Non-Hispanic White" },
    { value: 'B', label: "Non-Hispanic Black" },
    { value: 'API', label: "Non-Hispanic Asian/Pacific Islander" },
    { value: 'H', label: "Hispanic" },
];


// if any of the cancer sites should apply to only one sex, you may define that here
// the left-hand side (key) here is a cancer site value from SEARCHOPTIONS_CANCERSITE
// and the right-hand side (value) is a sex value from SEARCHOPTIONS_SEX
// if a cancer is selected, that sex will be auto-selected
var CANCER_SEXES = {
    'Breast': 'Female',
    'Uterine': 'Female',
    'Ovary': 'Female',
    'Cervix': 'Female',
    'Prostate': 'Male',
    'Testis': 'Male',
};

// colors for the incidence bar chart; these mirror the SEARCHOPTIONS_SEX options
var BARCHART_COLORS_SEX = {
    'Both': '#4f629a',       // Same as before for 'Both'
    'Female': '#7a89d7',     // Darker and slightly more purple for 'Female'
    'Male': '#8faed2',
};

// definitions for the table(s) of demographic info to show beneath the map and incidence table
// see initDemographicTables() which creates the tables in DOM during setup
// see performSearchDemographics() which fills them in with demographic data when an area is selected
// each table defintion is a title for the table, and a set of rows for the table
// each row is the demographics CSV field to use, its text label, a choice of formatting for the value
// see formatFieldValue() for a list of supported format types
var DEMOGRAPHIC_TABLES = [
    {
        title: "Population",
        rows: [
            { field: 'TotalPop', label: "Total Population", format: 'integer' },
            { field: 'PctRural', label: "% Living in Rural Area", format: 'percent' },
            { field: 'PctAge65plus', label: "% Age 65+", format: 'percent' },
        ],
    },
    {
        title: "Race & Ethnicity",
        rows: [
            { field: 'PctMinority', label: "% Minority (other than non-Hispanic White)", format: 'percent' },
            { field: 'PctHispanic', label: "% Hispanic", format: 'percent' },
            { field: 'PctBlackNH', label: "% Black (non-Hispanic)", format: 'percent' },
            { field: 'PctAPINH', label: "% Asian/Pacific Islander (non-Hispanic)", format: 'percent' },
            { field: 'Pct_forborn', label: "% Foreign Born", format: 'percent' },
        ],
    },
    {
        title: "Disability Status",
        rows: [
            { field: 'PctDisabled', label: "% With a Disability", format: 'percent' }, 
        ],
    },
    {
        title: "Education",
        rows: [
            { field: 'PctEducLHS', label: "% Did Not Finish High School", format: 'percent' },
            { field: 'PctEducBchPlus', label: "% With Bachelor's Degree or Higher", format: 'percent' },
        ],
    },
    {
        title: "Income",
        rows: [
            { field: 'Pct100Pov', label: "% Below Poverty", format: 'percent' }, 
            { field: 'PctNoHealthIns', label: "% Without Health Insurance", format: 'percent' },
        ],
    },
    {
        title: "Health and Health Care",
        rows: [
            { field: 'N_BINGE', label: "% Binge Drinking", format: 'percent' }, 
            { field: 'N_CSMOKING', label: "% Current Smoking", format: 'percent' }, 
            { field: 'N_LPA', label: "% Physical Inactivity", format: 'percent' }, 
            { field: 'N_OBESITY', label: "% Obese", format: 'percent' }, 
            { field: 'N_CERVICAL', label: "% Cervical Cancer Screening", format: 'percent' }, 
            { field: 'N_MAMMOUSE', label: "% Mammography", format: 'percent' }, 
            { field: 'N_COLON_SCREEN', label: "% Colorectal Cancer Screening", format: 'percent' }, 
            { field: 'N_COREM', label: "% Preventive Care (Men 65+)", format: 'percent' }, 
            { field: 'N_COREW', label: "% Preventive Care (Women 65+)", format: 'percent' }, 
            { field: 'N_CHECKUP', label: "% Annual Checkup", format: 'percent' }, 
        ],
    },
    {
        title: "Socioenvironmental",
        rows: [
            { field: 'RPL_EJI', label: "Environmental Justice Index", format: 'float' }, 
            { field: 'RPL_SVI', label: "Social Vulnerability Index", format: 'float' }, 
        ],
    },
];

// the Leaflet styles for those choropleth options defined in CHOROPLETH_OPTIONS below
// the basic style in CHOROPLETH_STYLE_NODATA forms the base style for all CTAs
// then CHOROPLETH_BORDER_DEFAULT and CHOROPLETH_BORDER_SELECTED are added to form a thicker border for selected/highlighted state
// then CHOROPLETH_STYLE_INCIDENCE and CHOROPLETH_STYLE_DEMOGRAPHIC are added to form the choropleth coloring
// see performSearchMap() which calculates scoring and uses these color ramps, to implement the choropleth behavior
var CHOROPLETH_STYLE_NODATA = { fillOpacity: 1, fillColor: '#cccccc', color: 'black', opacity: 0.75, weight: 1, interactive: false };  // used in conjunction with MAP.pattern_stripes
var CHOROPLETH_STYLE_NODATA_CLEAR = { fillOpacity: 0, fillColor: '#cccccc', color: 'black', opacity: 0, weight: 0, interactive: false };
var CHOROPLETH_BORDER_DEFAULT = { color: 'black', opacity: 1, weight: 1, fillColor: "transparent", interactive: false };
var CHOROPLETH_BORDER_SELECTED = { color: '#293885', opacity: 1, weight: 5, fillColor: "transparent", interactive: false };
var CHOROPLETH_BORDER_NONE = { color: null, opacity: 100, weight: 0, fillColor: "transparent", interactive: false };

var CHOROPLETH_STYLE_INCIDENCE = {
    accessible: [
        { fillOpacity: 1, fillColor: '#D8FFEA', color: "black" },
        { fillOpacity: 1, fillColor: '#258345', color: "black" },
        { fillOpacity: 1, fillColor: '#081D18', color: "white" },
    ],
    colorful: [
        { fillOpacity: 1, fillColor: '#D8FFEA', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#7FC198', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#258345', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#17502F', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#081D18', color: "#7F7F7F" },
    ],
};

var CHOROPLETH_STYLE_DEMOGRAPHIC = {
    accessible: [
        { fillOpacity: 1, fillColor: '#CFE8E5', color: "black" },
        { fillOpacity: 1, fillColor: '#3E838A', color: "black" },
        { fillOpacity: 1, fillColor: '#131A2D', color: "white" },
    ],
    colorful: [
        { fillOpacity: 1, fillColor: '#CFE8E5', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#87B6B8', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#3E838A', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#294F5C', color: "#7F7F7F" },
        { fillOpacity: 1, fillColor: '#131A2D', color: "#7F7F7F" },
    ],
};

// options for the choropleth map (Color By)
// each option is a demographic value and label like in DEMOGRAPHIC_TABLES,
// or else the special values "AAIR" and "Cases" which will use the AAIR or Cases field from incidence data
// see also leaflet-choroplethlegend.scss where their color gradients are defined
// see formatFieldValue() for a list of supported format types
var CHOROPLETH_OPTIONS = [
    // incidence data; this should be left as-is
    { field: 'Cases', label: "Cases", format: 'integer', colorramp: CHOROPLETH_STYLE_INCIDENCE },
    { field: 'AAIR', label: "Incidence", format: 'float', colorramp: CHOROPLETH_STYLE_INCIDENCE },
    // demographic data; customize this to suit your preferences
    { field: 'TotalPop', label: "Total Population", group: "Population", format: 'integer', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctRural', label: "% Living in Rural Area", group: "Population", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctAge65plus', label: "% Age 65+", group: "Population", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctMinority', label: "% Minority (other than non-Hispanic White)", group: "Race & Ethnicity", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctHispanic', label: "% Hispanic", group: "Race & Ethnicity", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctBlackNH', label: "% Black (non-Hispanic)", group: "Race & Ethnicity", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctAPINH', label: "% Asian/Pacific Islander (non-Hispanic)", group: "Race & Ethnicity", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'Pct_forborn', label: "% Foreign Born", group: "Race & Ethnicity", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctDisabled', label: "% With a Disability", group: "Disability Status", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC }, // cht comment out because not in data causes error
    { field: 'PctEducLHS', label: "% Did Not Finish High School", group: "Education", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'PctEducBchPlus', label: "% With Bachelor's Degree or Higher", group: "Education", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'Pct100Pov', label: "% Below Poverty", group: "Income", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC }, // cht comment out because not in data causes error
    { field: 'PctNoHealthIns', label: "% Without Health Insurance", group: "Income", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_BINGE', label: "% Binge Drinking", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_CSMOKING', label: "% Current Smoking", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_LPA', label: "% Physical Inactivity", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_OBESITY', label: "% Obese", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_CERVICAL', label: "% Cervical Cancer Screening", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_MAMMOUSE', label: "% Mammography", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_COLON_SCREEN', label: "% Colorectal Cancer Screening", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_COREM', label: "% Preventive Care (Men 65+)", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_COREW', label: "% Preventive Care (Women 65+)", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'N_CHECKUP', label: "% Annual Checkup", group: "Health and Health Care", format: 'percent', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'RPL_EJI', label: "Environmental Justice Index", group: "Socio-environmental", format: 'float', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
    { field: 'RPL_SVI', label: "Social Vulnerability Index", group: "Socio-environmental", format: 'float', colorramp: CHOROPLETH_STYLE_DEMOGRAPHIC },
];

// the style to use for the MAP_LAYERS.county GeoJSON overlay
var COUNTYBOUNDS_STYLE1 = { fill: false, color: 'black', weight: 9 };
var COUNTYBOUNDS_STYLE2 = { fill: false, color: 'white', weight: 5 };
var ZONEBOUNDS_STYLE1 = { fill: false, color: 'black', weight: 3 };
var ZONEBOUNDS_STYLE2 = { fill: false, color: 'white', weight: 1 };
var PLACEBOUNDS_STYLE1 = { fill: false, color: 'black', weight: 4 };
var PLACEBOUNDS_STYLE2 = { fill: false, color: 'white', weight: 2 };

// map layers to be offered in the lower-right Map Layers control
// we have some complicated desires for layer stacking, such as labels and streets (L.TileLayer raster tiles) showing above CTA Zones (L.GeoJSON paths in overlayPane)
// so our choice of panes here is somewhat contrived and complicated
var MAP_LAYERS = [
    {
        id: 'basemap',
        label: "Base Map",
        checked: true,
        layer: L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png?key=cb1_29ez_1_e6053c92a428e94dd47b54ee', {
            pane: 'tilePane',
            zIndex: 0,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        }),
    },
    {
        id: 'labels',
        label: "Labels",
        checked: true,
        layer: L.tileLayer('https://tiles.stadiamaps.com/tiles/stamen_toner_labels/{z}/{x}/{y}.png', {
            pane: 'popupPane',
            zIndex: 999,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        }),
    },
    {
        id: 'counties',
        label: "Counties",
        layer: undefined,  // see initFixCountyOverlay() where we patch this in to become a L.GeoJSON layer, since that comes after startup promises but before initMap()
    },
    {
        id: 'zones',
        label: "Zones",
        checked: false,
        layer: undefined,  // see initFixZoneOverlay() where we patch this in to become a L.GeoJSON layer, since that comes after startup promises but before initMap()
    },
    {
        id: 'places',
        label: "Cities and Towns",
        layer: undefined,  // see initFixPlaceOverlay() where we patch this in to become a L.GeoJSON layer, since that comes after startup promises but before initMap()
    },
    // {
    //     id: 'streets',
    //     label: "Streets",
    //     layer: L.tileLayer('http://a.tile.stamen.com/toner-lines/{z}/{x}/{y}.png', {
    //         pane: 'markerPane',  // between CTA lines and CTA fills
    //         attribution: 'Map tiles by <a target="_blank" href="http://www.mapbox.com">MapBox</a>.<br />Data &copy; <a target="_blank" href="http://openstreetmap.org/copyright" target="_blank">OpenStreetMap contributings</a>',
    //         opacity: 0.75,
    //     }),
    // },
];

var CTATOPOJSONDATA, COUNTYTOPOJSONDATA, PLACETOPOJSONDATA;
var DATA_CANCER, DATA_DEMOGS, DATA_CTACITY, DATA_CTACOUNTY;

// a cache of geocoder results, so we don't have to re-geocode every time the form changes
// saves big on API keys, e.g. we don't need to hit Bing if someone changes the cancer site filter
var GEOCODE_CACHE = {};

$(document).ready(function () {
    const waitforparsing = [
        new Promise(function(resolve) {
            $.get(DATA_URL_CTAGEOM, (data) => { resolve(data); }, 'json');
        }),
        new Promise(function(resolve) {
            $.get(DATA_URL_COUNTYGEOM, (data) => { resolve(data); }, 'json');
        }),
        new Promise(function(resolve) {
            $.get(DATA_URL_PLACEGEOM, (data) => { resolve(data); }, 'json');
        }),
        Papa.parsePromise(DATA_URL_DEMOGS),
        Papa.parsePromise(DATA_URL_CANCER),
        Papa.parsePromise(DATA_URL_CTACOUNTY),
        Papa.parsePromise(DATA_URL_CTACITY),
    ];

    Promise.all(waitforparsing).then(function (data) {
        CTATOPOJSONDATA = data[0];
        COUNTYTOPOJSONDATA = data[1];
        PLACETOPOJSONDATA = data[2];
        DATA_DEMOGS = data[3];
        DATA_CANCER = data[4];
        DATA_CTACOUNTY = data[5];
        DATA_CTACITY = data[6];

        initRenameState(SITE_CONSTANTS.stateName);
        initNumberOfCancerSites(SITE_CONSTANTS.numOfCancerSites);
        initNumberOfZones(SITE_CONSTANTS.numOfZones);
        initMinZonePop(SITE_CONSTANTS.minZonePop);
        initMaxZonePop(SITE_CONSTANTS.maxZonePop);
        initMinTractsPerZone(SITE_CONSTANTS.minTractsPerZone);
        initMaxTractsPerZone(SITE_CONSTANTS.maxTractsPerZone);
        initRaceList(SITE_CONSTANTS.raceList);
        initReportingMinCases(SITE_CONSTANTS.reportingMinCases);
        initStateRegistry(SITE_CONSTANTS.registry, SITE_CONSTANTS.registryLink);
        initFundingSource(SITE_CONSTANTS.fundingSource);
        initCitationInfo(SITE_CONSTANTS.citationInfo);
        initNationalCancerDataSourceInfo(SITE_CONSTANTS.nationalCancerDataSource);
        initAboutBlurb(SITE_CONSTANTS.aboutBlurb);
        initIncidenceDataDate(SITE_CONSTANTS.incidenceDataDate);
        initSociodemographicDataDateRange(SITE_CONSTANTS.sociodemographicDataDateRange);

        initValidateDemographicDataset();
        initValidateIncidenceDataset();
        initFixCountyOverlay();
        initFixZoneOverlay();
        initFixPlaceOverlay();
        initDemographicTables();
        initChoroplethControl();
        initMapAndPolygonData();
        initMapTable();
        initDataFilters();
        initPrintPage();
        initIncidenceBarchart();
        initDownloadButtons();
        initFaqAccordion();
        initGoogleAnalyticsHooks();
        initTermsOfUse();

        initLoadInitialState();
    });   
});

Papa.parsePromise = function (url) {
    return new Promise(resolve => {
        Papa.parse(url, {
            download: true,
            header: true,
            skipEmptyLines: 'greedy',
            dynamicTyping: true,
            complete: csvdata => resolve(csvdata.data),
        });
    });
};

window.onload = function () {
    setTimeout(() => {
        const select = document.querySelector(".leaflet-choroplethlegend-select");
        if (!select) return;

        const legendgradient = document.querySelector(".leaflet-choroplethlegend-legendgradient");

        function adjustWidth() {
            let temp = document.createElement("span");
            document.body.appendChild(temp);
            let maxWidth = 200;
            let selectedOption = select.options[select.selectedIndex];
            temp.textContent = selectedOption.text;
            if (temp.offsetWidth > maxWidth){
                maxWidth = temp.offsetWidth;
            }
            document.body.removeChild(temp);
            select.style.width = `${maxWidth + 10}px`;
            legendgradient.style.width = `${maxWidth + 10}px`;
        }

        adjustWidth();
        select.addEventListener("change", adjustWidth);
    }, 100);
};



function initRenameState(name) {
    const elements = document.querySelectorAll('.stateName');
    if (name){ elements.forEach(element => { element.innerText = name })
    }
}

function initNumberOfCancerSites(num) {
    const elements = document.querySelectorAll('.numOfCancerSites');
    if (num){ elements.forEach(element => { element.innerText = num })}
}

function initNumberOfZones(num) {
    const elements = document.querySelectorAll('.numZones');
    if (num){ elements.forEach(element => { element.innerText = num})}
}

function initMinZonePop(num) {
    const elements = document.querySelectorAll('.minZonePop');
    if (num){ elements.forEach(element => { element.innerText = num })}
}

function initMaxZonePop(num) {
    const elements = document.querySelectorAll('.maxZonePop');
    if (num){ elements.forEach(element => { element.innerText = num })}
}

function initMinTractsPerZone(num) {
    const elements = document.querySelectorAll('.minTractsPerZone');
    if (num){ elements.forEach(element => { element.innerText = num })}
}

function initMaxTractsPerZone(num) {
    const elements = document.querySelectorAll('.maxTractsPerZone');
    if (num){ elements.forEach(element => { element.innerText = num })}
}

function initRaceList(list) {
    const elements = document.querySelectorAll('.confirmRaceList');
    if (list){ elements.forEach(element => { element.innerText = list.slice(0, -1).join(', ') + ', and ' + list[list.length - 1] })}
}

function initReportingMinCases(num) {
    const elements = document.querySelectorAll('.reportingMinCases');
    if (num){ elements.forEach(element => { element.innerText = num })}
}

function initStateRegistry(registry, link) {
    const elements = document.querySelectorAll('.stateRegistry');
    if (registry && link){
        elements.forEach(element => {
            element.innerText = registry;
            element.parentElement.href = link;
        });
    }
}

function initFundingSource(text) {
    const elements = document.querySelectorAll('.fundingSource');
    if (text){ elements.forEach(element => { element.innerText = text })}
}


function initCitationInfo(text) {
    const elements = document.querySelectorAll('.citationInfo');
    if (text){ elements.forEach(element => { element.innerText = text })}
}


function initNationalCancerDataSourceInfo(text) {
    const elements = document.querySelectorAll('.nationalCancerDataSource');
    if (text){ elements.forEach(element => { element.innerText = text })}
}


function initAboutBlurb(text) {
    const elements = document.querySelectorAll('.aboutBlurb');
    if (text){ elements.forEach(element => { element.innerText = text })}
}


function initIncidenceDataDate(text) {
    const elements = document.querySelectorAll('.incidenceDateDate');
    if (text){ elements.forEach(element => { element.innerText = text })}
}


function initSociodemographicDataDateRange(text) {
    const elements = document.querySelectorAll('.sociodemographicDataDateRange');
    if (text){ elements.forEach(element => { element.innerText = text })}
}


function initLoadInitialState () {
    const $searchwidgets = $('div.data-filters input[type="text"], div.data-filters select');
    const params = new URLSearchParams(window.location.search);
    let anythingchanged = false;

    ['address', 'site', 'sex', 'race', 'time'].forEach((fieldname) => {
        const $widget = $searchwidgets.filter(`[name="${fieldname}"]`);
        const value = params.get(fieldname);
        if (value) {
            $widget.val(value);
            anythingchanged = true;
        }
    });

    if (params.get('overlays')) {
        const enablethese = params.get('overlays').split(',');
        MAP.layerpicker.getLayerStates().forEach(function (layerinfo) {
            const turnon = enablethese.indexOf(layerinfo.id) != -1;
            MAP.layerpicker.toggleLayer(layerinfo.id, turnon);
            if (turnon) anythingchanged = true;
        });
    }

    if (params.get('choropleth')) {
        choroplethSetSelection(params.get('choropleth'));
        anythingchanged = true;
    }
    else {
        choroplethSetSelection('AAIR');
        anythingchanged = true;
    }

    if (params.get('colortheme')) {
        choroplethSetColorTheme(params.get('colortheme'));
        anythingchanged = true;
    }
    else {
        choroplethSetSelection('AAIR');
        anythingchanged = true;
    }

    if (params.get('type')) {
        const areatype = params.get('type');
        if (areatype != 'Zone') {
            $searchwidgets.filter('[name="type"]').val(areatype);
            anythingchanged = true;
        }
    }

    if (anythingchanged) {
        performSearch(false);
    }
}


function initValidateIncidenceDataset () {
    const errors = [];
    if (! DATA_CANCER[0].Sex) errors.push("Field not found: sex");
    if (! DATA_CANCER[0].Cancer) errors.push("Field not found: cancer");
    if (! DATA_CANCER[0].Years) errors.push("Field not found: years");
    if (! DATA_CANCER[0].PopTot) errors.push("Field not found: PopTot");
    if (! DATA_CANCER[0].Cases) errors.push("Field not found: Cases");
    if (! DATA_CANCER[0].AAIR) errors.push("Field not found: AAIR");
    if (! DATA_CANCER[0].LCI) errors.push("Field not found: LCI");
    if (! DATA_CANCER[0].UCI) errors.push("Field not found: UCI");
    SEARCHOPTIONS_RACE.forEach(function (option) {
        if (! option.value) return; // the blank All Races Combined value
        if (! DATA_CANCER[0][`${option.value}_PopTot`]) errors.push(`Field not found: ${option.value}_PopTot`);
        if (! DATA_CANCER[0][`${option.value}_Cases`]) errors.push(`Field not found: ${option.value}_Cases`);
        if (! DATA_CANCER[0][`${option.value}_AAIR`]) errors.push(`Field not found: ${option.value}_AAIR`);
        if (! DATA_CANCER[0][`${option.value}_LCI`]) errors.push(`Field not found: ${option.value}_LCI`);
        if (! DATA_CANCER[0][`${option.value}_UCI`]) errors.push(`Field not found: ${option.value}_UCI`);
    });

    // the filter fields: make sure all of the stated values in fact match any rows; if not, it's surely a typo
    // it only makes sense to check these if we did not encounter a "this field doesn't exist" error above
    if (DATA_CANCER[0].Cancer) {
        SEARCHOPTIONS_CANCERSITE.forEach(function (option) {
            const matchesthisvalue = DATA_CANCER.filter(function (row) { return row.Cancer == option.value; }).length;
            if (! matchesthisvalue) errors.push(`Site filtering option ${option.value} not found in the data.`);
        });
    }
    if (DATA_CANCER[0].Sex) {
        SEARCHOPTIONS_SEX.forEach(function (option) {
            const matchesthisvalue = DATA_CANCER.filter(function (row) { return row.Sex == option.value; }).length;
            if (! matchesthisvalue) errors.push(`Sex filtering option ${option.value} not found in the data.`);
        });
    }
    if (DATA_CANCER[0].Years) {
        SEARCHOPTIONS_TIME.forEach(function (option) {
            const matchesthisvalue = DATA_CANCER.filter(function (row) { return row.Years == option.value; }).length;
            if (! matchesthisvalue) errors.push(`Time filtering option ${option.value} not found in the data.`);
        });
    }

    // the CANCER_SEXES sex-specific cancers; check that these are real site and sex options
    Object.keys(CANCER_SEXES).forEach(function (site) {
        const isanoption = SEARCHOPTIONS_CANCERSITE.filter(function (option) { return option.value == site; }).length;
        if (! isanoption) errors.push(`Site ${site} in CANCER_SEXES is not an option in SEARCHOPTIONS_CANCERSITE`);
    });
    Object.values(CANCER_SEXES).forEach(function (sex) {
        const isanoption = SEARCHOPTIONS_SEX.filter(function (option) { return option.value == sex; }).length;
        if (! isanoption) errors.push(`Sex ${sex} in CANCER_SEXES is not an option in SEARCHOPTIONS_SEX`);
    });

    // check that all sex/time/site combinations will in fact match any rows, or else that they are noted in CANCER_SEXES
    // and that for each known-valid combination, at least one row is Statewide so we know they are using it
    // again, skip generating hundreds of errors if we the fields don't even exist (we caught that earlier)
    if (DATA_CANCER[0].GeoID && DATA_CANCER[0].Cancer && DATA_CANCER[0].Sex && DATA_CANCER[0].Years) {
        SEARCHOPTIONS_SEX.forEach(function (sexoption) {
            SEARCHOPTIONS_TIME.forEach(function (timeoption) {
                SEARCHOPTIONS_CANCERSITE.forEach(function (siteoption) {
                    if (CANCER_SEXES[siteoption.value] && CANCER_SEXES[siteoption.value] != sexoption.value) return;

                    const matchesthiscombo = DATA_CANCER.filter(function (row) {
                        return row.Years == timeoption.value && row.Sex == sexoption.value && row.Cancer == siteoption.value;
                    });
                    const hasstatewide = matchesthiscombo.filter(function (row) {
                        // return row.GeoID == 'Statewide';
                        return row.GeoID == SITE_CONSTANTS.ctaid;
                    });
                    if (! matchesthiscombo.length) errors.push(`No data rows would match ${timeoption.value}/${siteoption.value}/${sexoption.value}`);
                    else if (! hasstatewide.length) errors.push(`No Statewide data rows for ${timeoption.value}/${siteoption.value}/${sexoption.value}`);
                });
            });
        });
    }

    // if we found errors, throw a tantrum and die
    // log them to the error log in case they're watching the console, and throw them as an alert() in case they are not
    if (errors.length) {
        // throw them to the error log
        errors.forEach(function (errmsg) {
            console.error(`initValidateIncidenceDataset() ${errmsg}`);
        });

        // alert them
        const errmsg = `initValidateIncidenceDataset() found errors in the incidence dataset:\n${errors.join("\n")}`;
        alert(errmsg);

        // die
        throw "initValidateIncidenceDataset() reported errors. Quitting.";
    }
}


function initValidateDemographicDataset () {
    // check the fields in the DATA_DEMOGS versus the settings in DEMOGRAPHIC_TABLES et al.
    const errors = [];

    // the basic identifying fields, make sure they exist
    if (! DATA_DEMOGS[0].GeoID) errors.push("Field not found: Zone");

    // go over the DEMOGRAPHIC_TABLES and CHOROPLETH_OPTIONS and make sure all stated fields exist
    // having valid values, is their own problem...
    DEMOGRAPHIC_TABLES.forEach(function (tableinfo) {
        tableinfo.rows.forEach(function (rowinfo) {
            if (typeof DATA_DEMOGS[0][rowinfo.field] == 'undefined') errors.push(`DEMOGRAPHIC_TABLES nonexistent demographic field ${rowinfo.field}`);
        });
    });
    CHOROPLETH_OPTIONS.forEach(function (vizopt) {
        if (vizopt.field == 'AAIR' || vizopt.field == 'Cases') return;  // these are fixed incidence fields, ignore
        if (typeof DATA_DEMOGS[0][vizopt.field] == 'undefined') errors.push(`CHOROPLETH_OPTIONS nonexistent demographic field ${vizopt.field}`);
    });

    // there should be as many Statewide demographics rows as there are options in SEARCHOPTIONS_TIME; that is, one per time period
    // same goes for Nationwide: 1 per time period
    if (DATA_DEMOGS[0].GeoID) {
        const hasstatewide = DATA_DEMOGS.filter(function (row) { return row.GeoID == SITE_CONSTANTS.ctaid; });
        if (hasstatewide.length != SEARCHOPTIONS_TIME.length) errors.push(`Found ${hasstatewide.length} demographic rows for Statewide`);

        const hasnationwide = DATA_DEMOGS.filter(function (row) { return row.GeoID == 'US'; });
        if (hasnationwide.length != SEARCHOPTIONS_TIME.length) errors.push(`Found ${hasnationwide.length} demographic rows for Nationwide`);
    }

    // if we found errors, throw a tantrum and die
    // log them to the error log in case they're watching the console, and throw them as an alert() in case they are not
    if (errors.length) {
        // throw them to the error log
        errors.forEach(function (errmsg) {
            console.error(`initValidateDemographicDataset() ${errmsg}`);
        });

        // alert them
        const errmsg = `initValidateDemographicDataset() found errors in the incidence dataset:\n${errors.join("\n")}`;
        alert(errmsg);

        // die
        throw "initValidateDemographicDataset() reported errors. Quitting.";
    }
}


function initFixCountyOverlay () {
    const maplayerinfo = MAP_LAYERS.filter(function (maplayerinfo) { return maplayerinfo.id == 'counties'; })[0];
    maplayerinfo.layer = L.featureGroup([
        L.topoJson(COUNTYTOPOJSONDATA, {
            pane: 'tooltipPane',
            zIndex: 500,
            style: COUNTYBOUNDS_STYLE1,  // see performSearchMap() where these are reassigned based on filters
        }),
        L.topoJson(COUNTYTOPOJSONDATA, {
            pane: 'tooltipPane',
            zIndex: 500,
            style: COUNTYBOUNDS_STYLE2,  // see performSearchMap() where these are reassigned based on filters
        }),
    ]);
}

function initFixZoneOverlay () {
    const maplayerinfo = MAP_LAYERS.filter(function (maplayerinfo) { return maplayerinfo.id == 'zones'; })[0];
    maplayerinfo.layer = L.featureGroup([
        L.topoJson(CTATOPOJSONDATA, {
            pane: 'tooltipPane',
            zIndex: 500,
            style: ZONEBOUNDS_STYLE1,  // see performSearchMap() where these are reassigned based on filters
        }),
        L.topoJson(CTATOPOJSONDATA, {
            pane: 'tooltipPane',
            zIndex: 500,
            style: ZONEBOUNDS_STYLE2,  // see performSearchMap() where these are reassigned based on filters
        }),
    ]);
}


function initFixPlaceOverlay () {
    const maplayerinfo = MAP_LAYERS.filter(function (maplayerinfo) { return maplayerinfo.id == 'places'; })[0];
    maplayerinfo.layer = L.featureGroup([
        L.topoJson(PLACETOPOJSONDATA, {
            pane: 'tooltipPane',
            zIndex: 500,
            style: PLACEBOUNDS_STYLE1  // see performSearchMap() where these are reassigned based on filters
        }),
        L.topoJson(PLACETOPOJSONDATA, {
            pane: 'tooltipPane',
            zIndex: 500,
            style: PLACEBOUNDS_STYLE2  // see performSearchMap() where these are reassigned based on filters
        }),
    ]);
}


function initPrintPage () {
    // with a map it's never simple to change sizes, and with them in table cells side-by-side it's even weirder
    // entering print mode, we want the left-side content hidden (it is, via nopprint) then to expand the map's cell to full-width, then trigger Leaflet resize
    // leaving print mode, need to undo all of that
    // also, have the Print button change text, so folks don't get impatient waiting for that delay as we redraw the map
    // also, the chart is now on the edge so gets clipped, so try to resize it and not do that

    const $printbutton = $('#printpagebutton');
    const $mapdomnode = $('#map').parent('div').parent('div').parent('div').get(0);
    const originalclasslist = $mapdomnode.className;

    const $demogtablecolumns = $('#data-readouts > div.row > div')

    $printbutton.data('ready-html', $printbutton.html() );  // fetch whatever the HTML is when the page loads, so we don't have to repeat ourselves here
    $printbutton.data('busy-html', '<i class="fa fa-clock"></i> Printing');

    window.addEventListener('beforeprint', function () {
        $mapdomnode.className = 'col-12';
        MAP.invalidateSize();
        $printbutton.html( $printbutton.data('busy-html') );

        $demogtablecolumns.removeClass('col').addClass('col-12');
    });

    window.addEventListener('afterprint', function () {
        $demogtablecolumns.addClass('col').removeClass('col-12');

        $mapdomnode.className = originalclasslist;
        MAP.invalidateSize();
        $printbutton.html( $printbutton.data('ready-html') );
    });
}


function initDownloadButtons () {
    const $downloadtogglebutton = $('#downloadbutton');
    const $downloadtogglecaret = $downloadtogglebutton.children('i.fa').last();
    const $downloadoptions = $('#downloadoptions');
    const $downloadlinks = $downloadoptions.find('a');
    const $printmapbutton = $downloadlinks.filter('[data-export="map"]');

    // clicking the button toggles the download options
    // clicking a download option should not propagate and click the button, effectively collapsing it
    $downloadtogglebutton.click(function () {
        const already = $downloadoptions.not('.d-none').length;
        if (already) {
            $downloadtogglecaret.addClass('fa-caret-down').removeClass('fa-caret-up');
            $downloadoptions.addClass('d-none');
            $downloadtogglebutton.attr('aria-expanded', 'false');
        }
        else {
            $downloadtogglecaret.addClass('fa-caret-up').removeClass('fa-caret-down');
            $downloadoptions.removeClass('d-none');
            $downloadtogglebutton.attr('aria-expanded', 'true');
        }
    });
    $downloadlinks.click(function (event) {
        event.stopPropagation();
    });

    // Zone Data and All Data are plain hyperlinks to static ZIP files
    // but Zone Data changes its URL to whatever CTA Zone is selected; see performSearchUpdateDataDownloadLinks()
    // $downloadinks.filter('[data-export="zonedata"]');
    // $downloadinks.filter('[data-export="all"]');

    // Download Map is a tedious slog, because we want to hide some Leaflet controls, leave some, and customize some others
    $printmapbutton.click(() => {
        // the filename is based on the choropleth selection; .png is added automatically
        const choroplethlabel = choroplethGetSelectionLabel().replace('%', 'Percent').replace(/\W/, '');
        const filename = `MapExport-${choroplethlabel}`;
        MAP.printplugin.printMap('CurrentSize', filename);
    });

    MAP.on('easyPrint-start', () => {
        // workaround for a bug in easyPrint: set an explicit width & height on the map DIV, so easyPrint will get the size right
        // without this, big empty space aorund the map inside a giant canvas, and predefined print sizes fail
        // see the easyPrint-finished event handler, which clears these so the map can be respinsive again
        const mapsize = MAP.getSize();
        const mapdiv = MAP.getContainer();
        mapdiv.style.width = `${mapsize.x}px`;
        mapdiv.style.height = `${mapsize.y}px`;
    });
    MAP.on('easyPrint-finished', () => {
        // workaround for a bug in easyPrint: an explicit W&H were asserted above; clear those so the map can again be responsive
        const mapdiv = MAP.getContainer();
        mapdiv.style.removeProperty('width');
        mapdiv.style.removeProperty('height');
    });
}


function initDemographicTables () {
    const $demographics_section = $('#demographic-tables');
    DEMOGRAPHIC_TABLES.forEach(function (tableinfo, index) {
        const $table = $(`
            <table class="table-sm table-colorscheme2">
                <caption class="visually-hidden">${tableinfo.title} demographics</caption>
                <thead>
                    <tr>
                        <th scope="col" class="nowrap left">${tableinfo.title}</th>
                        <th scope="col" class="nowrap right" data-region="cta" >Zone</th>
                        <th scope="col" class="nowrap right" data-region="county" >County</th>
                        <th scope="col" class="nowrap right" data-region="state" >Statewide</th>
                        <th scope="col" class="nowrap right" data-region="nation" >Nationwide</th>
                    </tr>
                </thead>
                <tbody>
                </tbody>
            </table>
        `);

        const $tbody = $table.children('tbody');
        tableinfo.rows.forEach(function (tablerowinfo) {
            $(`
                <tr>
                    <th scope="row">${tablerowinfo.label}</th>
                    <td class="right nowrap" data-region="cta"><span data-region="cta" data-statistic="${tablerowinfo.field}"></span></td>
                    <td class="right nowrap" data-region="county"><span data-region="county" data-statistic="${tablerowinfo.field}"></span></td>
                    <td class="right nowrap" data-region="state"><span data-region="state" data-statistic="${tablerowinfo.field}"></span></td>
                    <td class="right nowrap" data-region="nation"><span data-region="nation" data-statistic="${tablerowinfo.field}"></span></td>
                </tr>
            `).appendTo($tbody);
        });

        if (index > 0) {
            $table.addClass('mt-3');
        }

        $table.appendTo($demographics_section);
    });
}


function initIncidenceBarchart () {
    // very deep tweaking here to get some intricate mobiler behaviors
    // the AAIR chart looks bad under 500px width
    // on screen size <500px pick the Table view instead of Chart view, then hide the Chart/Table picker so they're forced to Table view
    const $tabs = $('#incidence-barchart-tabs');
    const $tab_tablemode = $tabs.find('a[href="#incidence-barchart-tablemode"]');
    const $tab_chartmode = $tabs.find('a[href="#incidence-barchart-chartmode"]');

    $(window).resize(function () {
        const width = $(window).width();
        const ischart = $tab_chartmode.attr('aria-selected') == 'true';

        if (width < 500) {
            if (ischart) {
                $tab_tablemode.click();
            }
            $tabs.addClass('d-none');
        } else {
            $tabs.removeClass('d-none');
        }
    });
}


function initMapAndPolygonData () {
    // the map basics
    // a scale bar
    MAP = L.map('map', {
        minZoom: SITE_CONSTANTS.MIN_ZOOM,
        maxZoom: SITE_CONSTANTS.MAX_ZOOM,
    })
    .fitBounds(SITE_CONSTANTS.MAP_BBOX);

    L.control.scale().addTo(MAP);

    // Custom pane above popupPane (700) so the address marker renders above the labels tile layer
    MAP.createPane('markerAboveLabels');
    MAP.getPane('markerAboveLabels').style.zIndex = 750;

    // a marker for address searches
    var blackIcon = L.icon({
        iconUrl: 'static/map_marker.svg',

        iconSize:     [36.25, 51.25], // size of the icon
        iconAnchor:   [17.75, 41.25], // point of the icon which will correspond to marker's location
    });
    
    MAP.addressmarker = L.marker([0, 0], {
        pane: 'markerAboveLabels',
        icon: blackIcon,
        title: "Searched address",
        interactive: false,
        clickable: false,
        keyboard: false,
    });

    // a pattern fill for No Data areas
    MAP.pattern_stripes = new L.StripePattern({
        weight: 2, // width of the primary stripe
        spaceWeight: 6, // width of the secondaty stripe, typically an empty space
        color: "black", // color of the primary stripe
        spaceColor: "white", // color of the secondary stripe
        opacity: 1.0, // opacity of the primary stripe
        spaceOpacity: 1.0, // opacity of the secondary stripe
        angle: 45,  // rotate angle
    });
    MAP.pattern_stripes.addTo(MAP);

    // the layer-picker control
    MAP.layerpicker = new L.Control.LayerPicker({
        expanded: true,
        layers: MAP_LAYERS,
        onLayerChange: function (layerid, show) {
            logGoogleAnalyticsEvent('map', show ? 'overlay-on' : 'overlay-off', layerid);
        },
    }).addTo(MAP);

    // a hack for printing; the printing system fails if there are any tile errors
    // try to catch those and create new transparent PNGs for missing tiles, to appease it
    function handleTileError (error) {
        error.tile.src = 'static/transparent_256x256.png';
    }
    MAP_LAYERS.forEach(function (maplayeroption) {
        maplayeroption.layer.on('tileerror', handleTileError);
    });

    // for printing, see initDownloadButtons()
    // this includes events to toggle the button between Download and Wait modes, which differs from the approach used by CSV exporter
    // and includes CSS hacks to modify the style of some elements in the printout, e.g. select element borders
    // see also initDownloadButtons() which has peripheral triggers, e.g. prepare the map, hide the print button, etc.
    MAP.printplugin = L.easyPrint({
      	sizeModes: ['Current'],  // no other eize really works, and makes the map vanish as it is resized for printing anyway; yuck
      	exportOnly: true,
        hidden: true,  // no UI button, we have our own
        // don't print controls... well, except...
        hideControlContainer: false,
        hideClasses: [
            // hide these other controls
            'leaflet-layerpicker-control',
            // within the choroplethlegend control which we do not hide, setPrintMode() sets certain CSS to show/hide those items
        ],
    }).addTo(MAP);

    // the TopoJSON layer of CTAs
    // and a custom control to color them forming a choropleth, and to change that coloring
    // but nothing's ever easy!
    // they decided later that they want to stick a tilelayer in between the fills and the boundary lines,
    // so there are in fact two JSON layers, and performSearchMap() manages both of them to highlight one, color the other, ...
    // the tilelayer then has a zindex within markerPane to fit it in between
    MAP.ctapolygonfills = L.topoJson(CTATOPOJSONDATA, {
        pane: 'shadowPane',
        style: CHOROPLETH_STYLE_NODATA,  // see performSearchMap() where these are reassigned based on filters
    })
    .addTo(MAP);

    MAP.ctapolygonbounds = L.topoJson(CTATOPOJSONDATA, {
        pane: 'tooltipPane',
        style: CHOROPLETH_BORDER_DEFAULT,  // see performSearchMap() where these are reassigned based on filters
    })
    .addTo(MAP);

    MAP.countypolygonfills = L.topoJson(COUNTYTOPOJSONDATA, {
        pane: 'shadowPane',
        style: CHOROPLETH_STYLE_NODATA_CLEAR,  // see performSearchMap() where these are reassigned based on filters
    })
    .addTo(MAP);

    MAP.countypolygonbounds = L.topoJson(COUNTYTOPOJSONDATA, {
        pane: 'tooltipPane',
        style: CHOROPLETH_BORDER_NONE,  // see performSearchMap() where these are reassigned based on filters
    })
    .addTo(MAP);

    // on map click, fill in the latlng coordinates as an address search and submit it
    MAP.on('click', function (event) {
        const lat = event.latlng.lat.toFixed(5);
        const lng = event.latlng.lng.toFixed(5);
        const address = `${lat},${lng}`;

        const $addressbox = $('div.data-filters input[type="text"][name="address"]');
        $addressbox.val(address);
        performSearch();
    });
}


function initMapTable () {
    const $readout_table = $('#map-table');
    const $tablefilter = $('#map-table-textfilter');
    const $tablefilterapplybutton = $('#map-table-textfilter-button');
    const $searchwidgets = $('div.data-filters input[type="text"], div.data-filters select');

    // the Select and Deselect buttons
    $readout_table.on('click', 'button[data-selected="false"]', function () {
        const lat = $(this).attr('data-lat');
        const lng = $(this).attr('data-lng');

        $searchwidgets.filter('[name="address"]').val(`${lat},${lng}`);
        performSearch();
    });
    $readout_table.on('click', 'button[data-selected="true"]', function () {
        $searchwidgets.filter('[name="address"]').val("");
        performSearch();
    });

    $tablefilterapplybutton.click(function () {
        applyMapTableFiltering();
    });
    $tablefilter.keydown(function () {
        if (event.key == 'Enter') $tablefilterapplybutton.click();
    });

    // table sorting, see performSearchMap() where the table is re-populated
    // and class SortableTable; there are interactions between sorting and hiding rows


	// ARIA tablist keyboard navigation: roving tabindex so Tab exits the list; left/right arrows move between tabs
	$('[role="tablist"]').each(function () {
		const $list = $(this);
		// Initialize: active tab gets tabindex=0, all others get tabindex=-1
		$list.find('a[role="tab"]').attr('tabindex', '-1');
		$list.find('a[role="tab"][aria-selected="true"]').attr('tabindex', '0');

		$list.on('keydown', 'a[role="tab"]', function (e) {
			const $tabs = $list.find('a[role="tab"]');
			const currentIndex = $tabs.index(this);
			let nextIndex = null;
			if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % $tabs.length;
			else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + $tabs.length) % $tabs.length;
			if (nextIndex !== null) {
				e.preventDefault();
				$tabs.attr('tabindex', '-1');
				$tabs.eq(nextIndex).attr('tabindex', '0').focus();
			} else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
				e.preventDefault();
			} else if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				$(this).tab('show');
			}
		});
	});

	// Keep roving tabindex in sync when a tab is activated by click
	$('[role="tablist"]').on('shown.bs.tab', 'a[role="tab"]', function () {
		const $list = $(this).closest('[role="tablist"]');
		$list.find('a[role="tab"]').attr('tabindex', '-1');
		$(this).attr('tabindex', '0');
	});


    // on tab change, if the newly-visible tab is the Map tab, the map may be broken because it had 0x0 size
    $('ul.nav-pills a[data-toggle="tab"]').on('shown.bs.tab', function (event) {
        const targetid = event.target.ariaControlsElements[0].id;
        if (targetid == 'map-or-table-map') {
            MAP.invalidateSize();
        }
    });
}


function initChoroplethControl () {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_picker = $choroplethlegend.find('.choropleth-legend-picker');
    const $choroplethlegend_colortheme = $choroplethlegend.find('.choropleth-legend-colortheme');
    const $choroplethlegend_minvalue = $choroplethlegend.find('.choropleth-legend-minvalue');
    const $choroplethlegend_maxvalue = $choroplethlegend.find('.choropleth-legend-maxvalue');
    const $choroplethlegend_gradient = $choroplethlegend.find('.choropleth-legend-legendgradient');

    const $choropleth_groups = {};
    CHOROPLETH_OPTIONS.forEach((vizopt) => {
        const $option = $('<option></option>').prop('value', vizopt.field).text(vizopt.label);
        if (! vizopt.group) {
            $option.appendTo($choroplethlegend_picker);
        }
        else {
            if (! $choropleth_groups[vizopt.group]) {
                $choropleth_groups[vizopt.group] = $('<optgroup></optgroup>').prop('label', vizopt.group).appendTo($choroplethlegend_picker);
            }
            $option.appendTo($choropleth_groups[vizopt.group]);
        }
    });

    $choroplethlegend_picker.change(() => {
        const picked = choroplethGetSelectionValue();
        performSearch();
        logGoogleAnalyticsEvent('map', 'choropleth', picked);
    });

    $choroplethlegend_colortheme.change(() => {
        performSearch();
    });
}


function initDataFilters () {
    // fill in the SELECT options from the configurable constants
    const $searchwidgets_site = $('div.data-filters select[name="site"]');
    const $searchwidgets_sex = $('div.data-filters select[name="sex"]');
    const $searchwidgets_race = $('div.data-filters select[name="race"]');
    const $searchwidgets_time = $('div.data-filters select[name="time"]');
    const $searchwidgets_type = $('div.data-filters select[name="type"]');
    const $searchwidgets_address = $('div.data-filters input[name="address"]');
    const $choroplethlegend_picker = $('div.data-filters select[name="whichchoropleth"]');

    const $submitbutton = $('#data-filters-submit1');
    const $resetbutton = $('#data-filters-reset1');

    SEARCHOPTIONS_CANCERSITE.forEach(function (option) {
        $(`<option value="${option.value}">${option.label}</option>`).appendTo($searchwidgets_site);
    });
    SEARCHOPTIONS_RACE.forEach(function (option) {
        $(`<option value="${option.value}">${option.label}</option>`).appendTo($searchwidgets_race);
    });
    SEARCHOPTIONS_SEX.forEach(function (option) {
        $(`<option value="${option.value}">${option.label}</option>`).appendTo($searchwidgets_sex);
    });
    SEARCHOPTIONS_TIME.forEach(function (option) {
        $(`<option value="${option.value}">${option.label}</option>`).appendTo($searchwidgets_time);
    });
    SEARCHOPTIONS_TYPE.forEach(function (option) {
        $(`<option value="${option.value}">${option.label}</option>`).appendTo($searchwidgets_type);
    });

    CHOROPLETH_OPTIONS.forEach((vizopt) => {
        $('<option></option>').prop('value', vizopt.field).text(vizopt.label).appendTo($choroplethlegend_picker);
    });

    if (getOptionCount('time') < 2) {  // since some datasets have only 1 option
        $searchwidgets_time.closest('div.filter-control').hide();
    }

    // add actions to the search widgets
    // the search widgets: select race/sex/cancer/time and trigger a search
    // some selections may need to force others, e.g. some cancer selections will force a sex selection
    const $searchwidgets = $('div.data-filters input[type="text"], div.data-filters select');
    const $filtersummary = $('div.data-filters-summary');

    $searchwidgets.change(function () {
        // before we submit the search, see if we need to select a specific sex for some sex-restricted cancer types
        const $this = $(this);
        if ($this.is($searchwidgets_site)) {
            const autopick_sex = CANCER_SEXES[$this.val()];
            if (autopick_sex) {
                $searchwidgets_sex.val(autopick_sex);
            }
        }
    });

    $searchwidgets_address.keydown(function () {
        if (event.key == 'Enter') $submitbutton.click();
    });

    // the anti-filters: Xs in the div.data-filters-summary which will clear a specific filter
    // how we clear the filter varies: most are select, one is text
    // at any rate, upon clearing the filter trigger its change to re-search
    $filtersummary.on('keypress', 'div', function (event) {
        if (event.key == 'Enter') $(this).click();  // ARIA/508 translate hitting enter as clicking
    });
    $filtersummary.on('click', '[data-filter]', function () {
        const whichfilter = $(this).closest('span').attr('data-filter');
        const $widget = $searchwidgets.filter(`[name="${whichfilter}"]`);

        if ($widget[0].tagName == 'SELECT') {
            // select element; reset to first option, whatever that is
            const value = $widget.find('option').first().prop('value');
            $widget.val(value).change();
        }
        else if ($widget[0].tagName == 'INPUT' && $widget.prop('type') == 'text') {
            // text element, blank its value
            $widget.val('').change();
        }
        else {
            throw "Clear filter: unknown filter type";
        }
    });

    // submit button and clear button
    $submitbutton.click(function () {
        performSearch();
    });

    $resetbutton.click(function () {
        resetFilters();
    });
}


function initFaqAccordion () {
    // in the FAQ, clicking a DT toggles the DD
    const $buttons = $('#learn-faq button.usa-accordion__button');
    $buttons.click(function (event) {
        const $this = $(this);
        const $definition = $this.closest('.usa-accordion__heading').next('.usa-accordion__content');
        const isvisible = $this.attr('aria-expanded') == 'true';

        if (isvisible) {
            $this.attr('aria-expanded', 'false');
            $definition.attr('hidden', '');
        }
        else {
            $this.attr('aria-expanded', 'true');
            $definition.removeAttr('hidden');
        }

        // don't try to follow the link, which is # instead of javascript:void(0) to satisfy WAVE
        event.preventDefault();
    });

    const $toggleall = $('#learn-faq .faqs_toggle button');
    $toggleall.click(function () {
        const $this = $(this);
        const allexpanded = $this.text() == 'Collapse All FAQs';

        if (allexpanded) {
            $buttons.filter('[aria-expanded="true"]').click();
            $this.text('Expand All FAQs');
        }
        else {
            $buttons.filter('[aria-expanded="false"]').click();
            $this.text('Collapse All FAQs');
        }
    });
}


function initTermsOfUse () {
    const $modal = $('#termsofusemodal');
    const $acceptbutton = $modal.find('button');
    const $main = $('main');
    const $footer = $('footer');
    const $header = $('header');

    // click the button = set the cookie and clear the modal
    $acceptbutton.click(function () {
        document.cookie = "termsaccepted=true;max-age=31536000";
        $modal.modal('hide');
        window.setTimeout(function () {
            $('#data-filters-type').focus();
        }, 0);
    });

    // unless we have a cookie set, go ahead and show the modal, triggering a resize event now to assert its size and position
    const hastermscookie = document.cookie.split(';').filter(item => item.indexOf('termsaccepted=true') >= 0).length;
    if (! hastermscookie) {
        setTimeout(function () {
            $modal.modal('show');
        }, 0.5 * 1000);
    }
}


function initGoogleAnalyticsHooks () {
    // the search widgets
    $('div.data-filters select[name="site"]').change(function () {
        const value = getLabelFor('site', $(this).val());
        logGoogleAnalyticsEvent('search', 'site', value);
    });
    $('div.data-filters select[name="sex"]').change(function () {
        const value = getLabelFor('sex', $(this).val());
        logGoogleAnalyticsEvent('search', 'sex', value);
    });
    $('div.data-filters select[name="race"]').change(function () {
        const value = getLabelFor('race', $(this).val());
        logGoogleAnalyticsEvent('search', 'race', value);
    });
    $('div.data-filters input[name="address"]').change(function () {
        const value = $(this).val();
        if (! value) return;
        logGoogleAnalyticsEvent('search', 'address', value);
    });

    // print/export stuff
    $('#printpagebutton').click(function () {
        logGoogleAnalyticsEvent('export', 'print');
    });
    $('#downloadoptions a[data-export="map"]').click(function () {
        logGoogleAnalyticsEvent('export', 'mapimage');
    });
    // $('#downloadoptions a[data-export="zonedata"]').click(function () {
    //     const value = $(this).attr('data-ctaid');
    //     logGoogleAnalyticsEvent('export', 'zonedata', value);
    // });
    // $('#downloadoptions a[data-export="alldata"]').click(function () {
    //     logGoogleAnalyticsEvent('export', 'alldata');
    // });

    // switching tab sections in the bottom Learn area
    $('#learn-text ul.nav a[data-toggle="tab"]').on('shown.bs.tab', function () {
        const value = $(this).text();  // text of the A that changed the tab selection
        logGoogleAnalyticsEvent('learn', 'tabchange', value);
    });

    // map events, including some reall custom mods to the controls to the custom controls to capture these events
    // MAP.layerpicker -- see the constructor's onLayerChange callback
}


//
// FUNCTIONS
//

function resetFilters() {
    const $searchwidgets_site = $('div.data-filters select[name="site"]');
    const $searchwidgets_sex = $('div.data-filters select[name="sex"]');
    const $searchwidgets_race = $('div.data-filters select[name="race"]');
    const $searchwidgets_time = $('div.data-filters select[name="time"]');
    const $searchwidgets_type = $('div.data-filters select[name="type"]');
    const $searchwidgets_address = $('div.data-filters input[name="address"]');

    $searchwidgets_site.val('AllSite');
    $searchwidgets_sex.val('Both');
    $searchwidgets_race.val('');
    $searchwidgets_time.val('05yrs');
    $searchwidgets_type.val('Zone');
    $searchwidgets_address.val('');

    performSearch();
}


function performSearch (announceResults=true) {
    toggleAddressSearchFailure(false);
    MAP.addressmarker.setLatLng([0, 0]).removeFrom(MAP);
    const $searchwidgets = $('div.data-filters input[type="text"], div.data-filters select');
    const $addrbox = $searchwidgets.filter('[name="address"]');

    const params = compileParams();
    if (params.address) {
        const isctaid = params.address.match(/^\s*((A|B)\d\d\d\d)\s*$/);
        const conainsctaid = params.address.match(/\(((A|B)\d\d\d\d)\)/);
        if (isctaid || conainsctaid) {
            const ctaid = isctaid ? isctaid[1] : conainsctaid[1];
            const cta = findCTAById(ctaid);
            if (cta) {
                params.ctaid = cta.feature.properties.ZoneIDOrig;
                params.ctaname = getAreaNameByGeoId(params.ctaid);
                params.bbox = cta.getBounds();
                performSearchReally(params, announceResults);
            }
            else {
                toggleAddressSearchFailure('Could not find that CTA');
            }
        }
        else {
            geocodeAddress(params.address, function (latlng) {
                if (! latlng) return toggleAddressSearchFailure('Could not find that address');
                const searchlatlng = [ latlng[0], latlng[1] ];
                const zone = findCTAContainingLatLng(searchlatlng);
                const county = findCountyContainingLatLng(searchlatlng);
                if (zone) {
                    params.ctaid = zone.feature.properties.ZoneIDOrig;
                    params.ctaname = getAreaNameByGeoId(params.ctaid);
                    params.latlng = searchlatlng;
                    params.bbox = zone.getBounds();
                    params.countyId = county.feature.properties.GEOID;
                    params.countyName = getAreaNameByGeoId(county.feature.properties.GEOID);
                    performSearchReally(params, announceResults);
                }
                else {
                    MAP.addressmarker.setLatLng(searchlatlng).addTo(MAP);
                    toggleAddressSearchFailure('Data not available for that location');
                    performSearchReally(params, announceResults);
                }
            });
        }
    }
    else {
        performSearchReally(params, announceResults);
    }
}


function performSearchReally (searchparams, announceResults = true) {
    const $search_results_status = $('#search-results-status');
    $search_results_status.text('');

    performSearchMap(searchparams);
    const search_result_summaries = [
        performSearchPlaces(searchparams),
        performSearchIncidenceBarChart(searchparams),
        performSearchIncidenceReadout(searchparams),
        performSearchDemographics(searchparams),
    ].filter(Boolean);

    if (announceResults) {
        window.setTimeout(function () {
            $search_results_status.text(search_result_summaries.join(' '));
        }, 0);
    }
    
    // performSearchUpdateDataDownloadLinks(searchparams); // commented out until file downloads addressed

    // done, update the URL params that got us here
    updateUrlParams();
}


function performSearchDemographics (searchparams) {
    let demogdata_zone;
    if (searchparams.ctaid) {
        demogdata_zone = DATA_DEMOGS.filter(function (row) { return row.GeoID == searchparams.ctaid && row.Years == searchparams.time; })[0];
    }

    const demogdata_state = DATA_DEMOGS.filter(function (row) { return row.GeoID == SITE_CONSTANTS.ctaid && row.Years == searchparams.time; })[0];
    const demogdata_county = DATA_DEMOGS.filter(function (row) { return row.GeoID == searchparams.countyId && row.Years == searchparams.time; })[0];
    const demogdata_nation = DATA_DEMOGS.filter(function (row) { return row.GeoID == 'US' && row.Years == searchparams.time; })[0];

    const $demographics_section = $('#demographic-tables');
    const $ctastats = $demographics_section.find('[data-region="cta"]');
    const $countystats = $demographics_section.find('[data-region="county"]');
    const $nationstats = $demographics_section.find('[data-region="nation"]');

    $demographics_section.attr('aria-busy', 'true');

    // show/hide the County, the Zone, and Nationwide cells/columns
    $nationstats.show();

    if (searchparams.ctaid && searchparams.type == 'Zone') {
        $ctastats.show();
    }
    else {
        $ctastats.hide();
    }

    if (searchparams.countyId) {
        $countystats.show();
    }
    else {
        $countystats.hide();
    }

    // fill in the blanks: the CTA name and ID
    let ctanametext = searchparams.ctaname;
    if (searchparams.countyId && searchparams.type == 'County') {
        ctanametext = searchparams.countyName;
    } else if (searchparams.ctaid && searchparams.type == 'Zone') {
        ctanametext = `Zone = ${searchparams.ctaname} (${searchparams.ctaid})`;
    } else {
        ctanametext = SITE_CONSTANTS.stateName;
    }
    $demographics_section.find('span[data-statistics="ctaname"]').text(ctanametext);

    // fill in the blanks: demographics
    // go over the DEMOGRAPHIC_TABLES which we used to construct the table, and fill in the corresponding values for CTA & Statewide demographics
    DEMOGRAPHIC_TABLES.forEach(function (tableinfo) {
        tableinfo.rows.forEach(function (tablerowinfo) {
            const $slots_cta = $demographics_section.find(`span[data-region="cta"][data-statistic="${tablerowinfo.field}"]`);
            const value_cta = demogdata_zone ? formatFieldValue(demogdata_zone[tablerowinfo.field], tablerowinfo.format) : "";
            $slots_cta.text(value_cta);

            const $slots_county = $demographics_section.find(`span[data-region="county"][data-statistic="${tablerowinfo.field}"]`);
            const value_county = demogdata_county ? formatFieldValue(demogdata_county[tablerowinfo.field], tablerowinfo.format) : "";
            $slots_county.text(value_county);

            const $slots_state = $demographics_section.find(`span[data-region="state"][data-statistic="${tablerowinfo.field}"]`);
            const value_state = demogdata_state ? formatFieldValue(demogdata_state[tablerowinfo.field], tablerowinfo.format) : "";
            $slots_state.text(value_state);

            const $slots_nation = $demographics_section.find(`span[data-region="nation"][data-statistic="${tablerowinfo.field}"]`);
            const value_nation = formatFieldValue(demogdata_nation[tablerowinfo.field], tablerowinfo.format);
            $slots_nation.text(value_nation);
        });
    });

    $demographics_section.attr('aria-busy', 'false');

    const include_cta = searchparams.ctaid && searchparams.type == 'Zone';
    const include_county = searchparams.countyId;
    const include_nation = true;
    const demographic_summary = [`Demographics updated for ${ctanametext}.`];
    DEMOGRAPHIC_TABLES.forEach(function (tableinfo) {
        demographic_summary.push(`${tableinfo.title}.`);
        tableinfo.rows.forEach(function (tablerowinfo) {
            const row_summary = [tablerowinfo.label];

            if (include_cta) {
                row_summary.push(`Zone: ${formatFieldValue(demogdata_zone[tablerowinfo.field], tablerowinfo.format)}`);
            }

            if (include_county) {
                row_summary.push(`County: ${formatFieldValue(demogdata_county[tablerowinfo.field], tablerowinfo.format)}`);
            }

            row_summary.push(`Statewide: ${formatFieldValue(demogdata_state[tablerowinfo.field], tablerowinfo.format)}`);

            if (include_nation) {
                row_summary.push(`Nationwide: ${formatFieldValue(demogdata_nation[tablerowinfo.field], tablerowinfo.format)}`);
            }

            demographic_summary.push(`${row_summary.join(', ')}.`);
        });
    });

    return demographic_summary.join(' ');
}


function performSearchPlaces (searchparams) {
    const $placesslot = $('#places-area');
    $placesslot.attr('aria-busy', 'true');
    $placesslot.empty();

    if (! searchparams.ctaid && ! searchparams.countyId) {
        $placesslot.attr('aria-busy', 'false');
        updateFilterSummary(searchparams);
        return;
    }

    const counties = DATA_CTACOUNTY.filter(row => row.ZoneIDOrig == searchparams.ctaid).map(row => `${row.County} County`);
    const cities = DATA_CTACITY.filter(row => row.ZoneIDOrig == searchparams.ctaid).map(row => row.City);
    counties.sort();
    cities.sort();

    $("<h3></h3>").text('Location Details').appendTo($placesslot);

    const places_summary = ['Location details updated.'];
    if (searchparams.ctaid) {
        const text = searchparams.ctaname + ' (' + searchparams.ctaid + ')'
        const $block = $("<div ></div>").html(`<b class='subtitle'>Zone: </b>`).appendTo($placesslot);
        $("<span></span>").text(text).appendTo($block);
        places_summary.push(`Zone: ${text}.`);
    }
    if (counties.length) {
        const text = counties.join(', ');
        const $block = $('<div></div>').html(`<b class='subtitle'>County: </b>`).appendTo($placesslot);
        $('<span></span>').text(text).appendTo($block);
        places_summary.push(`County: ${text}.`);
    }
    if (cities.length && searchparams.ctaid) {
        const text = cities.join(', ');
        const $block = $('<div></div>').html(`<b class='subtitle'>Places: </b>`).appendTo($placesslot);
        $('<span></span>').text(text).appendTo($block);
        places_summary.push(`Places: ${text}.`);
    }

    $placesslot.attr('aria-busy', 'false');
    updateFilterSummary(searchparams);    
    return places_summary.join(' ');
}


function updateFilterSummary (searchparams) {
    const $summaryContainer = $('#data-filters-summary');
    $summaryContainer.find('.filters-list').remove();
    let summaryHtml = '<div class="filters-list" style="margin-top: 10px;">';

    $('.data-filters .filter-control').each(function () {
        let label = $(this).find('label').text().trim();
        const input = $(this).find('select, input');
        if (! input.length) return;

        let value = input.val() ? input.val().trim() : 'Not Selected';

        if (input.is('select')) {
            value = input.find('option:selected').text().trim();
        }

        if (label.includes('Area Type')) {
            if (searchparams.type == "Zone" && searchparams.ctaid) {
                true; // okay to include this field
            } else if (searchparams.type == "County" && searchparams.countyName) {
                true; // okay to include this field
            } else {
                return;
            }
        }

        if (label.includes('Location Search')) {
            if (searchparams.type == "Zone" && searchparams.ctaid) {
                label = "Location"
                value = searchparams.ctaname + ' (' + searchparams.ctaid + ')';
            } else if (searchparams.type == "County" && searchparams.countyName) {
                label = "Location"
                value = searchparams.countyName;
            } else {
                return;
            }
        }

        summaryHtml += `<div style="margin-bottom: 5px;">
                            <span class="subtitle" >${label}:</span> <span style="font-weight: bold;">${value}</span>
                        </div>`;
    });

    summaryHtml += '</div>';

    $summaryContainer.append(summaryHtml);
}


function performSearchIncidenceReadout (searchparams) {
    const $incidence_section = $('#incidence-title');
    const $incidence_readouts = $('#incidence-readouts');
    $incidence_readouts.attr('aria-busy', 'true');

    let ctanametext = searchparams.ctaname;
    if (searchparams.countyId && searchparams.type == 'County') {
        ctanametext = searchparams.countyName;
    } else if (searchparams.ctaid && searchparams.type == 'Zone') {
        ctanametext = `Zone = ${searchparams.ctaname} (${searchparams.ctaid})`;
    } else {
        ctanametext = SITE_CONSTANTS.stateName;
    }
    $incidence_section.find('span[data-statistics="ctaname"]').text(ctanametext);

    // incidence data is three rows: cases & incidence rate, for the selected Zone, the Statewide, and Nationwide
    // the race does not filter a row, but rather determines which fields are the relevant incidence/MOE numbers
    //
    // note that we could end up with 0 rows e.g. there is no row for Male Uterine nor Female Prostate
    // we could also end up with null values for some data, e.g. low sample sizes so they chose not to report a value
    let cancerdata_cta;
    if (searchparams.ctaid) {
        cancerdata_cta = DATA_CANCER.filter(row => row.GeoID == searchparams.ctaid && row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)[0];
    } else if (searchparams.countyId) {
        cancerdata_cta = DATA_CANCER.filter(row => row.GeoID == searchparams.countyId && row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)[0];
    } else {
        cancerdata_cta = DATA_CANCER.filter(row => row.GeoType == 'State' && row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)[0];
    }

    const cancerdata_state = DATA_CANCER.filter(row => row.GeoID == SITE_CONSTANTS.ctaid && row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)[0];
    const cancerdata_county = DATA_CANCER.filter(row => row.GeoID == searchparams.countyId && row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)[0];
    const cancerdata_nation = DATA_CANCER.filter(row => row.GeoID == 'US' && row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)[0];

    let cta_lci, cta_uci, cta_aair;
    let text_cases_cta = '*';
    let text_aair_cta = '*';
    let text_lciuci_cta = '';
    if (cancerdata_cta) {
        const value_cases = searchparams.race ? cancerdata_cta[`${searchparams.race}_Cases`] : cancerdata_cta.Cases;
        const value_aair = searchparams.race ? cancerdata_cta[`${searchparams.race}_AAIR`] : cancerdata_cta.AAIR;
        const value_lci = searchparams.race ? cancerdata_cta[`${searchparams.race}_LCI`] : cancerdata_cta.LCI;
        const value_uci = searchparams.race ? cancerdata_cta[`${searchparams.race}_UCI`] : cancerdata_cta.UCI;

        const has_cases = ! isNaN(parseInt(value_cases));
        const has_aair = ! isNaN(parseFloat(value_cases));

        if (has_cases) text_cases_cta = value_cases.toLocaleString();
        if (has_aair) text_aair_cta = value_aair.toFixed(1);

        if (has_cases && has_aair) {
            const lcitext = (searchparams.race ? cancerdata_cta[`${searchparams.race}_LCI`] : cancerdata_cta.LCI).toFixed(1);
            const ucitext = (searchparams.race ? cancerdata_cta[`${searchparams.race}_UCI`] : cancerdata_cta.UCI).toFixed(1);
            text_lciuci_cta = `(${lcitext}, ${ucitext})`;
        }

        // tacked on months later, a need to stow these for some comparison charts
        cta_aair = value_aair;
        cta_lci = value_lci;
        cta_uci = value_uci;
    }

    let state_lci, state_uci, state_aair;
    let text_cases_state = '*';
    let text_aair_state = '*';
    let text_lciuci_state = '';
    if (cancerdata_state) {
        const value_cases = searchparams.race ? cancerdata_state[`${searchparams.race}_Cases`] : cancerdata_state.Cases;
        const value_aair = searchparams.race ? cancerdata_state[`${searchparams.race}_AAIR`] : cancerdata_state.AAIR;
        const value_lci = searchparams.race ? cancerdata_state[`${searchparams.race}_LCI`] : cancerdata_state.LCI;
        const value_uci = searchparams.race ? cancerdata_state[`${searchparams.race}_UCI`] : cancerdata_state.UCI;

        const has_cases = ! isNaN(parseInt(value_cases));
        const has_aair = ! isNaN(parseFloat(value_cases));

        if (has_cases) text_cases_state = value_cases.toLocaleString();
        if (has_aair) text_aair_state = value_aair.toFixed(1);

        if (has_cases && has_aair) {
            const lcitext = (searchparams.race ? cancerdata_state[`${searchparams.race}_LCI`] : cancerdata_state.LCI).toFixed(1);
            const ucitext = (searchparams.race ? cancerdata_state[`${searchparams.race}_UCI`] : cancerdata_state.UCI).toFixed(1);
            text_lciuci_state = `(${lcitext}, ${ucitext})`;
        }

        // tacked on months later, a need to stow these for some comparison charts
        state_aair = value_aair;
        state_lci = value_lci;
        state_uci = value_uci;
    }

    let county_lci, county_uci, county_aair;
    let text_cases_county = '*';
    let text_aair_county = '*';
    let text_lciuci_county = '';
    if (cancerdata_county) {
        const value_cases = searchparams.race ? cancerdata_county[`${searchparams.race}_Cases`] : cancerdata_county.Cases;
        const value_aair = searchparams.race ? cancerdata_county[`${searchparams.race}_AAIR`] : cancerdata_county.AAIR;
        const value_lci = searchparams.race ? cancerdata_county[`${searchparams.race}_LCI`] : cancerdata_county.LCI;
        const value_uci = searchparams.race ? cancerdata_county[`${searchparams.race}_UCI`] : cancerdata_county.UCI;

        const has_cases = ! isNaN(parseInt(value_cases));
        const has_aair = ! isNaN(parseFloat(value_cases));

        if (has_cases) text_cases_county = value_cases.toLocaleString();
        if (has_aair) text_aair_county = value_aair.toFixed(1);

        if (has_cases && has_aair) {
            const lcitext = (searchparams.race ? cancerdata_county[`${searchparams.race}_LCI`] : cancerdata_county.LCI).toFixed(1);
            const ucitext = (searchparams.race ? cancerdata_county[`${searchparams.race}_UCI`] : cancerdata_county.UCI).toFixed(1);
            text_lciuci_county = `(${lcitext}, ${ucitext})`;
        }

        // tacked on months later, a need to stow these for some comparison charts
        county_aair = value_aair;
        county_lci = value_lci;
        county_uci = value_uci;
    }

    let nation_lci, nation_uci, nation_aair;
    let text_cases_nation = '*';
    let text_aair_nation = '*';
    let text_lciuci_nation = '';
    if (cancerdata_nation) {
        const value_cases = searchparams.race ? cancerdata_nation[`${searchparams.race}_Cases`] : cancerdata_nation.Cases;
        const value_aair = searchparams.race ? cancerdata_nation[`${searchparams.race}_AAIR`] : cancerdata_nation.AAIR;
        const value_lci = searchparams.race ? cancerdata_nation[`${searchparams.race}_LCI`] : cancerdata_nation.LCI;
        const value_uci = searchparams.race ? cancerdata_nation[`${searchparams.race}_UCI`] : cancerdata_nation.UCI;

        const has_cases = ! isNaN(parseInt(value_cases));
        const has_aair = ! isNaN(parseFloat(value_cases));

        if (has_cases) text_cases_nation = value_cases.toLocaleString();
        if (has_aair) text_aair_nation = value_aair.toFixed(1);

        if (has_cases && has_aair) {
            const lcitext = (searchparams.race ? cancerdata_nation[`${searchparams.race}_LCI`] : cancerdata_nation.LCI).toFixed(1);
            const ucitext = (searchparams.race ? cancerdata_nation[`${searchparams.race}_UCI`] : cancerdata_nation.UCI).toFixed(1);
            text_lciuci_nation = `(${lcitext}, ${ucitext})`;
        }

        // tacked on months later, a need to stow these for some comparison charts
        nation_aair = value_aair;
        nation_lci = value_lci;
        nation_uci = value_uci;
    }

    // show/hide the Zone/County/State/Nationwide columns (well, actually, each individual cell)
    if (searchparams.ctaid && searchparams.type == 'Zone') {
        $incidence_readouts.find('[data-region="cta"]').show();
    }
    else {
        $incidence_readouts.find('[data-region="cta"]').hide();
    }

    if (cancerdata_county) {
        $incidence_readouts.find('[data-region="county"]').show();
    }
    else {
        $incidence_readouts.find('[data-region="county"]').hide();
    }

    $incidence_readouts.find('[data-region="nation"]').show();

    // now fill in the blanks
    $incidence_readouts.find('span[data-region="cta"][data-statistic="cases"]').text(text_cases_cta);
    $incidence_readouts.find('span[data-region="cta"][data-statistic="aair"]').text(text_aair_cta);
    $incidence_readouts.find('span[data-region="cta"][data-statistic="lciuci"]').text(text_lciuci_cta);

    $incidence_readouts.find('span[data-region="state"][data-statistic="cases"]').text(text_cases_state);
    $incidence_readouts.find('span[data-region="state"][data-statistic="aair"]').text(text_aair_state);
    $incidence_readouts.find('span[data-region="state"][data-statistic="lciuci"]').text(text_lciuci_state);

    $incidence_readouts.find('span[data-region="county"][data-statistic="cases"]').text(text_cases_county);
    $incidence_readouts.find('span[data-region="county"][data-statistic="aair"]').text(text_aair_county);
    $incidence_readouts.find('span[data-region="county"][data-statistic="lciuci"]').text(text_lciuci_county);

    $incidence_readouts.find('span[data-region="nation"][data-statistic="cases"]').text(text_cases_nation);
    $incidence_readouts.find('span[data-region="nation"][data-statistic="aair"]').text(text_aair_nation);
    $incidence_readouts.find('span[data-region="nation"][data-statistic="lciuci"]').text(text_lciuci_nation);

    // part 2
    // tacked on several months later, a candle chart (sort of) for the LCI/UCI/AAIR of these regions
    // but existing candle chart UIs aen't suited, as they want a really custom UI
    const $candlechart_cta = $incidence_readouts.find('span.ucilcicandlechart[data-region="cta"]');
    const $candlechart_state = $incidence_readouts.find('span.ucilcicandlechart[data-region="state"]');
    const $candlechart_county = $incidence_readouts.find('span.ucilcicandlechart[data-region="county"]');
    const $candlechart_nation = $incidence_readouts.find('span.ucilcicandlechart[data-region="nation"]');

    let minlci = (nation_lci && nation_uci) ? Math.min(cta_lci, state_lci, nation_lci) : Math.min(cta_lci, state_lci);
    let maxuci = (nation_lci && nation_uci) ? Math.max(cta_uci, state_uci, nation_uci) : Math.max(cta_uci, state_uci);
    minlci -= 0.2 * (maxuci - minlci);  // pad both sides of the chart slightly
    maxuci += 0.2 * (maxuci - minlci);  // so even very broad CIs have some breathing space
    //minlci *= 0.8;  // an alternative padding mechanism of simply multiplying the LCI and UCI
    //maxuci *= 1.2;  // but if course, this REALLY broadens the range a bit too much

    updateCandleChart($candlechart_cta, 'Selected Area', cta_aair, cta_lci, cta_uci, minlci, maxuci);
    updateCandleChart($candlechart_state, SITE_CONSTANTS.ctaid, state_aair, state_lci, state_uci, minlci, maxuci);
    updateCandleChart($candlechart_county, 'County', county_aair, county_lci, county_uci, minlci, maxuci);
    updateCandleChart($candlechart_nation, 'US', nation_aair, nation_lci, nation_uci, minlci, maxuci);

    // fill in some text describing the filtering applied to the data
    {
        const yearText = getLabelFor('time', searchparams.time);
        const siteText = getLabelFor('site', searchparams.site);
        const sexText = getLabelFor('sex', searchparams.sex);
        const raceText = getLabelFor('race', searchparams.race);
        const filterText = `Filtered to ${siteText}, ${yearText}, ${sexText}, ${raceText}`;
        const include_cta = searchparams.ctaid != SITE_CONSTANTS.ctaid;
        const incidence_summary = [`Cancer statistics updated for ${ctanametext}. ${filterText}.`];
        if (include_cta) {
            incidence_summary.push(`${searchparams.type}: ${text_cases_cta} cases, age-adjusted incidence rate ${text_aair_cta} ${text_lciuci_cta}.`);
        }
        incidence_summary.push(`Statewide: ${text_cases_state} cases, age-adjusted incidence rate ${text_aair_state} ${text_lciuci_state}.`);
        incidence_summary.push(`Nationwide: ${text_cases_nation} cases, age-adjusted incidence rate ${text_aair_nation} ${text_lciuci_nation}.`);

        $incidence_readouts.find('#incidence-readouts-description').text(filterText);
        $incidence_readouts.attr('aria-busy', 'false');
        return incidence_summary.join(' ');
    }
}


function performSearchIncidenceBarChart (searchparams) {
    const $chart_section  = $('#filters-and-aairbarchart');
    $chart_section.attr('aria-busy', 'true');
    $chart_section.find('span[data-statistic="cancersite"]').text( getLabelFor('site', searchparams.site) );
    $chart_section.find('span[data-statistics="ctaname"]').text(searchparams.ctaname);

    let ctanametext = searchparams.ctaname;
    if (searchparams.countyId && searchparams.type == 'County') {
        ctanametext = searchparams.countyName;
    } else if (searchparams.ctaid && searchparams.type == 'Zone') {
        ctanametext = `Zone = ${searchparams.ctaname} (${searchparams.ctaid})`;
    } else {
        ctanametext = SITE_CONSTANTS.stateName;
    }

    $chart_section.find('span[data-statistics="ctaname"]').text(ctanametext);
    if (! searchparams.countyId && ! searchparams.ctaid) {
        $chart_section.find('span[data-statistics="ctaname"]').text(SITE_CONSTANTS.stateName);
    }

    // incidence chart is multiple rows: filter by CTA+cancer+time, but keep data for all sexes
    // note that we could end up with 0 rows for some of these, e.g. Male Uterine nor Female Prostate, so undefined is a condition to handle
    let incidencedata;
    if (searchparams.ctaid) {
        incidencedata = DATA_CANCER.filter(row => row.GeoID == searchparams.ctaid && row.Years == searchparams.time && row.Cancer == searchparams.site);
    } else if (searchparams.countyId) {
        incidencedata = DATA_CANCER.filter(row => row.GeoID == searchparams.countyId && row.Years == searchparams.time && row.Cancer == searchparams.site);
    } else {
        incidencedata = DATA_CANCER.filter(row => row.GeoType == 'State' && row.Years == searchparams.time && row.Cancer == searchparams.site);
    }

    const incidencebysex = {};
    SEARCHOPTIONS_SEX.forEach(function (sexoption) {
        incidencebysex[sexoption.value] = incidencedata.filter(row => row.Sex == sexoption.value)[0];
    });

    // form the chart series for consumption by Highcharts
    // race options form the categories, the sex options form the series
    const barchart_categories = SEARCHOPTIONS_RACE.map(function (raceoption) {
        return getLabelFor('race', raceoption.value);
    });
    const chartseries = SEARCHOPTIONS_SEX.map(function (sexoption) {
        const incidencedatarow = incidencebysex[sexoption.value];  // the data row from above

        const series = {  // Highcharts format: name, color, data[]
            name: sexoption.label,
            color: BARCHART_COLORS_SEX[sexoption.value],
            data: SEARCHOPTIONS_RACE.map(function (raceoption) {  // values in the series, corresponding to the barchart_categories = AAIR for each race option
                if (! incidencedatarow) return 0;  // no data for this sex = return all-0s
                const field = raceoption.value ? `${raceoption.value}_AAIR` : 'AAIR';  // AAIR=total overall incidence; X_AAIR=incidence rate for a given race

                let value = incidencedatarow[field];
                if (! value) value = 0;  // null becomes 0, for hackChartForNullValues()

                return value;
            }),
        };

        return series;
    });

    // chart it!

    // a special hack here to insert "data not calculated" text any place where data are 0
    // for this dataset, we know that 0 never happens and above we set nulls to be 0 for our purposes
    // we also have data labels so there will be a value label with the text 0 in it
    // the hack is to, after the chart draws, look for these labels that say "0" and replace their text
    // const hackChartForNullValues = function () {
    //     $('#incidence-barchart g.highcharts-data-label tspan').each(function () {
    //         const $this = $(this);

    //         if ($this.text() == '0') {
    //             $this.text('Data cannot be calculated').get(0).classList.add('lighten');
    //         }
    //     });
    // };

    Highcharts.chart('incidence-barchart', {
        chart: {
            type: 'bar',
            // events: {
            //     load: hackChartForNullValues,
            // },
        },
        plotOptions: {
            series: {
                groupPadding: 0.1,
                maxPointWidth: 8,
                borderColor: "black",
                animation: {
                    duration: 0,
                },
                accessibility: {
                    pointDescriptionFormatter: function (point) {
                        return `${point.category}, ${point.series.name}, AAIR ${point.y}`;
                    },
                },
            },
            bar: {
                dataLabels: {
                    enabled: true,
                    allowOverlap: true,
                    crop: false,
                    overflow: 'none',
                    useHTML: true,
                    formatter: function () {
                        if (this.y === 0 || this.y === null) {
                            return '<span style="font-size: 15px; color: #666; position: relative; top: 5px;">*</span>';
                        } else {
                            return '<span style="font-size: 10px;">' + this.y + '</span>';
                        }
                    },
                },
            },
        },
        legend: {
            enabled: false,
        },
        title: null,
        xAxis: {
            categories: barchart_categories,
            title: {
                text: null
            },
            labels: {
                style: {
                    fontSize: '16px', // Increase x-axis labels size
                }
            },
        },
        yAxis: {
            min: 0,
            title: {
                text: null,
            },
            labels: {
                style: {
                    fontSize: '13px', // Increase x-axis labels size
                }
            }
        },
        tooltip: {
            enabled: true,
            useHTML: true,
            formatter: function () {
                return this.series.name;
            },
            positioner: function (labelWidth, labelHeight, point) {
                return {
                x: point.plotX + this.chart.plotLeft + 40,
                y: point.plotY + this.chart.plotTop - labelHeight / 2
                };
            }
        },
        credits: {
            enabled: false,
        },
        series: chartseries,
    });

    // the table of the same data as in the barchart
    const $tableslots = $('#incidence-barchart-table span[data-statistic]');
    SEARCHOPTIONS_RACE.map(function (raceoption) {
        SEARCHOPTIONS_SEX.map(function (sexoption) {
            const slotname = `AAIR-${raceoption.value}-${sexoption.value}`;
            let aair;
            try {
                // will fail if there is no data at all e.g. female prostate cancer
                aair = raceoption.value ? incidencebysex[sexoption.value][`${raceoption.value}_AAIR`] : incidencebysex[sexoption.value].AAIR;
            } catch {
            }
            $tableslots.filter(`[data-statistic="${slotname}"]`).text(aair ? aair.toFixed(1) : "");
        });
    });

    // fill in some text describing the filtering applied to the data
    {
        const yearText = getLabelFor('time', searchparams.time);
        const siteText = getLabelFor('site', searchparams.site);
        const sexText = getLabelFor('sex', searchparams.sex);
        const raceText = getLabelFor('race', searchparams.race);
        const filterText = `Filtered to ${siteText}, ${yearText}, ${sexText}, ${raceText}`;
        $('#incidence-barchart-description').text(filterText);
        $chart_section.attr('aria-busy', 'false');
        return `Age-adjusted incidence rates chart updated for ${ctanametext}. ${filterText}.`;
    }
}


function performSearchMap (searchparams) {
    MAP.ctapolygonbounds.eachLayer((layer) => {
        layer.setStyle(CHOROPLETH_BORDER_DEFAULT);
    })

    MAP.countypolygonbounds.eachLayer((layer) => {
        layer.setStyle(CHOROPLETH_BORDER_NONE);
    })

    MAP.ctapolygonfills.eachLayer((layer) => { 
        layer.setStyle(Object.assign({}, CHOROPLETH_STYLE_NODATA));
    })

    MAP.countypolygonfills.eachLayer((layer) => { 
        layer.setStyle(Object.assign({}, CHOROPLETH_STYLE_NODATA_CLEAR));
    })

    // if we were given a bbox, zoom to it
    if (searchparams.bbox) {
        MAP.fitBounds(searchparams.bbox.pad(0.25));
    } else {
        MAP.fitBounds(SITE_CONSTANTS.MAP_BBOX);
    }

    // if a latlng was given in the search, place the marker
    if (searchparams.latlng) {
        MAP.addressmarker.setLatLng(searchparams.latlng).addTo(MAP);
    }
    else {
        MAP.addressmarker.setLatLng([0, 0]).removeFrom(MAP);
    }

    // choropleth calculations
    // whether this applies to counties or zones or whatever on map, calculations are still from DATA_CANCER and DATA_DEMOGS
    // the choice of value used to calculate and color, is selected by the choropleth selection

    const rankthemby = choroplethGetSelectionValue();
    const rankthemby_text = choroplethGetSelectionLabel();
    const vizopt = CHOROPLETH_OPTIONS.filter(function (vizopt) { return vizopt.field == rankthemby; })[0];
    const colortheme = choroplethGetColorTheme();
    const colorramp = vizopt.colorramp[colortheme];
    const colors = vizopt.colorramp[colortheme].map(t => t.fillColor);

    // make up a dict of CTA scores for all CTA Zones, ZoneID => score
    // also, since we'll use the results later keep a tabular listing as well with additional info such as the area name
    let ctascores = {};
    let tabularscores = [];
    let optiontype;

    if (['Cases', 'AAIR'].indexOf(rankthemby) != -1) {  // the special case for AAIR/Cases incidence data
        optiontype = 'cancer';

        DATA_CANCER
        .filter(row => row.GeoID != 'US')
        .filter(row => row.GeoID != SITE_CONSTANTS.ctaid)
        .filter(row => row.Years == searchparams.time && row.Cancer == searchparams.site && row.Sex == searchparams.sex)
        .filter((row) => {
            const isctazone = (typeof row.GeoID == 'string' ? row.GeoID : row.GeoID.toString()).match(/^(A|B)\d+/);
            if (searchparams.type == 'Zone' && isctazone) return true;
            if (searchparams.type == 'County' && ! isctazone) return true;
        })
        .forEach((row) => {
            let choropleth_score;
            switch (rankthemby) {
                case 'Cases':
                    choropleth_score = searchparams.race ? row[`${searchparams.race}_Cases`] : row.Cases;
                    break;
                case 'AAIR':
                    choropleth_score = searchparams.race ? row[`${searchparams.race}_AAIR`] : row.AAIR;
                    break;
            }
            ctascores[row.GeoID] = choropleth_score;

            tabularscores.push(Object.assign({}, row, {choropleth_score}));
        });
    }
    else {  // demographic data
        optiontype = 'demographic';

        DATA_DEMOGS
        .filter(row => row.GeoID != 'US')
        .filter(row => row.GeoID != SITE_CONSTANTS.ctaid)  // only 1 demog row per CTZ Zone, so only filtering is Not Statewide
        .filter(row => row.GeoType == searchparams.type && row.Years == searchparams.time)
        .forEach((row) => {
            const choropleth_score = row[rankthemby];  // the control's selected value = a CHOROPLETH_OPTIONS "field" = a literal CSV column name
            ctascores[row.GeoID] = choropleth_score;

            tabularscores.push(Object.assign({}, row, {choropleth_score}));
        });
    }

    // find the min and max, and send it to the display
    const allscores = Object.values(ctascores).filter(function (score) { return score; });
    const scoringmin = Math.min(...allscores);
    const scoringmax = Math.max(...allscores);
    const legendformat = CHOROPLETH_OPTIONS.filter(function (vizopt) { return vizopt.field == rankthemby; })[0].format;
    const scoremintext = scoringmin == Infinity ? 'No Data' : formatFieldValue(scoringmin, legendformat);
    const scoremaxtext = scoringmax == -Infinity ? 'No Data' : formatFieldValue(scoringmax, legendformat);
    choroplethSetMinMax(scoremintext, scoremaxtext);

    // update the color ramp gradient in the control
    choroplethSetGradientColors(colors);

    // find quantiles to make up X classes (X = length of colors), for use in the choropleth assignments coming up
    // thanks to buboh at https://stackoverflow.com/questions/48719873/how-to-get-median-and-quartiles-percentiles-of-an-array-in-javascript-or-php
    const asc = arr => arr.sort((a, b) => a - b);
    const quantile = (arr, q) => {
        const sorted = asc(arr);
        const pos = ((sorted.length) - 1) * q;
        const base = Math.floor(pos);
        const rest = pos - base;
        if ((sorted[base + 1] !== undefined)) {
            return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
        } else {
            return sorted[base];
        }
    };

    const scorebreaks = [];
    for (let i=1; i<colors.length; i++) {
        scorebreaks.push(quantile(allscores, i * (1.0 / colors.length)));
    }

    function getBucketForScore (score, scorebreaks) {
        const bucket = scorebreaks.filter(b => score >= b).length + 1;
        return bucket;
    }

    if (searchparams.type == 'Zone') {
        // highlight the selected CTA
        MAP.ctapolygonbounds.eachLayer((layer) => {
            const ctaid = layer.feature.properties.ZoneIDOrig;
            const istheone = ctaid == searchparams.ctaid;
            const score = ctascores[ctaid];
            const style = {};

            if (istheone) {
                Object.assign(style, CHOROPLETH_BORDER_SELECTED);
                layer.bringToFront();
            }
            else {
                Object.assign(style, CHOROPLETH_BORDER_DEFAULT);
            }

            if (optiontype == 'cancer' && (score == null || score == undefined || score == "")) {
                Object.assign(style, CHOROPLETH_STYLE_NODATA, { fillPattern: MAP.pattern_stripes });
            }
            else {
                const bucket = getBucketForScore(score, scorebreaks);
                const thisstyle = colorramp[bucket - 1];
                Object.assign(style, thisstyle, { fillPattern: undefined });
            }

            layer.setStyle(style);
        });
    } else if (searchparams.type == "County") {        
        // clear the zone borders
        MAP.ctapolygonbounds.eachLayer((layer) => {
            layer.setStyle({ color: null });
        })

        // highlight the selected CTA
        MAP.countypolygonbounds.eachLayer((layer) => {
            const ctaid = layer.feature.properties.GEOID;
            const istheone = ctaid == searchparams.countyId;
            const score = ctascores[ctaid];
            const style = {};

            if (istheone) {
                Object.assign(style, CHOROPLETH_BORDER_SELECTED);
                layer.bringToFront();
            }
            else {
                Object.assign(style, CHOROPLETH_BORDER_DEFAULT);
            }

            if (optiontype == 'cancer' && (score == null || score == undefined || score == "")) {
                Object.assign(style, CHOROPLETH_STYLE_NODATA, { fillPattern: MAP.pattern_stripes });
            }
            else {
                const bucket = getBucketForScore(score, scorebreaks);
                const thisstyle = colorramp[bucket - 1];
                Object.assign(style, thisstyle, { fillPattern: undefined });
            }

            layer.setStyle(style);
        });
    }  // end of the if/elseif coloring by area type

    // fill in a table of the selected statistic; this is part of performSearchMap() for two reasons
    // a) it uses the choropleth calculations above for color indicators, b) this is the accessible equivalent
    // a lot to do here:
    // detect the current sorting
    // rewrite the TH to indicate what we're showing
    // purge and reload the rows
    // re-apply sorting and filtering
    const $readout_table = $('#map-table');
    const $readout_message_nodata = $('#map-table-nodata');
    const $readout_table_thead = $readout_table.children('thead');
    const $readout_table_tbody = $readout_table.children('tbody');

    const $current_sorting = $readout_table_thead.find('th[aria-sort]');
    const current_sorting_index = $current_sorting.index();
    const current_sorting_ascdesc = $current_sorting.attr('aria-sort');

    const selected_geoid = $readout_table.find('button[data-selected="true"]').attr('data-geoid');

    $readout_table_thead.empty();
    $readout_table_tbody.empty();

    const $searchwidgets = $('div.data-filters input[type="text"], div.data-filters select');

    let format = 'text';
    if (optiontype == 'demographic') {
        format = DEMOGRAPHIC_TABLES.map(group => group.rows).reduce((f, i) => { return f.concat(i); }, []).filter(f => f.field == rankthemby);
        if (format.length) format = format[0].format;
    } else if (rankthemby == 'Cases') {
        format = 'integer';
    } else if (rankthemby == 'AAIR') {
        format = 'float';
    }

    const $thr = $('<tr></tr>').appendTo($readout_table_thead);
    const $th1 = $('<th class="left"></th>').appendTo($thr);
    const $th2 = $('<th class="right sortable-number"></th>').appendTo($thr);
    const $th3 = $('<th class="center"></th>').text("Select").appendTo($thr);

    $('<button></button>').text(searchparams.type).append($('<span aria-hidden="true"></span>')).appendTo($th1);  // why button? for sorting
    $('<button></button>').text(rankthemby_text).append($('<span aria-hidden="true"></span>')).appendTo($th2);  // why button? for sorting

    let $focusthisbutton;

    tabularscores.forEach(function (row, rowindex) {
        let name = getAreaNameByGeoId(row.GeoID);
        if (searchparams.type == 'Zone') name = `${name} (${row.GeoID})`;

        // whatever the field was, including race filters, we stowed it as the choropleth score used on the map
        const score = row.choropleth_score;
        let bucket = getBucketForScore(score, scorebreaks);
        const thisstyle = colorramp[bucket - 1];

        let scoretext;
        if (optiontype == 'cancer' && (score == null || score == undefined || score == "")) {
            scoretext = "Suppressed";
            bucket = null;
        } else {
            scoretext = formatFieldValue(score, format);
        }

        let isselected;
        if (searchparams.type == 'Zone' && searchparams.ctaid == row.GeoID) isselected = true;
        if (searchparams.type == 'County' && searchparams.countyId == row.GeoID) isselected = true;

        const $tr = $('<tr></tr>').attr('aria-rowindex', rowindex + 1);
        const $cell1 = $('<th scope="row" class="left"></th>').text(name).appendTo($tr);
        const $cell2 = $('<td class="right"></td>').text(scoretext).appendTo($tr);
        const $cell3 = $('<td class="center"></td>').appendTo($tr);

        // add a color swatch
        const $swatch = $('<span></span>').css({
            'display': 'inline-block',
            'width': '1em',
            'height': '1em',
            'margin-left': '1em',
            'border': '1px solid black',
        });
        if (bucket) {
            $swatch.css({
                'opacity': thisstyle.fillOpacity,
                'background-color': thisstyle.fillColor,
            });
        } else {
            $swatch.css({
                'background-image': "url(./static/nodata.png)",
                'background-size': "cover",
            });
        }
        $swatch.appendTo($cell2);

        // a button to find the area, find its center, and then fill in that latlng as an address
        // these are all proper convex shapes, no weird horseshoes etc, so we can use the center
        let thefeature;
        if (searchparams.type == 'Zone') {
            thefeature = MAP.ctapolygonbounds.getLayers().filter(layer => layer.feature.properties.ZoneIDOrig == row.GeoID)[0];
        } else if (searchparams.type == 'County') {
            thefeature = MAP.countypolygonbounds.getLayers().filter(layer => layer.feature.properties.GEOID == row.GeoID)[0];
        }

        if (thefeature) {
            // see initMapTable() for delegated event handler on these buttons
            const latlng = thefeature.getCenter();
            const $selectbutton = $('<button class="btn btn-default py-0">XXX</button>').attr('data-lat', latlng.lat).attr('data-lng', latlng.lng).attr('data-geoid', row.GeoID);

            if (isselected) {
                $selectbutton.text("Clear Selection").attr('data-selected', 'true').attr('aria-label', `Stop selecting area ${name}`);;
                $focusthisbutton = $selectbutton;
            } else {
                $selectbutton.text("Select").attr('data-selected', 'false').attr('aria-label', `Select area ${name}`);
                if (row.GeoID == selected_geoid) {
                    $focusthisbutton = $selectbutton;
                }
            }

            $selectbutton.appendTo($cell3);
        }

        if (isselected) {
            $tr.addClass('selected-row');
        }

        // done; add this row to the table
        $tr.appendTo($readout_table_tbody);
    });

    if ($focusthisbutton) {
        setTimeout(function () {
            $focusthisbutton.focus();
        }, 0.1 * 1000);
    }

    if (optiontype == 'cancer') {
        $readout_table.removeClass('map-table-demographic').addClass('map-table-cancer');
    } else {
        $readout_table.addClass('map-table-demographic').removeClass('map-table-cancer');
    }

    $readout_table.attr('aria-rowcount', tabularscores.length);

    // re-calculate the sortable table, apply the sorting we had previously
    const sortme = document.querySelector('#map-table');
    const sortable = new SortableTable(sortme);

    if (current_sorting_ascdesc) {
        sortable.setColumnHeaderSort(current_sorting_index, current_sorting_ascdesc);
    } else {
        sortable.setColumnHeaderSort(0, 'ascending');
    }

    // re-apply filtering
    // see also initMapTable() and applyMapTableFiltering() which apply filtering to the table rows
    $('#map-table-textfilter').change();

    // update the text describing the filter, to say the name of the selected area type
    {
    const $searchwidgets_type = $('div.data-filters select[name="type"]');
    const $table_filter_text = $('label[for="map-table-textfilter"]');
    const type = $searchwidgets_type.val();
    const type_text = getLabelFor('type', type);
    const table_filter_text = `Filter the table by ${type_text.toLowerCase()} name:`;
    $table_filter_text.text(table_filter_text);
    }

    // if there are no rows at all, show this message
    if (tabularscores.length) {
        $readout_message_nodata.addClass('d-none');
    } else {
        $readout_message_nodata.removeClass('d-none');
    }
}


function performSearchUpdateDataDownloadLinks (searchparams) {
    const $downloadlink = $('#downloadoptions a[data-export="zonedata"]');

    if (searchparams.ctaid == SITE_CONSTANTS.ctaid) {
        $downloadlink.hide().prop('href', 'javascript:void(0);');
    }
    else {
        const zipfilename = `zone_${searchparams.ctaid}.zip`;
        const zipurl = `static/downloads/${zipfilename}`;
        $downloadlink.show().prop('href', zipurl).attr('data-ctaid', searchparams.ctaid);
    }
}


function geocodeAddress (address, callback) {
    const MAPBOX_ACCESS_TOKEN = process.env.MAPBOX_ACCESS_TOKEN;

    // If it's already lat,lng coordinates
    const islatlng = address.match(/\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*/);
    if (islatlng) {
        const coordinates = [parseFloat(islatlng[1]), parseFloat(islatlng[2])];
        return callback(coordinates);
    }

    // Cached results
    if (GEOCODE_CACHE[address]) {
        return callback(GEOCODE_CACHE[address]);
    }

    if (MAPBOX_ACCESS_TOKEN) {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${MAPBOX_ACCESS_TOKEN}`;

        $.ajax({
            url: url,
            dataType: 'json',
            success: function(data) {
                if (data.features && data.features.length > 0) {
                    const [lon, lat] = data.features[0].center;
                    const coordinates = [lat, lon];
                    GEOCODE_CACHE[address] = coordinates;
                    callback(coordinates);
                } else {
                    callback(null);
                }
            },
            error: function(xhr, status, error) {
                console.error('Error fetching geocode data:', error);
                alert("There was a problem finding that address. Please try again.");
            }
        });
    } else {
        console.error("MAPBOX_ACCESS_TOKEN has not been set so falling back to Nominatim.");

        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(address)}`;

        $.ajax({
            url: url,
            dataType: "json",
            success: function (data) {
                if (data && data.length) {
                    const lon = parseFloat(data[0].lon);
                    const lat = parseFloat(data[0].lat);
                    const coordinates = [lat, lon];
                    GEOCODE_CACHE[address] = coordinates;
                    callback(coordinates);
                } else {
                    callback(null);
                }
            },
            error: function (e) {
                console.error('Error fetching geocode data:', error);
                alert("There was a problem finding that address. Please try again.");
            }
        });
    }
}


function getLabelFor (fieldname, value) {
    // utility function: examine the given SELECT element and find the text for the given value
    // thus the pickers' options become the source of truth for labeling these
    // which we do in a bunch of places: bar chart series, text readouts demographic readouts, ...

    const $picker = $(`div.data-filters select[name="${fieldname}"]`);
    const $option = $picker.find(`option[value="${value}"]`);
    const labeltext = $option.text();

    return labeltext;
}


function getOptionCount (fieldname) {
    const $picker = $(`div.data-filters select[name="${fieldname}"]`);
    const $options = $picker.find('option');
    return $options.length;
}


function applyMapTableFiltering () {
    const $readout_table = $('#map-table');
    const $trs = $readout_table.find('tbody tr');
    const $tablefilter = $('#map-table-textfilter');
    const searchstring = $tablefilter.val().toLowerCase().trim();

    $trs.each(function () {
        // we only filter by cell 0, the area name
        const $tr = $(this);
        const thevalue = $tr.children().first().text().toLowerCase().trim();
        const matches = thevalue.indexOf(searchstring) != -1;

        if (matches) {
            $tr.removeClass('d-none');
        } else {
            $tr.addClass('d-none');
        }
    });
}


function compileParams (addextras=false) {
    const $searchwidgets = $('div.data-filters input[type="text"], div.data-filters select');

    // these params are always present: the core search params
    const params = {
        type: $searchwidgets.filter('[name="type"]').val(),
        address: $searchwidgets.filter('[name="address"]').val(),
        sex: $searchwidgets.filter('[name="sex"]').val(),
        site: $searchwidgets.filter('[name="site"]').val(),
        race: $searchwidgets.filter('[name="race"]').val(),
        time: $searchwidgets.filter('[name="time"]').val(),
    };

    // these are only used for some weird cases such as URL params not for searching
    if (addextras) {
        params.overlays = MAP.layerpicker.getLayerStates()
            .filter(layerinfo => layerinfo.checked)
            .map(layerinfo => layerinfo.id)
            .join(',');
        if (! params.overlays) params.overlays = 'none';  // so we always have something, even if it's all layers off

        params.choropleth = choroplethGetSelectionValue();
        params.colortheme = choroplethGetColorTheme();
    }

    // done
    return params;
}


function updateUrlParams () {
    const baseurl = document.location.href.indexOf('?') == -1 ? document.location.href : document.location.href.substr(0, document.location.href.indexOf('?'));
    const params = compileParams(true);
    const url = baseurl + '?' + jQuery.param(params);
    window.history.replaceState({}, '', url);
}


function findCTAContainingLatLng (inputlatlng) {
    const latlng = inputlatlng.hasOwnProperty('length') ? L.latLng(inputlatlng[0], inputlatlng[1]) : inputlatlng;
    const containingcta = leafletPip.pointInLayer(latlng, MAP.ctapolygonfills);
    return containingcta[0];
}


function findCountyContainingLatLng (inputlatlng) {
    const latlng = inputlatlng.hasOwnProperty('length') ? L.latLng(inputlatlng[0], inputlatlng[1]) : inputlatlng;
    const containingCounty = leafletPip.pointInLayer(latlng, MAP.countypolygonfills);
    return containingCounty[0];
}


function findCTAById (ctaid) {
    const targetcta = MAP.ctapolygonfills.getLayers().filter(function (layer) {
        // return layer.feature.properties.Zone == ctaid;
        return layer.feature.properties.ZoneIDOrig == ctaid;
    });
    return targetcta[0];
}


// the zones' names in the GeoJSON file are not maintained as well as the ones in the incidence CSV,, so query the CSV to get a zone's name
function getAreaNameByGeoId (geoid) {
    const row = DATA_CANCER.filter(x => x.GeoID == geoid)[0];
    return row ? row.GeoName : "Unknown";
}


function toggleAddressSearchFailure (message) {
    const $textarea = $('#data-filters-address-error');

    if (message) {
        $textarea.text(message).removeClass('d-none');
    }
    else {
        $textarea.text('').addClass('d-none');
    }
}


// Google Analytics wrapper cuz we log a whole lot of small actions such as clickers being clicked
function logGoogleAnalyticsEvent (type, subtype, detail) {
    // console.debug([ 'Google Analytics Event', type, subtype, detail]);

    if (typeof gtag !== 'function') return;  // they may not have it set up

    gtag('event', type, {
        'event_category': subtype,
        'event_label': detail,
    });
}


function formatFieldValue (value, format) {
    // try not to convert and format null/undefined; JS will format null as the string "null" which is silly
    if ( value === null || value === undefined || value === 'NoData') return "";

    let formatted;
    switch (format) {
        case 'text':
            formatted = value;
            break;
        case 'integer':
            formatted = parseInt(Math.round(value));
            formatted = ! isNaN(formatted) ? formatted.toLocaleString() : '-';
            break;
        case 'float':
            formatted = parseFloat(value);
            formatted = ! isNaN(formatted) ? formatted.toFixed(1) : '-';
            break;
        case 'percent':
            formatted = parseFloat(value);
            formatted = ! isNaN(formatted) ? (formatted < 1 ? '< 1' : formatted.toFixed(1)) : '-';
            formatted = `${formatted} %`;
            break;
        case 'money':
            formatted = parseInt(Math.round(value));
            formatted = ! isNaN(formatted) ? '$' + formatted.toLocaleString() : '-';
            break;
        case 'phone':
            formatted = value ? `<a target="_blank" href="tel:${value}">${value}</a>` : '-';
            break;
        case 'email':
            formatted = value ? `<a target="_blank" href="mailto:${value}">${value}</a>` : '-';
            break;
        case 'url':
            formatted = value ? (value.toLowerCase().substr(0, 4) == 'http' ? value : `http://${value}`) : null;
            formatted = value ? `<a target="_blank" href="${formatted}">Open Website <i class="fa fa-external-link-square"></i></a>` : '-';
            break;
        default:
            throw `formatFieldValue() got unexpected format type ${format}`;
    }

    return formatted;
}


function updateCandleChart($candlediv, subtitle, aair, lci, uci, minlci, maxuci) {
    // create the new contents
    // - thin line for the full range, always 100% width
    // - thicker line for the LCI/UCI range in this area, with its width scaled to the full range of min/max LCI/UCI
    // - point for the AAIR, with its position scaled to the full range of min/max LCI/UCI
    $candlediv.empty();
    const $fullrangeline = $('<span class="fullrangeline"></span>').appendTo($candlediv);
    const $ucilcirangeline = $('<span class="ucilcirangeline"></span>').appendTo($candlediv);
    const $aairpoint = $('<span class="aairpoint"></span>').appendTo($candlediv);

    // the span.ucilcicandlechart CSS defines the thickness and colors, and their absolute positioning
    // $fullrangeline is always 100% across, so no work needed
    // $ucilcirangeline needs its width and left scaled, to indicate lci & uci along the range of minlci & maxuci
    // $aairpoint needs its left scaled so its center (depends on the width) indicates the AAIR along the range of minlci & maxuci

    const fullcirange = maxuci - minlci;

    const aairpointradius = 5;  // see span.aairpoint, its WxH hould be 1+2*radius
    const aairleftpercent = 100 * (aair - minlci) / fullcirange;
    $aairpoint.css({
        left: `calc(${aairleftpercent}% - ${aairpointradius}px)`,
    });

    const cirangeidthpercent = 100 * (uci - lci) / fullcirange;
    const cirangeleftpercent = 100 * (lci - minlci) / fullcirange;
    $ucilcirangeline.css({
        width: `${cirangeidthpercent}%`,
        left: `${cirangeleftpercent}%`,
    });
}


function choroplethSetSelection (whichone) {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_picker = $choroplethlegend.find('.choropleth-legend-picker');
    $choroplethlegend_picker.val(whichone).change();
}


function choroplethGetSelectionLabel () {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_picker = $choroplethlegend.find('.choropleth-legend-picker');
    return $choroplethlegend_picker.find('option:selected').text();
}


function choroplethGetSelectionValue () {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_picker = $choroplethlegend.find('.choropleth-legend-picker');
    return $choroplethlegend_picker.find('option:selected').prop('value');
}


function choroplethGetColorTheme () {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_picker = $choroplethlegend.find('.choropleth-legend-colortheme');
    return $choroplethlegend_picker.find('option:selected').prop('value');
}


function choroplethSetColorTheme (nnewtheme) {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_picker = $choroplethlegend.find('.choropleth-legend-colortheme');
    return $choroplethlegend_picker.val(nnewtheme);
}


function choroplethSetMinMax (scoremintext, scoremaxtext) {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_minvalue = $choroplethlegend.find('.choropleth-legend-minvalue');
    const $choroplethlegend_maxvalue = $choroplethlegend.find('.choropleth-legend-maxvalue');

    $choroplethlegend_minvalue.text(scoremintext);
    $choroplethlegend_maxvalue.text(scoremaxtext);
}


function choroplethSetGradientColors (colorlist) {
    const $choroplethlegend = $('#choroplethlegend');
    const $choroplethlegend_gradient = $choroplethlegend.find('.choropleth-legend-legendgradient');

    const percentage = 100.0 / colorlist.length;
    const colorclauses = [];
    colorlist.forEach(function (color, i) {
        colorclauses.push(`${color} ${i * percentage}%`);
        colorclauses.push(`${color} ${(i + 1) * percentage}%`);
    });

	const csscolor = `linear-gradient(to right, ${colorclauses.join(', ') })`;
    $choroplethlegend_gradient.css({
        'background-image': csscolor,
    });
}


function downloadDataAsZip() {
    const zip = new JSZip();

    // List of data files you want to zip
    const files = [
        'allCancerRatesData.csv',
        'allDemographics.csv',
        'cities_by_cta.csv', 
        'counties_by_cta.csv'
    ];

    const filePromises = files.map(filename => {
        return fetch(`./static/data/${filename}`)
            .then(response => response.blob())
            .then(blob => {
                zip.file(filename, blob);
            });
    });

    Promise.all(filePromises).then(() => {
        zip.generateAsync({ type: "blob" }).then(function (content) {
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = "data-files.zip"; // Name of the zip file
            link.click();
        });
    });
}


// Attach event listener to the download link
document.addEventListener("DOMContentLoaded", function () {
    const downloadLink = document.querySelector('[data-export="data"]');

    downloadLink.addEventListener("click", function () {
        downloadDataAsZip();
    });
});


/*
 *   This content is licensed according to the W3C Software License at https://www.w3.org/Consortium/Legal/2015/copyright-software-and-document
 *   File:   sortable-table.js
 *   Desc:   Adds sorting to a HTML data table that implements ARIA Authoring Practices
 */

class SortableTable {
  constructor(tableNode) {
    this.tableNode = tableNode;

    this.columnHeaders = tableNode.querySelectorAll('thead th');

    this.sortColumns = [];

    for (var i = 0; i < this.columnHeaders.length; i++) {
      var ch = this.columnHeaders[i];
      var buttonNode = ch.querySelector('button');
      if (buttonNode) {
        this.sortColumns.push(i);
        buttonNode.setAttribute('data-column-index', i);
        buttonNode.addEventListener('click', this.handleClick.bind(this));
      }
    }

    this.optionCheckbox = document.querySelector(
      'input[type="checkbox"][value="show-unsorted-icon"]'
    );

    if (this.optionCheckbox) {
      this.optionCheckbox.addEventListener(
        'change',
        this.handleOptionChange.bind(this)
      );
      if (this.optionCheckbox.checked) {
        this.tableNode.classList.add('show-unsorted-icon');
      }
    }
  }

  setColumnHeaderSort(columnIndex, ascdesc) {
    if (typeof columnIndex === 'string') {
      columnIndex = parseInt(columnIndex);
    }

    for (var i = 0; i < this.columnHeaders.length; i++) {
      var ch = this.columnHeaders[i];
      var buttonNode = ch.querySelector('button');
      if (i === columnIndex) {
        var value = ch.getAttribute('aria-sort');
        if (value === 'descending' || ascdesc == 'ascending') {
          ch.setAttribute('aria-sort', 'ascending');
          this.sortColumn(
            columnIndex,
            'ascending',
            ch.classList.contains('sortable-number')
          );
        } else {
          ch.setAttribute('aria-sort', 'descending');
          this.sortColumn(
            columnIndex,
            'descending',
            ch.classList.contains('sortable-number')
          );
        }
      } else {
        if (ch.hasAttribute('aria-sort') && buttonNode) {
          ch.removeAttribute('aria-sort');
        }
      }
    }
  }

  sortColumn(columnIndex, sortValue, isNumber) {
    function compareValues(a, b) {
      if (sortValue === 'ascending') {
        if (a.value === b.value) {
          return 0;
        } else {
          if (isNumber) {
            return a.value - b.value;
          } else {
            return a.value < b.value ? -1 : 1;
          }
        }
      } else {
        if (a.value === b.value) {
          return 0;
        } else {
          if (isNumber) {
            return b.value - a.value;
          } else {
            return a.value > b.value ? -1 : 1;
          }
        }
      }
    }

    if (typeof isNumber !== 'boolean') {
      isNumber = false;
    }

    var tbodyNode = this.tableNode.querySelector('tbody');
    var rowNodes = [];
    var dataCells = [];

    var rowNode = tbodyNode.firstElementChild;

    var index = 0;
    while (rowNode) {
      rowNodes.push(rowNode);
      var rowCells = rowNode.querySelectorAll('th, td');
      var dataCell = rowCells[columnIndex];

      var data = {};
      data.index = index;
      data.value = dataCell.textContent.toLowerCase().trim();
      if (isNumber) {
        data.value = parseFloat(data.value.replace(/[^\d\.\-]/, ''));
      }
      dataCells.push(data);
      rowNode = rowNode.nextElementSibling;
      index += 1;
    }

    dataCells.sort(compareValues);

    // remove rows
    while (tbodyNode.firstChild) {
      tbodyNode.removeChild(tbodyNode.lastChild);
    }

    // add sorted rows
    for (var i = 0; i < dataCells.length; i += 1) {
      const tr = rowNodes[dataCells[i].index];
      tr.setAttribute('aria-rowindex', i + 1);
      tbodyNode.appendChild(tr);
    }

    // apply our custom table filtering
    applyMapTableFiltering();
  }

  /* EVENT HANDLERS */

  handleClick(event) {
    var tgt = event.currentTarget;
    this.setColumnHeaderSort(tgt.getAttribute('data-column-index'));
  }

  handleOptionChange(event) {
    var tgt = event.currentTarget;

    if (tgt.checked) {
      this.tableNode.classList.add('show-unsorted-icon');
    } else {
      this.tableNode.classList.remove('show-unsorted-icon');
    }
  }
}