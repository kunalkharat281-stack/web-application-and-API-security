import React, { useState, useEffect, useRef } from "react";
import * as d3 from "d3";
import * as topojson from "topojson-client";
import { 
  ShieldAlert, Globe, Play, Pause, RefreshCw, Zap, 
  ChevronRight, Compass, Info, AlertOctagon, Activity, HelpCircle
} from "lucide-react";

// ══════════════════════════════════════════════════════════════
// DATA & CONSTANTS (Check Point Threat Map Definitions)
// ══════════════════════════════════════════════════════════════

const TYPES = ["malware", "phishing", "exploit"] as const;
type ThreatType = typeof TYPES[number];

const COL = {
  malware: {
    stroke: "#e31937",
    fill: "rgba(227,25,55,0.15)",
    text: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/20"
  },
  phishing: {
    stroke: "#af52de",
    fill: "rgba(175,82,222,0.15)",
    text: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20"
  },
  exploit: {
    stroke: "#f5a623",
    fill: "rgba(245,166,35,0.15)",
    text: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20"
  }
};

const ATK = {
  malware: [
    "Emotet", "AgentTesla", "FormBook", "QakBot", "Dridex", "TrickBot", "Remcos",
    "CobaltStrike", "RedLine Stealer", "Vidar", "AsyncRAT", "njRAT", "DarkComet",
    "Nanocore RAT", "Ursnif", "IcedID", "BumbleBee", "SocGholish", "ZLoader",
    "Raccoon Stealer", "SmokeLoader", "AZORult", "GandCrab", "Ryuk", "Conti"
  ],
  phishing: [
    "Phishing.UF.RS.TC.5595tlAx", "Phishing.Bank.Santander", "Phishing.Microsoft.365",
    "Phishing.Google.Docs", "Phishing.PayPal.Account", "Phishing.DHL.Parcel",
    "Phishing.Amazon.Order", "Phishing.Netflix.Billing", "Phishing.IRS.Tax",
    "Phishing.LinkedIn.Alert", "Phishing.Adobe.Sign", "Phishing.Docusign",
    "Phishing.FedEx.Delivery", "Phishing.Apple.iCloud", "Phishing.WhatsApp.Voice"
  ],
  exploit: [
    "Apache HTTP Server Directory Traversal", "DONUT HUSKY",
    "TBK DVR Command Injection (CVE-2024-3721)",
    "Memcached Web-Servers Network Flood DoS",
    "Mozilla multiple products HTTP response splitting",
    "SMBGhost (CVE-2020-0796)", "Log4Shell (CVE-2021-44228)",
    "Confluence OGNL (CVE-2022-26134)", "Exchange ProxyShell RCE",
    "Fortinet SSL-VPN Pre-auth RCE", "Spring4Shell (CVE-2022-22965)",
    "Zerologon (CVE-2020-1472)", "Apache Struts2 S2-045",
    "Tomcat Ghostcat (CVE-2020-1938)", "F5 BIG-IP TMUI RCE (CVE-2020-5902)",
    "Atlassian Confluence RCE", "PHP CGI Argument Injection",
    "Jenkins CI RCE", "WordPress Plugin XSS", "OpenSSL Heartbleed"
  ]
};

const COUNTRY_FLAGS: Record<string, string> = {
  "United States": "us",
  "China": "cn",
  "Russia": "ru",
  "Germany": "de",
  "United Kingdom": "gb",
  "France": "fr",
  "Brazil": "br",
  "India": "in",
  "Japan": "jp",
  "South Korea": "kr",
  "Netherlands": "nl",
  "Australia": "au",
  "Canada": "ca",
  "Italy": "it",
  "Spain": "es",
  "Ukraine": "ua",
  "Poland": "pl",
  "Israel": "il",
  "Singapore": "sg",
  "Taiwan": "tw",
  "Serbia": "rs",
  "Latvia": "lv",
  "Vietnam": "vn",
  "Thailand": "th",
  "South Africa": "za",
  "Mexico": "mx",
  "Turkey": "tr",
  "Sweden": "se",
  "Norway": "no",
  "Finland": "fi",
  "Ireland": "ie",
  "Belgium": "be",
  "Switzerland": "ch",
  "Czech Republic": "cz",
  "Romania": "ro",
  "Argentina": "ar",
  "Colombia": "co",
  "Peru": "pe",
  "Chile": "cl",
  "Egypt": "eg",
  "Nigeria": "ng",
  "Kenya": "ke",
  "Morocco": "ma",
  "Iran": "ir",
  "Saudi Arabia": "sa",
  "Iraq": "iq",
  "Pakistan": "pk",
  "Bangladesh": "bd",
  "Philippines": "ph",
  "Malaysia": "my",
  "Myanmar": "mm",
  "Afghanistan": "af",
  "Yemen": "ye",
  "Oman": "om",
  "UAE": "ae",
  "Qatar": "qa",
  "Kuwait": "kw",
  "Jordan": "jo",
  "Lebanon": "lb",
  "Syria": "sy",
  "Greece": "gr",
  "Portugal": "pt",
  "Denmark": "dk",
  "Austria": "at",
  "Hungary": "hu",
  "Croatia": "hr",
  "Slovakia": "sk",
  "Slovenia": "si",
  "Lithuania": "lt",
  "Estonia": "ee",
  "Bulgaria": "bg",
  "Algeria": "dz",
  "Tunisia": "tn",
  "Libya": "ly",
  "Sudan": "sd",
  "Ethiopia": "et",
  "Tanzania": "tz",
  "Angola": "ao",
  "Mozambique": "mz",
  "Zambia": "zm",
  "Zimbabwe": "zw",
  "Botswana": "bw",
  "Namibia": "na",
  "Ghana": "gh",
  "Côte d'Ivoire": "ci",
  "Senegal": "sn",
  "Mali": "ml",
  "Burkina Faso": "bf",
  "Niger": "ne",
  "Chad": "td",
  "Cameroon": "cm",
  "DRC": "cd",
  "Uganda": "ug",
  "Rwanda": "rw",
  "Somalia": "so",
  "Mauritania": "mr",
  "New Zealand": "nz",
  "Fiji": "fj",
  "Papua New Guinea": "pg",
  "Mongolia": "mn",
  "Nepal": "np",
  "Sri Lanka": "lk",
  "Cambodia": "kh",
  "Laos": "la",
  "Kazakhstan": "kz",
  "Uzbekistan": "uz",
  "Turkmenistan": "tm",
  "Azerbaijan": "az",
  "Georgia": "ge",
  "Armenia": "am",
  "Belarus": "by",
  "Moldova": "md",
  "Kyrgyzstan": "kg",
  "Tajikistan": "tj",
  "North Korea": "kp",
  "Cuba": "cu",
  "Haiti": "ht",
  "Dominican Republic": "do",
  "Jamaica": "jm",
  "Puerto Rico": "pr",
  "Bahamas": "bs",
  "Trinidad and Tobago": "tt",
  "Honduras": "hn",
  "Guatemala": "gt",
  "Nicaragua": "ni",
  "Costa Rica": "cr",
  "Panama": "pa",
  "Venezuela": "ve",
  "Guyana": "gy",
  "Suriname": "sr",
  "Uruguay": "uy",
  "Paraguay": "py",
  "Bolivia": "bo",
  "Ecuador": "ec",
  "Greenland": "gl",
  "Iceland": "is",
  "Cyprus": "cy",
  "Malta": "mt",
  "Luxembourg": "lu",
  "Monaco": "mc",
  "Montenegro": "me",
  "Albania": "al",
  "North Macedonia": "mk",
  "Bosnia": "ba"
};

const KNOWN_CTY: Record<string, [number, number]> = {
  "United States": [-98.58, 39.83],
  "China": [104.20, 35.86],
  "Russia": [40.00, 60.00],
  "Germany": [10.45, 51.17],
  "United Kingdom": [-3.44, 55.38],
  "France": [2.21, 46.23],
  "Brazil": [-51.93, -14.24],
  "India": [78.96, 20.59],
  "Japan": [138.25, 36.20],
  "South Korea": [127.77, 35.91],
  "Netherlands": [5.29, 52.13],
  "Australia": [133.78, -25.27],
  "Canada": [-106.35, 56.13],
  "Italy": [12.57, 41.87],
  "Spain": [-3.75, 40.46],
  "Ukraine": [31.17, 48.38],
  "Poland": [19.15, 51.92],
  "Israel": [34.85, 31.05],
  "Singapore": [103.82, 1.35],
  "Taiwan": [120.96, 23.70],
  "Serbia": [21.01, 44.02],
  "Latvia": [24.60, 56.88],
  "Vietnam": [108.28, 14.06],
  "Thailand": [100.99, 15.87],
  "South Africa": [22.94, -30.56],
  "Mexico": [-102.55, 23.63],
  "Turkey": [35.24, 38.96],
  "Sweden": [18.64, 60.13],
  "Norway": [8.47, 60.47],
  "Finland": [25.75, 61.92],
  "Ireland": [-8.24, 53.14],
  "Belgium": [4.47, 50.50],
  "Switzerland": [8.23, 46.82],
  "Czech Republic": [15.34, 49.82],
  "Romania": [24.97, 45.94],
  "Argentina": [-63.62, -38.42],
  "Colombia": [-74.30, 4.57],
  "Peru": [-75.02, -9.19],
  "Chile": [-71.54, -35.68],
  "Egypt": [30.80, 26.82],
  "Nigeria": [8.68, 9.08],
  "Kenya": [37.91, -0.02],
  "Morocco": [-7.09, 31.79],
  "Iran": [53.69, 32.43],
  "Saudi Arabia": [45.08, 23.89],
  "Iraq": [43.68, 33.22],
  "Pakistan": [69.35, 30.38],
  "Bangladesh": [90.36, 23.68],
  "Philippines": [121.77, 12.88],
  "Malaysia": [101.98, 4.21],
  "Myanmar": [96.49, 21.91],
  "Afghanistan": [67.71, 33.94],
  "Yemen": [48.52, 15.55],
  "Oman": [55.30, 21.51],
  "UAE": [54.30, 23.91],
  "Qatar": [51.18, 25.35],
  "Kuwait": [47.48, 29.31],
  "Jordan": [36.23, 31.24],
  "Lebanon": [35.86, 33.85],
  "Syria": [38.99, 34.80],
  "Greece": [21.82, 39.07],
  "Portugal": [-8.22, 39.40],
  "Denmark": [9.50, 56.26],
  "Austria": [14.55, 47.52],
  "Hungary": [19.50, 47.16],
  "Croatia": [15.98, 45.10],
  "Slovakia": [19.70, 48.67],
  "Slovenia": [14.99, 46.15],
  "Lithuania": [23.88, 55.17],
  "Estonia": [25.01, 58.60],
  "Bulgaria": [25.49, 42.73],
  "Algeria": [2.63, 28.03],
  "Tunisia": [9.54, 33.89],
  "Libya": [17.23, 26.34],
  "Sudan": [30.22, 12.86],
  "Ethiopia": [40.49, 9.15],
  "Tanzania": [34.89, -6.37],
  "Angola": [17.87, -11.20],
  "Mozambique": [35.53, -18.67],
  "Zambia": [27.85, -13.13],
  "Zimbabwe": [29.15, -19.02],
  "Botswana": [24.68, -22.33],
  "Namibia": [18.49, -22.96],
  "Ghana": [-1.02, 7.95],
  "Côte d'Ivoire": [-5.54, 7.54],
  "Senegal": [-14.45, 14.50],
  "Mali": [-3.97, 17.57],
  "Burkina Faso": [-1.56, 12.24],
  "Niger": [9.40, 17.61],
  "Chad": [18.73, 15.45],
  "Cameroon": [12.34, 7.37],
  "DRC": [21.76, -2.88],
  "Uganda": [32.29, 1.37],
  "Rwanda": [29.88, -1.94],
  "Somalia": [46.20, 5.15],
  "Mauritania": [-10.94, 21.01],
  "New Zealand": [174.89, -40.90],
  "Fiji": [178.07, -17.71],
  "Papua New Guinea": [143.63, -6.32],
  "Mongolia": [103.85, 46.86],
  "Nepal": [84.12, 28.39],
  "Sri Lanka": [80.77, 7.87],
  "Cambodia": [104.92, 12.57],
  "Laos": [102.50, 19.86],
  "Kazakhstan": [66.92, 48.02],
  "Uzbekistan": [64.58, 41.38],
  "Turkmenistan": [59.38, 38.97],
  "Azerbaijan": [47.58, 40.39],
  "Georgia": [43.36, 42.32],
  "Armenia": [45.04, 40.07],
  "Belarus": [27.95, 53.71],
  "Moldova": [28.37, 47.41],
  "Kyrgyzstan": [74.59, 41.26],
  "Tajikistan": [71.01, 38.55],
  "North Korea": [127.51, 40.34],
  "Cuba": [-77.78, 21.52],
  "Haiti": [-72.29, 18.97],
  "Dominican Republic": [-70.16, 18.74],
  "Jamaica": [-77.30, 18.11],
  "Puerto Rico": [-66.59, 18.22],
  "Bahamas": [-77.40, 25.03],
  "Trinidad and Tobago": [-61.22, 10.69],
  "Honduras": [-86.24, 15.20],
  "Guatemala": [-90.23, 15.78],
  "Nicaragua": [-85.21, 12.87],
  "Costa Rica": [-83.75, 9.75],
  "Panama": [-80.78, 8.98],
  "Venezuela": [-66.59, 6.42],
  "Guyana": [-58.93, 4.86],
  "Suriname": [-56.03, 3.92],
  "Uruguay": [-55.77, -32.52],
  "Paraguay": [-58.44, -23.44],
  "Bolivia": [-63.59, -16.29],
  "Ecuador": [-78.18, -1.83],
  "Greenland": [-42.60, 71.71],
  "Iceland": [-19.02, 64.96],
  "Cyprus": [33.43, 35.13],
  "Malta": [14.45, 35.94],
  "Luxembourg": [6.13, 49.82],
  "Monaco": [7.42, 43.74],
  "Montenegro": [19.37, 42.71],
  "Albania": [20.17, 41.16],
  "North Macedonia": [21.75, 41.61],
  "Bosnia": [17.68, 43.92]
};

const SRC = [
  "Russia", "China", "Brazil", "Vietnam", "India", "United States", 
  "North Korea", "Iran", "Latvia", "Serbia", "Ukraine", "South Korea", 
  "Germany", "Turkey", "Nigeria"
];

const TGT = [
  "United States", "Germany", "United Kingdom", "France", "Japan", "Australia", 
  "Canada", "Italy", "India", "Brazil", "South Korea", "Netherlands", "Spain", 
  "Poland", "Ukraine", "Israel", "Singapore", "Taiwan", "Turkey", "Mexico", 
  "South Africa", "Sweden", "Argentina", "UAE"
];

interface AttackRecord {
  id: string;
  type: ThreatType;
  from: string;
  to: string;
  name: string;
  time: string;
}

// Helper functions for flag mapping
const getFlagImgUrl = (country: string, size: number = 24) => {
  const code = COUNTRY_FLAGS[country];
  if (!code) return "";
  
  // FlagCDN only supports specific widths: 20, 40, 80, 160, 320, 2560
  let width = 40;
  if (size <= 20) {
    width = 20;
  } else if (size <= 40) {
    width = 40;
  } else if (size <= 80) {
    width = 80;
  } else if (size <= 160) {
    width = 160;
  } else if (size <= 320) {
    width = 320;
  } else {
    width = 2560;
  }

  return `https://flagcdn.com/w${width}/${code.toLowerCase()}.png`;
};

export default function AttackMapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Stats Counters
  const [stats, setStats] = useState({
    malware: 1450,
    phishing: 890,
    exploit: 640,
    total: 2980
  });

  const [feed, setFeed] = useState<AttackRecord[]>([]);
  const [allHistory, setAllHistory] = useState<AttackRecord[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  // Settings & Simulation
  const [isRotating, setIsRotating] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState(0.04); // rotation step per frame
  const [isDdosActive, setIsDdosActive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("just now");

  // D3 References to keep track of variables inside loop
  const projectionRef = useRef<d3.GeoProjection | null>(null);
  const rotationAngleRef = useRef<number>(0);
  const graticuleRef = useRef<any>(null);
  const countriesDataRef = useRef<any>(null);
  const activeArcsRef = useRef<any[]>([]);

  // ══════════════════════════════════════════════════════════════
  // INJECT ATTACKS INTERVAL
  // ══════════════════════════════════════════════════════════════

  const triggerAttack = (manualType?: ThreatType, manualSrc?: string, manualTgt?: string) => {
    const t = manualType || SRC[Math.floor(Math.random() * SRC.length)] ? TYPES[Math.floor(Math.random() * TYPES.length)] : "malware";
    const possibleSrcs = manualSrc ? [manualSrc] : SRC;
    const possibleTgts = manualTgt ? [manualTgt] : TGT;

    let f = possibleSrcs[Math.floor(Math.random() * possibleSrcs.length)];
    let o = possibleTgts[Math.floor(Math.random() * possibleTgts.length)];
    if (f === o) {
      o = "United States";
    }

    const threatName = ATK[t][Math.floor(Math.random() * ATK[t].length)];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newAttack: AttackRecord = {
      id: Math.random().toString(36).substr(2, 9),
      type: t,
      from: f,
      to: o,
      name: threatName,
      time: timeStr
    };

    // Update tallies
    setStats(prev => {
      const up = { ...prev };
      up[t]++;
      up.total++;
      return up;
    });

    // Update Feeds
    setFeed(prev => [newAttack, ...prev].slice(0, 30));
    setAllHistory(prev => [newAttack, ...prev].slice(0, 500));
    setLastUpdated(timeStr);

    // Render geodesic visual arc on globe
    renderArcOnGlobe(newAttack);
  };

  // Automated attacks simulation loop
  useEffect(() => {
    // Prime initial backlog
    const initialHistory: AttackRecord[] = [];
    for (let i = 0; i < 20; i++) {
      const t = TYPES[Math.floor(Math.random() * TYPES.length)];
      const f = SRC[Math.floor(Math.random() * SRC.length)];
      let o = TGT[Math.floor(Math.random() * TGT.length)];
      if (f === o) o = "United States";
      
      const timeOffset = new Date(Date.now() - (20 - i) * 15 * 1000);
      initialHistory.push({
        id: `init-${i}-${Math.random().toString(36).substr(2, 5)}`,
        type: t,
        from: f,
        to: o,
        name: ATK[t][Math.floor(Math.random() * ATK[t].length)],
        time: timeOffset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });
    }
    setFeed(initialHistory.reverse().slice(0, 20));
    setAllHistory(initialHistory);

    const interval = setInterval(() => {
      // Multiple simultaneous attacks
      const numAttacks = isDdosActive ? 12 : Math.floor(Math.random() * 3) + 1;
      for (let k = 0; k < numAttacks; k++) {
        setTimeout(() => triggerAttack(), k * 180);
      }
    }, isDdosActive ? 600 : 2200);

    return () => clearInterval(interval);
  }, [isDdosActive]);

  // ══════════════════════════════════════════════════════════════
  // GEODESIC 3D ARC COMPUTATION
  // ══════════════════════════════════════════════════════════════

  const calculateArcPoints = (
    lon1: number, lat1: number, 
    lon2: number, lat2: number, 
    segments: number = 40
  ): [number, number][] => {
    const points: [number, number][] = [];
    const fA = lat1 * Math.PI / 180;
    const fO = lon1 * Math.PI / 180;
    const tA = lat2 * Math.PI / 180;
    const tO = lon2 * Math.PI / 180;

    // Great circle distance
    const d = Math.acos(
      Math.sin(fA) * Math.sin(tA) + 
      Math.cos(fA) * Math.cos(tA) * Math.cos(fO - tO)
    );

    if (isNaN(d) || d < 0.01) return [[lon1, lat1], [lon2, lat2]];

    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const A = Math.sin((1 - f) * d) / Math.sin(d);
      const B = Math.sin(f * d) / Math.sin(d);

      const x = A * Math.cos(fA) * Math.cos(fO) + B * Math.cos(tA) * Math.cos(tO);
      const y = A * Math.cos(fA) * Math.sin(fO) + B * Math.cos(tA) * Math.sin(tO);
      const z = A * Math.sin(fA) + B * Math.sin(tA);

      const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * 180 / Math.PI;
      const lon = Math.atan2(y, x) * 180 / Math.PI;

      // Add dynamic elevation displacement to simulate trajectory arcs rising out of the surface
      const arcHeight = 0.09 * Math.sin(f * Math.PI);
      points.push([
        lon + arcHeight * 10 * Math.sin(f * Math.PI), 
        lat + arcHeight * 10 * Math.sin(f * Math.PI)
      ]);
    }
    return points;
  };

  const renderArcOnGlobe = (atk: AttackRecord) => {
    const cSource = KNOWN_CTY[atk.from];
    const cTarget = KNOWN_CTY[atk.to];
    if (!cSource || !cTarget) return;

    const arcPoints = calculateArcPoints(cSource[0], cSource[1], cTarget[0], cTarget[1]);
    
    // Add to state tracked D3 references so that they draw continuously as the globe rotates
    activeArcsRef.current.push({
      id: atk.id,
      points: arcPoints,
      color: COL[atk.type].stroke,
      sourceCoords: cSource,
      targetCoords: cTarget,
      progress: 0,
      opacity: 0.8,
      createdAt: Date.now()
    });

    // Clean up expired arcs from queue
    if (activeArcsRef.current.length > 40) {
      activeArcsRef.current = activeArcsRef.current.slice(-30);
    }
  };

  // ══════════════════════════════════════════════════════════════
  // D3 GLOBE INITIALIZATION & ANIMATION LOOP
  // ══════════════════════════════════════════════════════════════

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // reset

    // Container sizing
    const width = containerRef.current?.clientWidth || 460;
    const height = 400;

    svg.attr("width", "100%").attr("height", height);

    // Projection setup - Orthographic Globe
    const projection = d3.geoOrthographic()
      .scale(175)
      .translate([width / 2, height / 2])
      .clipAngle(90)
      .precision(0.5);

    projectionRef.current = projection;

    const path = d3.geoPath().projection(projection);
    const graticule = d3.geoGraticule();
    graticuleRef.current = graticule;

    // Create D3 groups
    const gSphere = svg.append("g");
    const gGraticule = svg.append("g");
    const gCountries = svg.append("g");
    const gArcs = svg.append("g");
    const gGlows = svg.append("g");

    // Globe ocean sphere fill
    gSphere.append("path")
      .datum({ type: "Sphere" })
      .attr("d", path as any)
      .attr("fill", "#090d16");

    // Graticules
    gGraticule.append("path")
      .datum(graticule())
      .attr("d", path as any)
      .attr("fill", "none")
      .attr("stroke", "rgba(255, 255, 255, 0.025)")
      .attr("stroke-width", 0.4);

    // Fetch world atlas topology
    d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then((worldData: any) => {
      if (!worldData) return;
      const countriesGeo = topojson.feature(worldData, worldData.objects.countries) as any;
      countriesDataRef.current = countriesGeo.features;

      gCountries.selectAll("path")
        .data(countriesGeo.features)
        .enter()
        .append("path")
        .attr("class", "country-path")
        .attr("d", path as any)
        .attr("fill", "#141c2c")
        .attr("stroke", "#212d45")
        .attr("stroke-width", 0.4)
        .style("cursor", "pointer")
        .on("mouseover", function() {
          d3.select(this).attr("fill", "#1b2c45");
        })
        .on("mouseout", function() {
          const d = d3.select(this).datum() as any;
          if (selectedCountry && d.properties.name === selectedCountry) {
            d3.select(this).attr("fill", "rgba(59, 130, 246, 0.25)");
          } else {
            d3.select(this).attr("fill", "#141c2c");
          }
        })
        .on("click", (event, d: any) => {
          event.stopPropagation();
          setSelectedCountry(d.properties.name);
        });
    }).catch(err => {
      console.warn("Failed to load map topology. Rendering high-fidelity grids fallback", err);
    });

    // Set up dragging behaviour
    let isDragging = false;
    let startX = 0;
    let startAngle = 0;

    const dragStarted = (event: any) => {
      isDragging = true;
      startX = event.clientX || (event.touches && event.touches[0].clientX);
      startAngle = rotationAngleRef.current;
    };

    const dragged = (event: any) => {
      if (!isDragging) return;
      const currentX = event.clientX || (event.touches && event.touches[0].clientX);
      const diffX = currentX - startX;
      rotationAngleRef.current = startAngle + diffX * 0.25;
      
      // Force immediate redraw
      redrawGlobe();
    };

    const dragEnded = () => {
      isDragging = false;
    };

    const svgElement = svgRef.current;
    svgElement.addEventListener("mousedown", dragStarted);
    window.addEventListener("mousemove", dragged);
    window.addEventListener("mouseup", dragEnded);

    svgElement.addEventListener("touchstart", dragStarted, { passive: true });
    window.addEventListener("touchmove", dragged, { passive: true });
    window.addEventListener("touchend", dragEnded);

    // Redraw function that recalculates projected coords
    const redrawGlobe = () => {
      if (!projectionRef.current) return;
      const proj = projectionRef.current;
      proj.rotate([rotationAngleRef.current, 0, 0]);

      // Redraw sphere & graticules
      gSphere.selectAll("path").attr("d", path as any);
      gGraticule.selectAll("path").attr("d", path as any);

      // Redraw Countries whitelisted
      gCountries.selectAll(".country-path")
        .attr("d", path as any)
        .attr("fill", (d: any) => {
          if (selectedCountry && d?.properties?.name === selectedCountry) {
            return "rgba(59, 130, 246, 0.35)";
          }
          return "#141c2c";
        });

      // Draw Arcs
      gArcs.selectAll("*").remove();
      gGlows.selectAll("*").remove();

      const lineGenerator = d3.line()
        .x(d => d[0])
        .y(d => d[1])
        .curve(d3.curveCatmullRom);

      const now = Date.now();
      activeArcsRef.current = activeArcsRef.current.filter(arc => {
        const elapsed = now - arc.createdAt;
        if (elapsed > 1600) return false; // expire after 1.6s

        // Project arc points
        const projectedPoints: [number, number][] = [];
        arc.points.forEach((pt: [number, number]) => {
          const pr = proj(pt);
          if (pr) projectedPoints.push(pr as [number, number]);
        });

        if (projectedPoints.length < 2) return true;

        const pathData = lineGenerator(projectedPoints);
        if (pathData) {
          // Draw primary trail
          const pathEl = gArcs.append("path")
            .attr("d", pathData)
            .attr("fill", "none")
            .attr("stroke", arc.color)
            .attr("stroke-width", 1.2)
            .attr("stroke-linecap", "round")
            .attr("opacity", Math.max(0, 1 - elapsed / 1600));

          // Animated tracing laser pulse
          const totalLength = (pathEl.node() as any).getTotalLength();
          pathEl
            .attr("stroke-dasharray", `${totalLength / 4} ${totalLength}`)
            .attr("stroke-dashoffset", totalLength - (elapsed / 1200) * totalLength);

          // Render target explosion pulse if arc is mostly completed
          const pTarget = proj(arc.targetCoords);
          if (pTarget && elapsed > 600) {
            const ratio = (elapsed - 600) / 1000; // 0 to 1
            gGlows.append("circle")
              .attr("cx", pTarget[0])
              .attr("cy", pTarget[1])
              .attr("r", 1.5 + ratio * 15)
              .attr("fill", arc.color)
              .attr("opacity", Math.max(0, 0.8 - ratio));
          }

          // Source emission ripple
          const pSource = proj(arc.sourceCoords);
          if (pSource && elapsed < 500) {
            const ratioSrc = elapsed / 500;
            gGlows.append("circle")
              .attr("cx", pSource[0])
              .attr("cy", pSource[1])
              .attr("r", 1 + ratioSrc * 8)
              .attr("fill", arc.color)
              .attr("opacity", Math.max(0, 0.5 - ratioSrc));
          }
        }
        return true;
      });
    };

    // Frame-by-frame auto rotation ticker
    let animationFrameId: number;
    const ticker = () => {
      if (isRotating && !isDragging) {
        rotationAngleRef.current += rotationSpeed;
      }
      redrawGlobe();
      animationFrameId = requestAnimationFrame(ticker);
    };

    ticker();

    return () => {
      cancelAnimationFrame(animationFrameId);
      svgElement.removeEventListener("mousedown", dragStarted);
      window.removeEventListener("mousemove", dragged);
      window.removeEventListener("mouseup", dragEnded);

      svgElement.removeEventListener("touchstart", dragStarted);
      window.removeEventListener("touchmove", dragged);
      window.removeEventListener("touchend", dragEnded);
    };
  }, [isRotating, rotationSpeed, selectedCountry]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      if (!svgRef.current || !projectionRef.current) return;
      const width = containerRef.current?.clientWidth || 460;
      const height = 400;
      d3.select(svgRef.current).attr("width", "100%").attr("height", height);
      projectionRef.current.translate([width / 2, height / 2]);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ══════════════════════════════════════════════════════════════
  // CALCULATE LEADERBOARDS
  // ══════════════════════════════════════════════════════════════

  // Top source countries tallies
  const sourceScores = allHistory.reduce<Record<string, number>>((acc, curr) => {
    acc[curr.from] = (acc[curr.from] || 0) + 1;
    return acc;
  }, {});

  const sortedSources = Object.entries(sourceScores)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 6);

  const maxSourceCount = Math.max(...(Object.values(sourceScores) as number[]), 1);

  // Top target countries tallies
  const targetScores = allHistory.reduce<Record<string, number>>((acc, curr) => {
    acc[curr.to] = (acc[curr.to] || 0) + 1;
    return acc;
  }, {});

  const sortedTargets = Object.entries(targetScores)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 6);

  const maxTargetCount = Math.max(...(Object.values(targetScores) as number[]), 1);

  // ══════════════════════════════════════════════════════════════
  // RENDER Dossier Details for Selected Country
  // ══════════════════════════════════════════════════════════════

  const inboundHistory = allHistory.filter(a => a.to === selectedCountry);
  const outboundHistory = allHistory.filter(a => a.from === selectedCountry);
  const isThreatSource = outboundHistory.length > inboundHistory.length;

  const countryHistory = isThreatSource ? outboundHistory : inboundHistory;
  const countryMalwareCount = countryHistory.filter(a => a.type === "malware").length;
  const countryPhishingCount = countryHistory.filter(a => a.type === "phishing").length;
  const countryExploitCount = countryHistory.filter(a => a.type === "exploit").length;

  return (
    <div className="space-y-6">
      
      {/* 1. Threat Telemetry Header (Check Point Style) */}
      <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-100 flex items-center gap-2">
                Live Cyber Threat Map
                <span className="text-[10px] font-mono px-2 py-0.5 bg-brand-blue/10 border border-brand-blue/20 text-brand-blue rounded uppercase tracking-wider">
                  ThreatCloud AI
                </span>
              </h1>
              <p className="text-xs text-gray-500">Global vector analysis mapping real-time zero-day intrusion streams.</p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-4 md:gap-8 bg-cyber-dark/40 border border-cyber-border/60 rounded-xl px-5 py-3">
            
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2.5 h-2.5 rounded-full bg-[#e31937] shrink-0" />
                <span>Malware</span>
              </div>
              <div className="text-lg font-bold font-mono text-gray-100">{stats.malware.toLocaleString()}</div>
            </div>

            <div className="w-px h-8 bg-cyber-border shrink-0 hidden sm:block" />

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2.5 h-2.5 rounded-full bg-[#af52de] shrink-0" />
                <span>Phishing</span>
              </div>
              <div className="text-lg font-bold font-mono text-gray-100">{stats.phishing.toLocaleString()}</div>
            </div>

            <div className="w-px h-8 bg-cyber-border shrink-0 hidden sm:block" />

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f5a623] shrink-0" />
                <span>Exploit</span>
              </div>
              <div className="text-lg font-bold font-mono text-gray-100">{stats.exploit.toLocaleString()}</div>
            </div>

            <div className="w-px h-8 bg-cyber-border shrink-0 hidden sm:block" />

            <div className="space-y-1 bg-[#10192d] px-3.5 py-1 rounded-lg border border-brand-blue/20">
              <div className="text-[9px] uppercase font-mono tracking-wider text-brand-blue font-bold">Today's Attacks</div>
              <div className="text-xl font-bold font-mono text-brand-blue">{stats.total.toLocaleString()}</div>
            </div>

          </div>
        </div>
      </div>

      {/* 2. Main Map Canvas & Stats Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive D3 rotating globe */}
        <div ref={containerRef} className="lg:col-span-8 bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg relative flex flex-col justify-between overflow-hidden min-h-[500px]">
          
          {/* Controls overlay */}
          <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
            <button
              onClick={() => setIsRotating(!isRotating)}
              className="px-2.5 py-1.5 bg-cyber-dark border border-cyber-border/80 hover:border-brand-blue/40 text-gray-300 rounded-lg text-[10px] font-mono flex items-center gap-1 cursor-pointer transition"
            >
              {isRotating ? <Pause className="w-3.5 h-3.5 text-amber-500" /> : <Play className="w-3.5 h-3.5 text-green-500" />}
              <span>{isRotating ? "Pause Rotation" : "Auto Rotate"}</span>
            </button>

            <div className="flex items-center bg-cyber-dark border border-cyber-border/80 rounded-lg px-2 text-[10px] font-mono text-gray-400">
              <Compass className="w-3.5 h-3.5 mr-1 text-brand-blue" />
              <span>Rotation speed:</span>
              <select
                value={rotationSpeed}
                onChange={(e) => setRotationSpeed(Number(e.target.value))}
                className="bg-transparent border-none text-brand-blue font-bold py-0.5 px-1 focus:outline-none"
              >
                <option value="0.01">0.25x</option>
                <option value="0.04">1.0x (Standard)</option>
                <option value="0.12">3.0x (High)</option>
                <option value="0.25">6.0x (Hyper)</option>
              </select>
            </div>

            <button
              onClick={() => {
                setIsDdosActive(!isDdosActive);
              }}
              className={`px-2.5 py-1.5 border rounded-lg text-[10px] font-mono flex items-center gap-1 cursor-pointer transition ${
                isDdosActive 
                  ? "bg-red-500/20 text-red-400 border-red-500/40 animate-pulse" 
                  : "bg-[#18111b] border-purple-500/20 text-purple-400 hover:border-purple-500/40"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isDdosActive ? "Stop DDoS Anomaly" : "Simulate Mass DDoS"}</span>
            </button>
          </div>

          <div className="absolute top-4 right-4 z-10 text-[9px] font-mono text-gray-500 bg-cyber-dark/85 border border-cyber-border px-2 py-1 rounded">
            Drag globe to manually re-project coordinates
          </div>

          {/* D3 Globe stage */}
          <div className="w-full flex-1 flex items-center justify-center my-6 relative select-none">
            <svg ref={svgRef} className="cursor-grab active:cursor-grabbing max-w-full drop-shadow-[0_0_40px_rgba(59,130,246,0.1)]" />
            
            {/* Ambient map stars fallback background */}
            <div className="absolute inset-0 pointer-events-none -z-10 opacity-20 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>

          {/* Map Footer indicators */}
          <div className="border-t border-cyber-border/40 pt-4 flex items-center justify-between gap-4 flex-wrap text-[10px] font-mono text-gray-500">
            <div className="flex gap-4">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span>WAF Active: 23 Whitelists</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                <span>Telemetry sync: standard</span>
              </div>
            </div>
            <div>
              Today's Attacks Tracked: <span className="text-gray-300 font-bold">{stats.total}</span>
              <span className="mx-2">·</span>
              Last Intrusion: <span className="text-red-400">{lastUpdated}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Recent Attacks Feed */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Recent Attacks Card */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex-1 flex flex-col min-h-[380px]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-blue" />
                <h2 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300">
                  Recent Attack Stream
                </h2>
              </div>
              <span className="text-[10px] font-mono bg-cyber-dark px-2 py-0.5 rounded border border-cyber-border text-gray-500">
                {feed.length} Active
              </span>
            </div>

            {/* Scrollable Feed stream */}
            <div className="flex-1 overflow-y-auto max-h-[380px] space-y-2 pr-1.5 custom-scrollbar">
              {feed.map((atk) => {
                const flagSrc = getFlagImgUrl(atk.from, 16);
                const flagTgt = getFlagImgUrl(atk.to, 16);
                const colorConfig = COL[atk.type];

                return (
                  <div
                    key={atk.id}
                    onClick={() => setSelectedCountry(atk.from)}
                    className="p-2.5 bg-cyber-dark/40 border border-cyber-border/60 hover:border-brand-blue/30 rounded-xl transition flex items-center justify-between gap-3 text-xs cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {/* Colored bullet reflecting threat style */}
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 animate-ping absolute opacity-30`} style={{ backgroundColor: colorConfig.stroke }} />
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 relative`} style={{ backgroundColor: colorConfig.stroke }} />

                      <div className="min-w-0">
                        <div className="font-semibold text-gray-200 truncate group-hover:text-brand-blue transition">
                          {atk.name}
                        </div>
                        <div className="text-[10px] text-gray-500 font-mono mt-0.5 flex items-center gap-1 flex-wrap">
                          {flagSrc && <img className="w-3.5 h-2.5 rounded-sm shrink-0 object-cover" src={flagSrc} alt="" />}
                          <span className="text-gray-400 font-sans">{atk.from}</span>
                          <span className="text-gray-600">→</span>
                          {flagTgt && <img className="w-3.5 h-2.5 rounded-sm shrink-0 object-cover" src={flagTgt} alt="" />}
                          <span className="text-gray-400 font-sans">{atk.to}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <span className={`px-1.5 py-0.5 text-[8px] font-mono uppercase font-bold rounded ${colorConfig.bg} ${colorConfig.text} border ${colorConfig.border}`}>
                        {atk.type}
                      </span>
                      <span className="text-[9px] font-mono text-gray-500 mt-1">{atk.time}</span>
                    </div>
                  </div>
                );
              })}

              {feed.length === 0 && (
                <div className="text-center text-gray-500 py-16 text-xs font-mono">
                  Loading live cyber telemetry...
                </div>
              )}
            </div>
          </div>

          {/* Threat Injection Control Box */}
          <div className="bg-cyber-card border border-cyber-border rounded-xl p-4 shadow-lg">
            <h3 className="text-[10px] uppercase tracking-wider font-mono font-bold text-gray-400 mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3 text-brand-blue" />
              Threat Injection Sandbox
            </h3>
            <p className="text-[11px] text-gray-500 leading-normal mb-3">
              Trigger a custom cyber payload transmission to inspect geodesic visual trajectories.
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => triggerAttack("malware")}
                className="py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/40 text-red-400 rounded-lg text-[10px] font-mono font-semibold transition cursor-pointer text-center"
              >
                + Malware
              </button>
              <button
                onClick={() => triggerAttack("phishing")}
                className="py-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 hover:border-purple-500/40 text-purple-400 rounded-lg text-[10px] font-mono font-semibold transition cursor-pointer text-center"
              >
                + Phishing
              </button>
              <button
                onClick={() => triggerAttack("exploit")}
                className="py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 text-amber-400 rounded-lg text-[10px] font-mono font-semibold transition cursor-pointer text-center"
              >
                + Exploit
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* 3. Top Source/Target Countries lists & Selected Country Dossier */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Top Source Countries */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
          <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 mb-3 flex items-center gap-1.5">
            <span className="w-1.5 h-3 bg-red-500 rounded-full" />
            Top Source Countries
          </h3>

          <div className="space-y-3">
            {sortedSources.map(([country, count], idx) => {
              const flag = getFlagImgUrl(country, 20);
              const countNum = count as number;
              const percentage = Math.round((countNum / maxSourceCount) * 100);

              return (
                <div
                  key={country}
                  onClick={() => setSelectedCountry(country)}
                  className="space-y-1 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs text-gray-300">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono text-gray-500 w-3 shrink-0">0{idx + 1}</span>
                      {flag && <img className="w-4 h-3 rounded-sm shrink-0 object-cover" src={flag} alt="" />}
                      <span className="font-semibold text-gray-200 truncate group-hover:text-brand-blue transition">{country}</span>
                    </div>
                    <span className="font-mono text-gray-400 font-bold shrink-0">{countNum} attacks</span>
                  </div>
                  {/* Proportional ratio bar */}
                  <div className="h-1 bg-cyber-dark rounded-full overflow-hidden flex">
                    <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}

            {sortedSources.length === 0 && (
              <div className="text-center text-gray-500 py-10 text-xs font-mono">
                No outbound streams captured yet.
              </div>
            )}
          </div>
        </div>

        {/* Top Target Countries */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg">
          <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 mb-3 flex items-center gap-1.5">
            <span className="w-1.5 h-3 bg-brand-blue rounded-full" />
            Top Target Countries
          </h3>

          <div className="space-y-3">
            {sortedTargets.map(([country, count], idx) => {
              const flag = getFlagImgUrl(country, 20);
              const countNum = count as number;
              const percentage = Math.round((countNum / maxTargetCount) * 100);

              return (
                <div
                  key={country}
                  onClick={() => setSelectedCountry(country)}
                  className="space-y-1 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs text-gray-300">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono text-gray-500 w-3 shrink-0">0{idx + 1}</span>
                      {flag && <img className="w-4 h-3 rounded-sm shrink-0 object-cover" src={flag} alt="" />}
                      <span className="font-semibold text-gray-200 truncate group-hover:text-brand-blue transition">{country}</span>
                    </div>
                    <span className="font-mono text-gray-400 font-bold shrink-0">{countNum} targets</span>
                  </div>
                  {/* Proportional ratio bar */}
                  <div className="h-1 bg-cyber-dark rounded-full overflow-hidden flex">
                    <div className="bg-brand-blue h-full rounded-full transition-all duration-500" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}

            {sortedTargets.length === 0 && (
              <div className="text-center text-gray-500 py-10 text-xs font-mono">
                No incoming targets whitelisted.
              </div>
            )}
          </div>
        </div>

        {/* Selected Country Profile Dossier Sidebar */}
        <div className="bg-cyber-card border border-cyber-border rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-cyber-border pb-2.5 mb-3">
              <h3 className="text-xs uppercase tracking-wider font-display font-bold text-gray-300 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-brand-blue" />
                {selectedCountry 
                  ? (isThreatSource ? "Threat Origin Dossier" : "Target Profile Dossier") 
                  : "Country Profile Dossier"}
              </h3>
              {selectedCountry && (
                <button
                  onClick={() => setSelectedCountry(null)}
                  className="text-[9px] font-mono text-gray-500 hover:text-gray-300"
                >
                  Clear filter
                </button>
              )}
            </div>

            {selectedCountry ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 bg-cyber-dark/60 p-2.5 rounded-lg border border-cyber-border">
                  {getFlagImgUrl(selectedCountry, 32) && (
                    <img 
                      className="w-8 h-5 rounded shadow object-cover shrink-0" 
                      src={getFlagImgUrl(selectedCountry, 32)} 
                      referrerPolicy="no-referrer"
                      alt="" 
                    />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-gray-100">{selectedCountry}</h4>
                    <p className="text-[9px] font-mono text-gray-500 uppercase">
                      ISO Code: {COUNTRY_FLAGS[selectedCountry] || "UNKNOWN"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-red-500/5 p-2 rounded border border-red-500/10">
                    <div className="text-red-400 font-bold font-mono">{countryMalwareCount}</div>
                    <div className="text-[8px] text-gray-500 mt-0.5">Malware</div>
                  </div>
                  <div className="bg-purple-500/5 p-2 rounded border border-purple-500/10">
                    <div className="text-purple-400 font-bold font-mono">{countryPhishingCount}</div>
                    <div className="text-[8px] text-gray-500 mt-0.5">Phishing</div>
                  </div>
                  <div className="bg-amber-500/5 p-2 rounded border border-amber-500/10">
                    <div className="text-amber-400 font-bold font-mono">{countryExploitCount}</div>
                    <div className="text-[8px] text-gray-500 mt-0.5">Exploits</div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] font-mono uppercase text-gray-500 block">
                    Recent {isThreatSource ? "Outbound" : "Inbound"} Activity ({countryHistory.length})
                  </span>
                  
                  <div className="max-h-24 overflow-y-auto space-y-1 text-[10px] font-mono pr-1 custom-scrollbar">
                    {countryHistory.slice(0, 10).map((a, i) => {
                      const displayCountry = isThreatSource ? a.to : a.from;
                      const flagUrl = getFlagImgUrl(displayCountry, 16);
                      return (
                        <div key={i} className="flex items-center justify-between text-gray-400 border-b border-cyber-border/20 py-1 gap-2">
                          <span className="truncate max-w-[120px]" title={a.name}>{a.name}</span>
                          <div className="flex items-center gap-1 shrink-0 text-gray-500">
                            {flagUrl && (
                              <img 
                                className="w-3.5 h-2.5 rounded-sm object-cover shrink-0" 
                                src={flagUrl} 
                                referrerPolicy="no-referrer"
                                alt="" 
                              />
                            )}
                            <span>{isThreatSource ? `To ${a.to}` : `From ${a.from}`}</span>
                          </div>
                        </div>
                      );
                    })}
                    {countryHistory.length === 0 && (
                      <div className="text-center text-gray-500 py-4 text-[10px]">
                        No logged events found for this country.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 space-y-2">
                <Globe className="w-10 h-10 text-gray-600 animate-pulse mx-auto" />
                <div className="space-y-0.5">
                  <p className="text-xs text-gray-400 font-semibold">No Country Selected</p>
                  <p className="text-[10px] text-gray-500 max-w-[180px] leading-relaxed mx-auto">
                    Click any continent or country on the rotating globe to display its threat ledger.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-cyber-border/40 pt-3 mt-4 text-[9px] text-gray-500 text-center leading-normal">
            Geographic references are mapped to centralized coordinate directories. Overrides are whitelisted via edge DNS settings.
          </div>
        </div>

      </div>

    </div>
  );
}
