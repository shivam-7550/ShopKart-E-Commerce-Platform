package com.shopkart.config;

import com.shopkart.entity.*;
import com.shopkart.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.admin-email:admin@shopkart.in}")
    private String adminEmail;

    @Value("${app.seed.admin-password:Admin@1234}")
    private String adminPassword;

    @Value("${app.seed.user-email:rahul@shopkart.in}")
    private String userEmail;

    @Value("${app.seed.user-password:User@1234}")
    private String userPassword;

    public DataSeeder(
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            AddressRepository addressRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) return;

        User admin = ensureUser("ShopKart Admin", adminEmail, "9876500001", adminPassword, Role.ADMIN);
        User demoUser = ensureUser("Rahul Sharma", userEmail, "9876543210", userPassword, Role.USER);

        if (addressRepository.findByUserIdOrderByDefaultAddressDescIdDesc(demoUser.getId()).isEmpty()) {
            Address addr = new Address();
            addr.setUser(demoUser);
            addr.setFullName("Rahul Sharma");
            addr.setPhone("9876543210");
            addr.setPincode("110001");
            addr.setLocality("Connaught Place");
            addr.setStreetAddress("B-42, Inner Circle, Block B");
            addr.setCity("New Delhi");
            addr.setState("Delhi");
            addr.setLandmark("Near Rajiv Chowk Metro Gate 4");
            addr.setAddressType("HOME");
            addr.setDefaultAddress(true);
            addressRepository.save(addr);
        }

        if (categoryRepository.count() > 0 || productRepository.count() > 0) {
            return;
        }

        log.info("Seeding ShopKart categories and realistic Flipkart-style products...");

        Category mobiles = saveCat("Mobiles", "mobiles", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80", 1);
        Category electronics = saveCat("Electronics", "electronics", "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80", 2);
        Category fashion = saveCat("Fashion", "fashion", "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=400&q=80", 3);
        Category audio = saveCat("Audio & Wearables", "audio-wearables", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80", 4);
        Category appliances = saveCat("Appliances", "appliances", "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=400&q=80", 5);
        Category home = saveCat("Home & Furniture", "home-furniture", "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80", 6);
        Category beauty = saveCat("Beauty", "beauty", "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80", 7);
        Category sports = saveCat("Sports & Fitness", "sports-fitness", "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=400&q=80", 8);

        // ---------------- MOBILES ----------------
        Product p1 = saveProd(
                "Apple iPhone 15 (Black, 128 GB)", "Apple", mobiles,
                "Dynamic Island bubbles up alerts and Live Activities. Crafted with color-infused glass and aerospace-grade aluminum, powered by the A16 Bionic chip with a 48MP main camera and USB-C.",
                "65999", "79900", 28, 4.7, 1842, true, true, true,
                "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80",
                List.of(
                        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80",
                        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80"
                ),
                List.of("128 GB ROM", "15.49 cm (6.1 inch) Super Retina XDR Display", "48MP + 12MP | 12MP Front Camera", "A16 Bionic Chip, 6 Core Processor", "USB-C Connector with Fast Charging"),
                specs("In The Box", "Handset, USB C Charge Cable (1m), Documentation", "Model Number", "MTP03HN/A", "Display", "6.1 inch OLED Super Retina XDR", "Processor", "Apple A16 Bionic", "Storage", "128 GB", "Water Resistance", "IP68"),
                "Apple Authorised Retail", "1 Year Manufacturer Warranty"
        );

        saveProd(
                "Samsung Galaxy S24 Ultra 5G (Titanium Gray, 256 GB)", "Samsung", mobiles,
                "Galaxy AI powered flagship with built-in S Pen, Titanium frame, stunning 6.8-inch QHD+ Dynamic AMOLED 2X display, Snapdragon 8 Gen 3, and a 200MP pro-grade quad camera.",
                "109999", "134999", 14, 4.6, 964, true, true, true,
                "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80"),
                List.of("12 GB RAM | 256 GB ROM", "17.27 cm (6.8 inch) Quad HD+ AMOLED 120Hz", "200MP + 50MP + 12MP + 10MP | 12MP Front", "5000 mAh Battery with 45W Fast Charge", "Snapdragon 8 Gen 3 Processor"),
                specs("RAM", "12 GB", "Storage", "256 GB", "Battery", "5000 mAh", "Processor", "Snapdragon 8 Gen 3", "S Pen", "Built-in", "Network", "5G"),
                "Samsung India Store", "1 Year Manufacturer Warranty"
        );

        saveProd(
                "OnePlus 12R 5G (Cool Blue, 256 GB)", "OnePlus", mobiles,
                "Flagship performance meets marathon battery life. Powered by Snapdragon 8 Gen 2, 120Hz ProXDR LTPO display, 5500 mAh battery, and 100W SUPERVOOC charging.",
                "39999", "45999", 40, 4.5, 1120, true, true, false,
                "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80"),
                List.of("16 GB RAM | 256 GB ROM", "6.78 inch 1.5K LTPO AMOLED 120Hz", "50MP Sony IMX890 OIS Camera", "5500 mAh Battery | 100W SUPERVOOC", "Snapdragon 8 Gen 2"),
                specs("RAM", "16 GB", "Storage", "256 GB", "Charging", "100W SUPERVOOC", "Display", "6.78 inch AMOLED", "OS", "OxygenOS 14"),
                "OnePlus Official", "1 Year Manufacturer Warranty"
        );

        saveProd(
                "Redmi Note 13 Pro 5G (Arctic White, 128 GB)", "Xiaomi", mobiles,
                "Capture flagship-level 200MP shots with OIS, enjoy a crisp 1.5K AMOLED 120Hz display, and power through the day with 67W turbo charging.",
                "21999", "28999", 65, 4.3, 2410, true, false, true,
                "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=800&q=80"),
                List.of("8 GB RAM | 128 GB ROM", "200MP OIS Main Camera", "Snapdragon 7s Gen 2 5G", "5100 mAh Battery | 67W Turbo Charge", "Corning Gorilla Glass Victus"),
                specs("RAM", "8 GB", "Storage", "128 GB", "Display", "6.67 inch 1.5K AMOLED", "Battery", "5100 mAh", "Protection", "Gorilla Glass Victus"),
                "Mi India Retail", "1 Year Manufacturer Warranty"
        );

        // ---------------- ELECTRONICS ----------------
        Product p5 = saveProd(
                "Apple MacBook Air M3 (13.6 inch, 8 GB, 256 GB SSD) - Midnight", "Apple", electronics,
                "Supercharged by the next-generation M3 chip, MacBook Air delivers up to 18 hours of battery life in an impossibly thin, fanless aluminum enclosure with a Liquid Retina display.",
                "102990", "114900", 12, 4.8, 642, true, true, false,
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80"),
                List.of("Apple M3 8-Core Chip", "8 GB Unified Memory | 256 GB SSD", "13.6 inch Liquid Retina Display", "Up to 18 Hours Battery Life", "MagSafe 3 & Two Thunderbolt Ports"),
                specs("Processor", "Apple M3", "RAM", "8 GB Unified", "Storage", "256 GB SSD", "Display", "13.6 inch (2560x1664)", "Weight", "1.24 kg", "OS", "macOS Sonoma"),
                "Apple Authorised Retail", "1 Year Apple Limited Warranty"
        );

        saveProd(
                "HP Pavilion 15 (Intel Core i5 13th Gen, 16 GB, 512 GB SSD)", "HP", electronics,
                "Built for multitasking and everyday productivity with a crisp FHD IPS anti-glare display, backlit keyboard, B&O dual speakers, and fast charging.",
                "56990", "74990", 22, 4.4, 518, true, true, true,
                "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80"),
                List.of("Intel Core i5-1335U 13th Gen", "16 GB DDR4 RAM | 512 GB NVMe SSD", "15.6 inch Full HD IPS Display", "Windows 11 Home + MS Office 2021", "Backlit Keyboard & Fingerprint Reader"),
                specs("Processor", "Intel Core i5 13th Gen", "RAM", "16 GB DDR4", "Storage", "512 GB SSD", "Graphics", "Intel Iris Xe", "Weight", "1.75 kg"),
                "HP World Retail", "1 Year Onsite Warranty"
        );

        saveProd(
                "Canon EOS R50 Mirrorless Camera with 18-45mm Lens", "Canon", electronics,
                "Compact 24.2MP APS-C mirrorless camera built for creators with 4K 30p uncropped video, Dual Pixel CMOS AF II, and vari-angle touchscreen.",
                "64990", "75995", 10, 4.6, 214, true, false, false,
                "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80"),
                List.of("24.2 MP APS-C CMOS Sensor", "4K 30fps Video Recording", "Dual Pixel CMOS AF II", "RF-S 18-45mm f/4.5-6.3 IS STM Lens", "Vari-angle Touch LCD Screen"),
                specs("Sensor", "24.2 MP CMOS", "Video", "4K 30p", "Lens Mount", "Canon RF", "Weight", "375 g (Body)", "Connectivity", "Wi-Fi & Bluetooth"),
                "Canon Official India", "2 Years Manufacturer Warranty"
        );

        saveProd(
                "Dell 27 inch Full HD IPS Monitor (S2721HN, 75Hz)", "Dell", electronics,
                "Three-sided ultrathin bezel design with IPS panel, AMD FreeSync, ComfortView flicker-free screen, and dual HDMI ports for clean desk setups.",
                "12499", "19999", 35, 4.5, 892, true, false, true,
                "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80"),
                List.of("27 inch Full HD (1920x1080) IPS", "75Hz Refresh Rate | 4ms Response", "AMD FreeSync Support", "2 x HDMI 1.4 Ports", "Anti-glare 99% sRGB Color"),
                specs("Panel Type", "IPS", "Resolution", "1920 x 1080", "Refresh Rate", "75 Hz", "Brightness", "300 nits", "Ports", "2x HDMI, Audio Out"),
                "Dell Authorised Seller", "3 Years Onsite Warranty"
        );

        // ---------------- AUDIO & WEARABLES ----------------
        Product p9 = saveProd(
                "Sony WH-1000XM5 Wireless Noise Cancelling Headphones (Black)", "Sony", audio,
                "Industry-leading active noise cancellation powered by 8 microphones and dual processors. Exceptional sound clarity, 30-hour battery life, and multipoint Bluetooth.",
                "26990", "34990", 30, 4.7, 1524, true, true, true,
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"),
                List.of("Industry-Leading Active Noise Cancellation", "Up to 30 Hours Battery Life", "3-Min Quick Charge = 3 Hours Playback", "Multipoint Connection (2 Devices)", "Crystal Clear Hands-Free Calling"),
                specs("Connectivity", "Bluetooth 5.2", "Driver Size", "30 mm", "Battery Life", "30 hrs (NC ON)", "Weight", "250 g", "Charging", "USB Type-C"),
                "Sony India Store", "1 Year Manufacturer Warranty"
        );

        saveProd(
                "boAt Airdopes 141 ANC TWS Earbuds (42 Hours Playtime)", "boAt", audio,
                "Enjoy uninterrupted music with up to 32dB Active Noise Cancellation, ASAP Charge, ENx quad mics for clear calls, and low-latency BEAST Mode for gaming.",
                "1399", "5990", 120, 4.2, 8450, true, false, true,
                "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80"),
                List.of("32dB Active Noise Cancellation", "42 Hours Total Playback", "10mm Drivers with Signature Sound", "Quad Mics with ENx Technology", "IPX5 Water & Sweat Resistant"),
                specs("Bluetooth", "v5.3", "Playback", "42 Hours", "Charging", "Type-C ASAP Charge", "Resistance", "IPX5"),
                "Imagine Marketing (boAt)", "1 Year Warranty"
        );

        saveProd(
                "Apple Watch Series 9 GPS (45mm, Midnight Aluminium)", "Apple", audio,
                "Smarter, brighter, and mightier with the S9 SiP chip, magical Double Tap gesture, 2000-nit Always-On Retina display, and advanced health sensors.",
                "38999", "44900", 18, 4.8, 730, true, true, false,
                "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80"),
                List.of("45mm Midnight Aluminium Case", "S9 SiP with Double Tap Gesture", "2000 Nits Always-On Retina Display", "ECG, Blood Oxygen & Sleep Tracking", "Swimproof (WR50) & Crash Detection"),
                specs("Dial Size", "45 mm", "Connectivity", "GPS, Wi-Fi, Bluetooth", "Battery", "Up to 18 hours", "Water Resistance", "50 m"),
                "Apple Authorised Retail", "1 Year Manufacturer Warranty"
        );

        saveProd(
                "JBL Flip 6 Portable Bluetooth Speaker (IP67 Waterproof)", "JBL", audio,
                "Bold JBL Original Pro Sound with a 2-way speaker system, 12 hours of playtime, rugged waterproof and dustproof IP67 design, and PartyBoost pairing.",
                "9499", "13999", 45, 4.6, 2110, true, false, false,
                "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80"),
                List.of("30W RMS Bold JBL Pro Sound", "12 Hours Playtime on Single Charge", "IP67 Waterproof & Dustproof", "PartyBoost Stereo Pairing", "USB-C Charging Protection"),
                specs("Output Power", "30 W", "Battery Life", "12 Hours", "Waterproof", "IP67", "Bluetooth", "5.1"),
                "Harman India", "1 Year Warranty"
        );

        // ---------------- FASHION ----------------
        saveProd(
                "Nike Air Max SC Running Shoes for Men (White/Black)", "Nike", fashion,
                "Easygoing lines, heritage track look, and visible Air cushioning make the Nike Air Max SC the perfect finish to any everyday outfit.",
                "4795", "5995", 50, 4.4, 1680, true, true, true,
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"),
                List.of("Breathable Mesh & Leather Upper", "Visible Max Air Heel Cushioning", "Durable Waffle-Inspired Rubber Outsole", "Lightweight Everyday Comfort"),
                specs("Ideal For", "Men", "Outer Material", "Mesh & Leather", "Sole Material", "Rubber", "Closure", "Lace-Up", "Care", "Wipe with clean dry cloth"),
                "Nike Official Store", "6 Months Brand Warranty"
        );

        saveProd(
                "Levi's 511 Slim Fit Stretch Denim Jeans (Dark Indigo)", "Levi's", fashion,
                "Modern slim-fit jeans crafted with comfort stretch cotton denim that sits below the waist and stays slim from hip to ankle.",
                "2199", "3999", 80, 4.3, 3120, true, false, false,
                "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80"),
                List.of("98% Cotton, 2% Elastane Comfort Stretch", "Signature 5-Pocket Styling", "Slim Fit Through Hip & Thigh", "Machine Wash Cold"),
                specs("Fit", "Slim Fit", "Fabric", "Stretch Denim", "Rise", "Mid Rise", "Pattern", "Solid Dark Wash"),
                "Levi's India Retail", "No Warranty (10 Days Easy Return)"
        );

        saveProd(
                "U.S. Polo Assn. Men Solid Pure Cotton Polo T-Shirt (Navy)", "U.S. Polo Assn.", fashion,
                "Timeless pique knit polo crafted from 100% breathable cotton with contrast embroidered crest logo and ribbed collar.",
                "1249", "2499", 95, 4.4, 4215, true, false, true,
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"),
                List.of("100% Pure Combed Cotton", "Regular Fit with Side Slits", "Breathable Pique Knit Fabric", "Signature Embroidered Logo"),
                specs("Fabric", "100% Cotton", "Sleeve", "Half Sleeve", "Fit", "Regular", "Collar", "Polo Neck"),
                "USPA Official", "10 Days Easy Return"
        );

        saveProd(
                "Ray-Ban Classic Aviator Polarized Sunglasses (Gold/Green)", "Ray-Ban", fashion,
                "Iconic teardrop aviator sunglasses with UV400 polarized crystal lenses, lightweight metal frame, and adjustable nose pads.",
                "6490", "8590", 30, 4.6, 540, true, true, false,
                "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80"),
                List.of("100% UV400 Polarized Protection", "Scratch-Resistant Crystal Lenses", "Lightweight Arista Gold Frame", "Includes Original Case & Cloth"),
                specs("Frame Shape", "Aviator", "Frame Material", "Metal", "Lens Feature", "Polarized UV400", "Size", "58 mm"),
                "Luxottica Retail India", "2 Years Manufacturer Warranty"
        );

        // ---------------- APPLIANCES ----------------
        saveProd(
                "LG 7 kg 5 Star Fully Automatic Front Load Washing Machine", "LG", appliances,
                "Powered by AI Direct Drive technology that detects fabric softness and optimizes wash motions. Includes Steam Allergy Care and Inverter Direct Drive motor.",
                "29990", "44990", 16, 4.5, 1340, true, true, true,
                "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80"),
                List.of("7 kg Capacity | Suitable for 3-4 Members", "5 Star Energy Rating | 1200 RPM Spin", "AI Direct Drive & Steam Wash", "In-built Heater & Stainless Steel Drum", "10 Years Warranty on Motor"),
                specs("Capacity", "7 kg", "Type", "Front Load", "Energy Rating", "5 Star", "Max Spin Speed", "1200 RPM", "Warranty", "2 Yrs Product / 10 Yrs Motor"),
                "LG Electronics India", "2 Years Comprehensive Warranty"
        );

        saveProd(
                "Philips Air Fryer HD9252/90 Digital (4.1L, Rapid Air Tech)", "Philips", appliances,
                "Fry, bake, grill, roast, and reheat with up to 90% less fat using patented Rapid Air Technology. Features digital touch screen with 7 presets.",
                "7499", "11995", 38, 4.6, 2890, true, true, false,
                "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80"),
                List.of("4.1L Basket Capacity | 1400W Power", "Up to 90% Less Fat Cooking", "7 Preset Touch Control Panel", "Dishwasher-Safe Removable Parts", "Keep Warm Function"),
                specs("Capacity", "4.1 Liters", "Power", "1400 W", "Controls", "Digital Touch", "Presets", "7 Menus"),
                "Philips Domestic India", "2 Years Brand Warranty"
        );

        saveProd(
                "Samsung 236 L 3 Star Digital Inverter Frost Free Refrigerator", "Samsung", appliances,
                "Spacious double door refrigerator with Twin Cooling Plus, Digital Inverter Compressor for 50% less energy use, and toughened glass shelves.",
                "25490", "37990", 12, 4.4, 980, true, false, false,
                "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80"),
                List.of("236 Litres Double Door Frost Free", "Digital Inverter Compressor", "3 Star Energy Rating", "Stabilizer Free Operation (100V-300V)", "20 Years Warranty on Compressor"),
                specs("Capacity", "236 L", "Energy Rating", "3 Star", "Defrost", "Frost Free", "Shelves", "Toughened Glass"),
                "Samsung India Store", "1 Year Comprehensive / 20 Years Compressor"
        );

        // ---------------- HOME & FURNITURE ----------------
        saveProd(
                "Wakefit Orthopedic Memory Foam Queen Mattress (78x60x6 inch)", "Wakefit", home,
                "Engineered with medium-firm orthopedic memory foam and breathable knitted cover to align your spine and deliver cool, restorative sleep every night.",
                "9499", "14999", 25, 4.5, 4120, true, true, true,
                "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80"),
                List.of("Queen Size: 78 x 60 x 6 Inches", "Orthopedic Back Support Foam", "Zero Motion Transfer Technology", "Removable & Washable Outer Cover", "10 Years Manufacturer Warranty"),
                specs("Size", "Queen (78x60 in)", "Thickness", "6 Inches", "Firmness", "Medium Firm", "Material", "Memory Foam + HR Foam"),
                "Wakefit Innovations", "10 Years Warranty"
        );

        saveProd(
                "Modern 3-Seater Fabric Sofa (Emerald Green, Solid Wood Frame)", "Urban Ladder", home,
                "Contemporary living room centerpiece with plush high-density cushions, stain-resistant velvet upholstery, and kiln-dried solid teak wood legs.",
                "24999", "39999", 9, 4.5, 315, true, true, false,
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80"),
                List.of("Solid Hardwood Internal Frame", "Stain-Resistant Plush Upholstery", "High-Resilience Foam Seating", "Free Installation Included"),
                specs("Seating", "3 Seater", "Upholstery", "Velvet Fabric", "Frame", "Solid Wood", "Warranty", "3 Years"),
                "Urban Ladder Retail", "3 Years Structural Warranty"
        );

        saveProd(
                "Green Soul Zodiac Ergonomic Mesh Office Chair (High Back)", "Green Soul", home,
                "All-day work-from-home comfort with breathable Korean mesh, 3D adjustable armrests, multi-lock synchro tilt, and lumbar support.",
                "8990", "16990", 30, 4.4, 1875, true, false, true,
                "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=800&q=80"),
                List.of("Breathable High-Back Mesh", "Adjustable Lumbar & Headrest", "3D Armrests & Heavy Duty Base", "Max Weight Capacity: 120 kg"),
                specs("Back Type", "High Back Mesh", "Armrest", "3D Adjustable", "Max Load", "120 kg", "Warranty", "3 Years"),
                "Green Soul Ergonomics", "3 Years Manufacturer Warranty"
        );

        // ---------------- BEAUTY ----------------
        saveProd(
                "Minimalist 10% Niacinamide Face Serum with Zinc (30 ml)", "Minimalist", beauty,
                "Dermatologist-tested daily serum that reduces blemishes, balances oil production, minimizes enlarged pores, and strengthens the skin barrier.",
                "569", "599", 150, 4.5, 6540, true, false, false,
                "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80"),
                List.of("10% Pure Niacinamide + 1% Zinc", "Controls Excess Sebum & Marks", "Fragrance-Free & Non-Comedogenic", "Suitable for All Skin Types"),
                specs("Volume", "30 ml", "Key Active", "Niacinamide 10%", "Skin Type", "All / Oily / Acne-Prone", "Paraben Free", "Yes"),
                "Minimalist Official", "No Warranty (Non-Returnable)"
        );

        saveProd(
                "Fogg Marco Eau De Parfum Long Lasting Perfume for Men (100 ml)", "Fogg", beauty,
                "Crisp woody-aromatic fragrance crafted for confident all-day freshness with zero gas formula and over 800 sprays per bottle.",
                "399", "649", 200, 4.3, 3920, true, false, true,
                "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80"),
                List.of("100 ml Eau De Parfum", "No Gas, Pure Perfume Concentrate", "Long Lasting 8+ Hours Freshness", "Everyday & Occasion Wear"),
                specs("Quantity", "100 ml", "Type", "Eau de Parfum", "Fragrance", "Woody Aromatic", "Ideal For", "Men"),
                "Vini Cosmetics Official", "Non-Returnable"
        );

        saveProd(
                "L'Oreal Paris Revitalift Hyaluronic Acid Cream (50 ml)", "L'Oreal Paris", beauty,
                "Plumping gel-cream infused with micro-hyaluronic acid to hydrate deeply, visibly smooth fine lines, and leave skin radiant.",
                "749", "999", 85, 4.5, 1980, true, false, false,
                "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80"),
                List.of("Micro Hyaluronic Acid Formula", "48-Hour Intense Hydration", "Non-Sticky Fast Absorbing Texture", "Dermatologically Tested"),
                specs("Volume", "50 ml", "Benefit", "Hydrating & Plumping", "Skin Type", "Normal to Dry", "Use", "Day & Night"),
                "L'Oreal India Official", "Non-Returnable"
        );

        // ---------------- SPORTS & FITNESS ----------------
        saveProd(
                "Boldfit Adjustable Rubber Hex Dumbbell Set (2 x 5 kg, Black)", "Boldfit", sports,
                "Heavy-duty cast iron core dumbbells encased in shock-absorbing rubber with anti-slip knurled chrome grips for safe home workouts.",
                "1699", "2999", 70, 4.5, 2240, true, false, false,
                "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80"),
                List.of("Pair of 5 kg Hex Dumbbells (10 kg Total)", "Anti-Roll Hexagonal Rubber Heads", "Ergonomic Knurled Chrome Handle", "Protects Flooring From Scratches"),
                specs("Total Weight", "10 kg (2 x 5 kg)", "Material", "Cast Iron + Rubber", "Shape", "Hex", "Grip", "Anti-Slip Chrome"),
                "Boldfit India", "6 Months Brand Warranty"
        );

        saveProd(
                "Lifelong TPE Eco-Friendly Anti-Slip Yoga Mat (6mm, with Bag)", "Lifelong", sports,
                "Dual-layer textured yoga mat with body alignment lines, high-density joint cushioning, and free carry strap for studio or home practice.",
                "799", "1699", 110, 4.4, 3410, true, false, true,
                "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80"),
                List.of("6mm Extra Cushioning Thickness", "Double-Sided Non-Slip Grip", "Eco-Friendly Odorless TPE Material", "Includes Free Carry Bag & Strap"),
                specs("Dimensions", "183 x 61 cm", "Thickness", "6 mm", "Material", "TPE Foam", "Weight", "950 g"),
                "Lifelong Online Retail", "1 Year Warranty"
        );

        saveProd(
                "Nivia Storm Football (Size 5, Molded Rubber, White/Black)", "Nivia", sports,
                "Durable 32-panel molded rubber football built for hard grounds, grass, and wet surfaces with high air retention butyl bladder.",
                "449", "599", 140, 4.3, 5120, true, false, false,
                "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80",
                List.of("https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=800&q=80"),
                List.of("Official Size 5 Match Football", "32-Panel Molded Rubber Construction", "All-Weather Water Resistant", "High Air Retention Butyl Bladder"),
                specs("Size", "5", "Outer Material", "Rubber", "Bladder", "Butyl", "Suitable Surface", "Grass & Hard Ground"),
                "Nivia Sports Official", "10 Days Replacement"
        );

        // Seed realistic reviews on top products
        addReview(p1, demoUser, 5, "Best value flagship iPhone!", "Camera quality in low light is unbelievable and battery easily lasts a full day. Delivery was super fast and packaging was sealed properly.", true);
        addReview(p1, admin, 5, "Smooth display & USB-C convenience", "Dynamic Island is actually very useful and switching to USB-C finally makes charging effortless.", false);
        addReview(p5, demoUser, 5, "Silent, insanely fast laptop", "Battery literally lasts two workdays without charging. Best purchase for coding and everyday work.", true);
        addReview(p9, demoUser, 5, "Top-notch noise cancellation", "Completely blocks out metro and office noise. Super comfortable even during 4-hour sessions.", true);

        log.info("ShopKart seed completed: {} categories, {} products.", categoryRepository.count(), productRepository.count());
    }

    private User ensureUser(String name, String email, String phone, String rawPassword, Role role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User u = new User(name, email.toLowerCase(), phone, passwordEncoder.encode(rawPassword), role);
            return userRepository.save(u);
        });
    }

    private Category saveCat(String name, String slug, String imageUrl, int order) {
        return categoryRepository.save(new Category(name, slug, imageUrl, order));
    }

    private Product saveProd(
            String title, String brand, Category category, String description,
            String price, String mrp, int stock, double rating, int reviewCount,
            boolean assured, boolean featured, boolean deal,
            String thumb, List<String> images, List<String> highlights,
            Map<String, String> specs, String seller, String warranty
    ) {
        Product p = new Product();
        p.setTitle(title);
        p.setBrand(brand);
        p.setCategory(category);
        p.setDescription(description);
        p.setPrice(new BigDecimal(price));
        p.setMrp(new BigDecimal(mrp));
        p.setStock(stock);
        p.setRating(rating);
        p.setReviewCount(reviewCount);
        p.setAssured(assured);
        p.setFeatured(featured);
        p.setDealOfTheDay(deal);
        p.setActive(true);
        p.setThumbnailUrl(thumb);
        p.setImageUrls(images);
        p.setHighlights(highlights);
        p.setSpecifications(specs);
        p.setSeller(seller);
        p.setWarranty(warranty);
        p.setReturnPolicy("7 Days Replacement Policy");
        return productRepository.save(p);
    }

    private void addReview(Product product, User user, int rating, String title, String comment, boolean verified) {
        Review r = new Review();
        r.setProduct(product);
        r.setUser(user);
        r.setRating(rating);
        r.setTitle(title);
        r.setComment(comment);
        r.setVerifiedPurchase(verified);
        reviewRepository.save(r);
    }

    private Map<String, String> specs(String... kv) {
        Map<String, String> map = new LinkedHashMap<>();
        for (int i = 0; i + 1 < kv.length; i += 2) {
            map.put(kv[i], kv[i + 1]);
        }
        return map;
    }
}
