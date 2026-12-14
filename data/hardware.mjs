/**
 * @typedef {import('../gulp/renderHardware.mts').HardwareSystem} HardwareSystem
 */

/**
 * Desktop configurations.
 * @type {HardwareSystem[]}
 */
export const desktops = [
    {
        name: "Personal",
        items: [
            { type: "Motherboard", name: "ASUS PRIME Z790-P WIFI D4", url: "https://www.asus.com/us/motherboards-components/motherboards/prime/prime-z790-p-wifi-d4/" },
            { type: "Case", name: "be quiet! Dark Base PRO 901 Black", url: "https://www.bequiet.com/en-us/products/dark-base-pro-901-black" },
            { type: "PSU", name: "Corsair HX1000i", url: "https://www.corsair.com/us/en/p/psu/cp-9020074-na/hxi-series-hx1000i-high-performance-atx-power-supply-1000-watt-80-plus-platinum-certified-psu-cp-9020074-na" },
            { type: "CPU", name: "Intel Core i9-14900KS", url: "https://www.intel.com/content/www/us/en/products/sku/237504/intel-core-i9-processor-14900ks-36m-cache-up-to-6-20-ghz/specifications.html" },
            { type: "Memory", name: "128GB (4 x Team T-FORCE ZEUS 32GB) DDR4-3200", url: "https://www.teamgroupinc.com/en/product-detail/memory/T-FORCE/zeus-ddr4/zeus-ddr4-TTZD464G3200HC22DC01/" },
            { type: "Storage", name: "2x Rocket NVMe 4.0 SSD 2TB in RAID 0", url: "https://sabrent.com/products/sb-rocket-nvme4-2tb" },
            { type: "Video Card", name: "Dell GeForce RTX 3090", url: "https://www.techpowerup.com/gpu-specs/dell-rtx-3090-oem.b11452" },
            { type: "Operating System", name: "Windows 11 Pro 64-bit", url: "https://www.microsoft.com/en-us/windows/business/windows-11-pro" },
            {
                type: "Monitor",
                entries: [
                    { name: "2x V7 L27HAS2K-2NR", url: "https://www.v7world.com/uk/27-2k-qhd-2560-x-1440-ads-led-monitor.html" },
                    { name: "27\" ViewFinity S60UA", url: "https://www.samsung.com/us/monitors/flat/27-s60ua-qhd-high-resolution-monitor-with-usb-type-c-sku-ls27a600uunxgo/" }
                ]
            },
            { type: "Mouse", name: "Kensington Expert Mouse® Wired Trackball", url: "https://www.kensington.com/p/products/electronic-control-solutions/trackball-products/expert-mouse-wired-trackball/" },
            { type: "Keyboard", name: "Everest Max", url: "https://mountain.gg/keyboards/everest-max/" },
            { type: "Headphones", name: "SteelSeries Arctis Nova Pro", url: "https://steelseries.com/gaming-headsets/arctis-nova-pro?connectivityType=wireless" },
            { type: "Webcam", name: "Logitech 4K Pro Webcam", url: "https://www.logitech.com/en-us/shop/p/brio-4k.960-001390" },
            { type: "Wi-Fi/Bluetooth", name: "Intel® Wi-Fi 6E AX210", url: "https://www.intel.com/content/www/us/en/products/sku/204836/intel-wifi-6e-ax210-gig/specifications.html" },
            { type: "MIDI Controller", name: "MPK Mini 2", url: "https://www.akaipro.com/downloads-and-support/downloads/?product=MPK%20Mini%20MKII" }
        ]
    },
    {
        name: "Intel® NUC 10 Performance Kit",
        items: [
            { type: "Base", name: "PPNUC10i3FNB", url: "https://cdrdv2-public.intel.com/841263/NUC10i357FN_TechProdSpec.pdf" },
            { type: "Memory", name: "8GB (2 x Crucial 4GB DDR4-2400 SODIMM)", url: "https://www.crucial.com/memory/ddr4/ct4g4sfs824a" },
            { type: "Storage", name: "128GB Intel SSD 760p", url: "https://www.intel.com/content/dam/www/public/us/en/documents/product-briefs/ssd-760p-product-brief.pdf" }
        ]
    },
    {
        name: "Intel® NUC Kit NUC6i7KYK",
        items: [
            { type: "Base", name: "NUC6i7KYK", url: "https://www.intel.com/content/www/us/en/products/sku/89187/intel-nuc-kit-nuc6i7kyk/specifications.html" },
            { type: "Memory", name: "8GB (2 x Crucial 4GB DDR4-2400 SODIMM)", url: "https://www.crucial.com/memory/ddr4/ct4g4sfs824a" },
            { type: "Storage", name: "128GB M.2 SSD 830S", url: "https://us.transcend-info.com/Products/No-982" }
        ]
    },
    {
        name: "Lenovo ThinkPad X1 Yoga Gen 8",
        items: [
            { type: "Base", name: "ThinkPad X1 Yoga Gen 8 (14\" Intel)", url: "https://psref.lenovo.com/Product/ThinkPad/ThinkPad_X1_Yoga_Gen_8?tab=spec" },
            { type: "CPU", name: "Intel Core i7-1370P", url: "https://www.intel.com/content/www/us/en/products/sku/232146/intel-core-i71370p-processor-24m-cache-up-to-5-20-ghz/specifications.html" },
            { type: "Memory", name: "64GB LPDDR5X 5200MHz" },
            { type: "Screen", name: "14\" WQUXGA OLED (3840 x 2400) HDR400, touchscreen" },
            { type: "Storage", name: "1TB NVMe" }
        ]
    }
];

/**
 * Server configurations.
 * @type {HardwareSystem[]}
 */
export const servers = [
    {
        name: "Home Server",
        items: [
            { type: "Base", name: "HP Z8 G4 Workstation", url: "https://support.hp.com/us-en/product/details/hp-z8-g4-workstation/16449803" },
            { type: "CPU", name: "2x Intel® Xeon® Silver 4108", url: "https://www.intel.com/content/www/us/en/products/sku/123544/intel-xeon-silver-4108-processor-11m-cache-1-80-ghz/specifications.html" },
            { type: "Memory", name: "216GB DDR4-2400 ECC RDIMM" },
            {
                type: "Storage (NVMe)",
                entries: [
                    { name: "4x Samsung 970 EVO Plus 1TB", url: "https://www.samsung.com/ie/memory-storage/nvme-ssd/970-evo-plus-nvme-m-2-ssd-1tb-mz-v7s1t0bw/" },
                    { name: "2x WDC PC SN730 1TB", url: "https://documents.sandisk.com/content/dam/asset-library/en_us/assets/public/western-digital/product/internal-drives/pc-sn730-nvme-ssd/product-brief-pc-sn730-nvme-ssd.pdf" },
                    { name: "2x Samsung PM981 1TB", url: "https://www.techpowerup.com/ssd-specs/samsung-pm981-1-tb.d1220" },
                    { name: "Samsung PM981a 1TB", url: "https://semiconductor.samsung.com/ssd/pc-ssd/pm981a/" },
                    { name: "Samsung PM9A1 1TB", url: "https://semiconductor.samsung.com/ssd/pc-ssd/pm9a1/" },
                    { name: "Samsung 960 EVO 1TB", url: "https://www.samsung.com/sg/memory-storage/nvme-ssd/960-evo-nvme-m-2-ssd-1tb-mz-v6e1t0bw/" },
                    { name: "Samsung PM981 256GB", url: "https://www.techpowerup.com/ssd-specs/samsung-pm981-256-gb.d1222" }
                ]
            },
            {
                type: "Storage (SATA)",
                entries: [
                    { name: "2x Micron 1100 1TB", url: "https://www.micro-semiconductor.com/datasheet/59-MTFDDAV256TBN-1AR12TAYY.pdf" },
                    { name: "Samsung PM871b 1TB", url: "https://www.techpowerup.com/ssd-specs/samsung-pm871b-1-tb.d3056" },
                    { name: "Crucial MX500 1TB", url: "https://www.techpowerup.com/ssd-specs/crucial-mx500-1-tb.d945" }
                ]
            },
            {
                type: "Storage (HDD)",
                entries: [
                    { name: "Toshiba Enterprise 18TB", url: "https://storage.toshiba.com/enterprise-hdd/cloud-scale-capacity/mg09-series" },
                    { name: "Seagate IronWolf Pro 20TB", url: "https://www.seagate.com/products/nas-drives/ironwolf-pro-hard-drive/" }
                ]
            },
            { type: "AI Accelerator", name: "Qualcomm Cloud AI 100", url: "https://www.qualcomm.com/products/technology/processors/cloud-artificial-intelligence/cloud-ai-100" },
            {
                type: "Video Card",
                entries: [
                    { name: "MSI GeForce RTX 2060 SUPER VENTUS", url: "https://us.msi.com/Graphics-Card/GeForce-RTX-2060-SUPER-VENTUS/Specification" },
                    { name: "NVIDIA GeForce GTX 1080", url: "https://www.nvidia.com/content/nvidiaGDC/zz/en_ZZ/geforce/products/10series/geforce-gtx-1080.html" }
                ]
            },
            { type: "Operating System", name: "Proxmox Virtual Environment 9.1", url: "https://www.proxmox.com/en/products/proxmox-virtual-environment/overview" }
        ]
    }
];
