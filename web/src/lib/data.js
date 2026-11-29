// ===== CẤU HÌNH =====
export const USE_DEMO = false;                     // true: demo 1 món (chưa có backend) | false: gọi API /predict của Thanh

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/+$/, '');   // API /predict của Thanh, cấu hình trong .env

export const UPLOAD_FIELD = 'file';               // tên field ảnh trong FastAPI (đổi nếu khác)

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';               // dán Google Client ID vào đây

export const FACEBOOK_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || '';                // dán Facebook App ID vào đây

export const FRUITS = [['🍎', 6, 10, 64, 60], ['🥑', 80, 8, 72, -60], ['🍜', 8, 68, 80, 100], ['🍣', 78, 70, 68, 40], ['🥕', 45, 3, 54, -120], ['🍋', 88, 40, 50, -40], ['🍓', 2, 40, 46, -100], ['🥦', 46, 86, 58, 80]]; // [emoji, trái%, trên%, cỡ chữ, độ sâu Z]

export const tilt = e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 16); e.currentTarget.style.setProperty('--my', -((e.clientY - r.top) / r.height - .5) * 10); };

export const GUIDE = [
    ['📸', 'Quét món ăn', 'Bấm "Chụp ảnh món ăn" để dùng camera, hoặc "Chọn ảnh từ thư viện" để tải ảnh có sẵn.'],
    ['➕', 'Thêm vào nhật ký', 'Xem calo và macro rồi bấm "Thêm vào nhật ký". Món tự xếp vào bữa theo giờ, bạn có thể đổi bữa hoặc xoá trong tab 📖 Nhật ký.'],
    ['🎯', 'Đặt mục tiêu calo', 'Nhập chỉ số cơ thể ở mục 🧮 Máy Tính Dinh Dưỡng, mục tiêu calo mỗi ngày sẽ tự cập nhật.'],
    ['📊', 'Xem báo cáo', 'Qua tab 📊 Báo cáo để xem 7 ngày gần nhất và lưu báo cáo tuần.']
];

export const glassInput = 'w-full px-4 py-3 bg-slate-950/35 border border-white/45 rounded-2xl font-semibold text-white placeholder-white/85 focus:outline-none focus:ring-2 focus:ring-white/70';

export const MEAL_TYPES = [['breakfast', '🌅 Bữa sáng'], ['lunch', '☀️ Bữa trưa'], ['afternoon', '🍰 Ăn xế'], ['dinner', '🌙 Bữa tối'], ['snack', '🍿 Ăn vặt']];

// SỐ TẠM / 1 khẩu phần: [tên, kcal, protein, carbs, fat] -> thay bằng Bảng TPDD Việt Nam
// Food100 class vocabulary; label order matches the ONNX model's output.
export const FOOD_CLASSES = ["pizza","hamburger","sushi","ramen","fried_rice","french_fries","caesar_salad","omelette","grilled_cheese_sandwich","steak","spaghetti_bolognese","lasagna","pancakes","waffles","donuts","ice_cream","chicken_wings","french_onion_soup","grilled_salmon","greek_salad","Banh beo","Banh bot loc","Banh can","Banh canh","Banh chung","Banh cuon","Banh duc","Banh gio","Banh khot","Banh mi","Banh pia","Banh tet","Banh trang nuong","Banh xeo","Bun bo Hue","Bun dau mam tom","Bun mam","Bun rieu","Bun thit nuong","Ca kho to","Canh chua","Cao lau","Chao long","Com tam","Goi cuon","Hu tieu","Mi quang","Nem chua","Pho","Xoi xeo","apple_pie","baby_back_ribs","baklava","beef_carpaccio","beef_tartare","bibimbap","breakfast_burrito","bruschetta","cannoli","caprese_salad","carrot_cake","cheesecake","chicken_curry","chicken_quesadilla","chocolate_cake","chocolate_mousse","churros","clam_chowder","club_sandwich","crab_cakes","creme_brulee","croque_madame","cup_cakes","dumplings","edamame","eggs_benedict","falafel","fish_and_chips","french_toast","frozen_yogurt","garlic_bread","gnocchi","gyoza","hot_and_sour_soup","hot_dog","hummus","lobster_roll_sandwich","macaroni_and_cheese","macarons","miso_soup","nachos","onion_rings","pad_thai","paella","peking_duck","poutine","ravioli","tacos","takoyaki","tiramisu"];

export const NUTRITION = {
    phobo: ['Phở bò', 450, 28, 55, 12], comtam: ['Cơm tấm sườn', 520, 32, 58, 16], buncha: ['Bún chả', 600, 30, 70, 20],
    spring_rolls: ['Chả giò', 250, 8, 25, 13], fried_rice: ['Cơm chiên', 480, 12, 70, 16], ramen: ['Mì ramen', 550, 22, 70, 20],
    sushi: ['Sushi', 350, 15, 60, 5], pizza: ['Pizza', 540, 22, 66, 20], hamburger: ['Hamburger', 500, 25, 40, 26],
    french_fries: ['Khoai tây chiên', 365, 4, 48, 17], caesar_salad: ['Salad Caesar', 330, 10, 14, 26], omelette: ['Trứng chiên', 190, 13, 1, 15],
    // Món ăn Việt Nam - số liệu ước tính cho 1 khẩu phần
    'Banh beo': ['Bánh bèo', 300, 8, 45, 9],
    'Banh bot loc': ['Bánh bột lọc', 350, 8, 55, 10],
    'Banh can': ['Bánh căn', 320, 12, 40, 11],
    'Banh canh': ['Bánh canh', 450, 22, 60, 12],
    'Banh chung': ['Bánh chưng', 500, 14, 75, 16],
    'Banh cuon': ['Bánh cuốn', 350, 12, 55, 8],
    'Banh duc': ['Bánh đúc', 300, 7, 50, 8],
    'Banh gio': ['Bánh giò', 400, 12, 45, 18],
    'Banh khot': ['Bánh khọt', 400, 12, 35, 24],
    'Banh mi': ['Bánh mì', 350, 15, 45, 12],
    'Banh pia': ['Bánh pía', 450, 8, 65, 18],
    'Banh tet': ['Bánh tét', 450, 12, 70, 14],
    'Banh trang nuong': ['Bánh tráng nướng', 350, 12, 40, 15],
    'Banh xeo': ['Bánh xèo', 450, 18, 45, 22],
    'Bun bo Hue': ['Bún bò Huế', 500, 30, 60, 14],
    'Bun dau mam tom': ['Bún đậu mắm tôm', 600, 28, 65, 25],
    'Bun mam': ['Bún mắm', 500, 28, 60, 15],
    'Bun rieu': ['Bún riêu', 450, 22, 60, 12],
    'Bun thit nuong': ['Bún thịt nướng', 550, 28, 65, 18],
    'Ca kho to': ['Cá kho tộ', 300, 25, 15, 14],
    'Canh chua': ['Canh chua', 150, 15, 15, 4],
    'Cao lau': ['Cao lầu', 500, 25, 65, 15],
    'Chao long': ['Cháo lòng', 400, 20, 55, 12],
    'Goi cuon': ['Gỏi cuốn', 180, 10, 25, 5],
    'Hu tieu': ['Hủ tiếu', 450, 22, 65, 10],
    'Mi quang': ['Mì Quảng', 500, 25, 60, 16],
    'Nem chua': ['Nem chua', 150, 12, 5, 9],
    'Xoi xeo': ['Xôi xéo', 450, 10, 65, 16],

    // Food-101 international labels: ước tính theo một khẩu phần phổ biến.
    // Đây là giá trị tham khảo cho prototype, không phải phép đo khối lượng từ ảnh.
    grilled_cheese_sandwich: ['Sandwich phô mai nướng', 500, 20, 48, 25],
    steak: ['Bò bít tết', 330, 42, 0, 17],
    spaghetti_bolognese: ['Mì Ý sốt bò bằm', 480, 25, 65, 14],
    lasagna: ['Mì lasagna', 450, 28, 42, 18],
    pancakes: ['Bánh pancake', 350, 9, 56, 10],
    waffles: ['Bánh waffle', 420, 10, 55, 18],
    donuts: ['Bánh donut', 270, 4, 32, 15],
    ice_cream: ['Kem', 180, 4, 22, 9],
    chicken_wings: ['Cánh gà', 430, 35, 0, 30],
    french_onion_soup: ['Súp hành kiểu Pháp', 250, 12, 25, 11],
    grilled_salmon: ['Cá hồi nướng', 310, 34, 0, 18],
    greek_salad: ['Salad Hy Lạp', 250, 7, 14, 19],
    apple_pie: ['Bánh pie táo', 320, 3, 45, 14],
    baby_back_ribs: ['Sườn heo nướng', 430, 30, 10, 30],
    baklava: ['Bánh baklava', 350, 6, 40, 20],
    beef_carpaccio: ['Bò carpaccio', 180, 28, 2, 7],
    beef_tartare: ['Bò tartare', 250, 28, 2, 14],
    bibimbap: ['Cơm trộn bibimbap', 550, 22, 75, 18],
    breakfast_burrito: ['Burrito ăn sáng', 500, 25, 45, 23],
    bruschetta: ['Bánh mì bruschetta', 220, 6, 28, 9],
    cannoli: ['Bánh cannoli', 300, 7, 35, 15],
    caprese_salad: ['Salad cà chua phô mai caprese', 250, 15, 8, 18],
    carrot_cake: ['Bánh cà rốt', 420, 5, 55, 21],
    cheesecake: ['Bánh phô mai cheesecake', 450, 7, 35, 32],
    chicken_curry: ['Cà ri gà', 450, 30, 20, 27],
    chicken_quesadilla: ['Bánh quesadilla gà', 500, 32, 40, 22],
    chocolate_cake: ['Bánh sô-cô-la', 400, 5, 55, 18],
    chocolate_mousse: ['Kem mousse sô-cô-la', 300, 5, 30, 18],
    churros: ['Bánh churros', 380, 5, 48, 19],
    clam_chowder: ['Súp nghêu kem', 300, 12, 25, 17],
    club_sandwich: ['Sandwich club', 450, 30, 40, 18],
    crab_cakes: ['Chả cua', 300, 20, 18, 15],
    creme_brulee: ['Kem trứng crème brûlée', 300, 5, 32, 17],
    croque_madame: ['Sandwich croque madame', 550, 30, 40, 30],
    cup_cakes: ['Bánh cupcake', 280, 3, 40, 12],
    dumplings: ['Há cảo / bánh xếp', 300, 12, 42, 9],
    edamame: ['Đậu nành Nhật edamame', 190, 18, 14, 8],
    eggs_benedict: ['Trứng Benedict', 450, 22, 30, 27],
    falafel: ['Bánh falafel', 330, 13, 32, 17],
    fish_and_chips: ['Cá chiên và khoai tây chiên', 700, 32, 75, 32],
    french_toast: ['Bánh mì nướng kiểu Pháp', 400, 14, 50, 16],
    frozen_yogurt: ['Sữa chua đông lạnh', 160, 6, 28, 2],
    garlic_bread: ['Bánh mì bơ tỏi', 200, 5, 25, 9],
    gnocchi: ['Mì gnocchi khoai tây', 400, 10, 70, 8],
    gyoza: ['Bánh gyoza', 300, 12, 35, 12],
    hot_and_sour_soup: ['Súp chua cay', 120, 8, 12, 4],
    hot_dog: ['Bánh mì xúc xích hot dog', 350, 13, 30, 19],
    hummus: ['Sốt đậu gà hummus', 160, 5, 14, 10],
    lobster_roll_sandwich: ['Sandwich tôm hùm', 450, 25, 40, 22],
    macaroni_and_cheese: ['Mì nui phô mai', 400, 15, 45, 18],
    macarons: ['Bánh macaron', 180, 4, 22, 9],
    miso_soup: ['Súp miso', 45, 3, 5, 1],
    nachos: ['Nachos phô mai', 500, 18, 55, 25],
    onion_rings: ['Hành tây tẩm bột chiên', 400, 5, 45, 22],
    pad_thai: ['Mì Pad Thai', 550, 20, 75, 18],
    paella: ['Cơm paella', 500, 25, 65, 14],
    peking_duck: ['Vịt quay Bắc Kinh', 450, 30, 5, 33],
    poutine: ['Khoai tây chiên poutine', 600, 16, 70, 30],
    ravioli: ['Mì ravioli nhân', 420, 18, 55, 14],
    tacos: ['Tacos', 400, 20, 40, 18],
    takoyaki: ['Bánh bạch tuộc takoyaki', 300, 12, 35, 13],
    tiramisu: ['Bánh tiramisu', 400, 6, 45, 22],

    // Hai nhãn đã có dữ liệu từ trước
    Pho: ['Phở (ước tính theo phở bò)', 450, 28, 55, 12],
    'Com tam': ['Cơm tấm (ước tính theo cơm tấm sườn)', 520, 32, 58, 16]
};

export const NUTRITION_DATASET_INFO = {
    status: 'prototype_estimates',
    unit: 'per typical reference serving',
    note: 'All values are approximate recipe-level references. They are not measured from the image, do not infer portion weight, and are not clinical or laboratory values. Newly added international dish estimates have not been individually matched to an official FDC record.',
    referencesForFutureVerification: [
        'USDA FoodData Central: https://fdc.nal.usda.gov/',
        'FAO/INFOODS Vietnam food composition tables: https://www.fao.org/infoods/infoods/tables-and-databases/vietnam/en/'
    ]
};

export const load = (k, d) => { if (typeof window === 'undefined') return d; try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
// Chuẩn hóa ID tài khoản
export const idOf = user => {
    if (!user) return '';
    return String(user.email || user.id || user.name || '')
        .trim().toLowerCase();
};

// Lấy ID tài khoản hiện tại
export const userId = () => idOf(getUser());

// Tạo khóa riêng cho từng tài khoản
export const ukey = (key, id) => `${key}:${id}`;

// Đọc dữ liệu riêng của tài khoản
export const uload = (key, fallback, id) => {
    if (!id || typeof window === 'undefined') return fallback;
    try {
        const value = localStorage.getItem(ukey(key, id));
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
};

// Chuyển dữ liệu cũ sang tài khoản tương ứng
export const migrateLegacy = id => {
    if (!id) return false;

    try {
        const oldProfile = load('nv_profile', null);
        const currentUser = getUser();

        // Chỉ chuyển dữ liệu nếu hồ sơ cũ thực sự thuộc về tài khoản này
        if (!oldProfile?.email || idOf({ email: oldProfile.email }) !== id) {
            // Xóa sạch các khóa dữ liệu không gắn ID để tránh rò rỉ sang tài khoản khác
            const legacyKeys = [
                'nv_meals',
                'nv_target',
                'nv_weeks',
                'nv_water',
                'nv_workout',
                'nv_plan',
                'nv_profile'
            ];
            legacyKeys.forEach(key => localStorage.removeItem(key));
            return false;
        }
        // Nếu tài khoản đang lưu có email khác với id hiện tại, không chuyển
        if (currentUser && idOf(currentUser) !== id) {
            return false;
        }

        const keys = [
            'nv_meals',
            'nv_target',
            'nv_weeks',
            'nv_water',
            'nv_workout',
            'nv_plan',
            'nv_profile'
        ];

        keys.forEach(key => {
            const oldValue = localStorage.getItem(key);
            const newKey = ukey(key, id);

            if (
                oldValue !== null &&
                localStorage.getItem(newKey) === null
            ) {
                localStorage.setItem(newKey, oldValue);
            }
        });

        keys.forEach(key => localStorage.removeItem(key));

        return true;
    } catch (error) {
        console.error('Lỗi chuyển dữ liệu:', error);
        return false;
    }
};
export const dayKey = d => d.toLocaleDateString('sv-SE'); // YYYY-MM-DD theo giờ máy

export const getUser = () => { if (typeof window === 'undefined') return null; try { return JSON.parse(localStorage.getItem('nv_user') || sessionStorage.getItem('nv_user')); } catch { return null; } };

export const mealByHour = () => { const h = new Date().getHours(); return h < 5 || h >= 21 ? 'snack' : h < 10 ? 'breakfast' : h < 14 ? 'lunch' : h < 17 ? 'afternoon' : 'dinner'; };

export const toThumb = f => new Promise(res => {
    const i = new Image();
    i.onload = () => { const c = document.createElement('canvas'), k = 320 / Math.max(i.width, i.height, 320); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); res(c.toDataURL('image/jpeg', .7)); };
    i.onerror = () => res(null);
    i.src = URL.createObjectURL(f);
});

export const GOALS = [['lose', '📉 Giảm cân'], ['gain_muscle', '🏋️ Tăng cơ'], ['gain', '📈 Tăng cân'], ['keep', '⚖️ Giữ cân']];

export const suggestGoal = v => v < 18.5 ? 'gain' : v < 23 ? 'keep' : 'lose';

export const GOAL_LABEL = Object.fromEntries(GOALS);

// SỐ ƯỚC LƯỢNG / 1 khẩu phần, dùng để gợi ý món -> thay bằng Bảng Thành Phần Dinh Dưỡng Việt Nam
export const VN_DISHES = [
    { name: 'Phở bò', calories: 450, protein: 28, carbs: 55, fat: 12 },
    { name: 'Cơm tấm sườn', calories: 520, protein: 32, carbs: 58, fat: 16 },
    { name: 'Bún chả', calories: 600, protein: 30, carbs: 70, fat: 20 },
    { name: 'Bún bò Huế', calories: 550, protein: 30, carbs: 62, fat: 18 },
    { name: 'Hủ tiếu', calories: 450, protein: 22, carbs: 62, fat: 12 },
    { name: 'Gỏi cuốn (2 cuốn)', calories: 160, protein: 9, carbs: 22, fat: 4 },
    { name: 'Canh chua cá + cơm', calories: 420, protein: 30, carbs: 52, fat: 9 },
    { name: 'Cá kho + rau luộc + cơm', calories: 500, protein: 32, carbs: 58, fat: 15 },
    { name: 'Cháo gà', calories: 320, protein: 22, carbs: 42, fat: 6 },
    { name: 'Cơm ức gà luộc + rau', calories: 420, protein: 38, carbs: 48, fat: 6 },
    { name: 'Bánh mì trứng', calories: 350, protein: 14, carbs: 42, fat: 13 }
];

// Gợi ý ngẫu nhiên 3-4 món từ các lớp dữ liệu AI đã huấn luyện.
// Danh sách cố định trong ngày, tự đổi khi sang ngày mới.
export const suggestDishes = (remaining, dateKey = dayKey(new Date())) => {
    // Chỉ lấy món vừa có trong FOOD_CLASSES vừa có dữ liệu NUTRITION.
    const allDishes = FOOD_CLASSES
        .map(label => {
            const nutrition = NUTRITION[label];

            if (!nutrition) return null;

            return {
                label,
                name: nutrition[0],
                calories: nutrition[1],
                protein: nutrition[2],
                carbs: nutrition[3],
                fat: nutrition[4]
            };
        })
        .filter(Boolean);

    if (allDishes.length === 0) return [];

    // Ưu tiên món phù hợp với lượng calo còn lại.
    let pool = allDishes.filter(d => d.calories <= remaining);

    // Nếu không đủ 3 món phù hợp thì lấy từ toàn bộ danh sách.
    if (pool.length < 3) {
        pool = allDishes;
    }

    // Tạo số ngẫu nhiên cố định theo ngày.
    let seed = [...String(dateKey)].reduce(
        (value, char) => (value * 31 + char.charCodeAt(0)) >>> 0,
        2166136261
    );

    const random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
    };

    // Xáo trộn danh sách.
    const shuffled = [...pool];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Mỗi ngày chọn ngẫu nhiên 3 hoặc 4 món.
    const count = Math.min(
        shuffled.length,
        3 + Math.floor(random() * 2)
    );

    return shuffled.slice(0, count);
};

// Lộ trình: p = hồ sơ, pl = {targetWeight, weeks} hoặc null. 1 kg ≈ 7700 kcal
export const computePlan = (p, pl) => {
    const bmr = p.gender === 'male' ? 10 * p.weight + 6.25 * p.height - 5 * p.age + 5 : 10 * p.weight + 6.25 * p.height - 5 * p.age - 161;
    const tdee = Math.round(bmr * p.activity);
    const floor = p.gender === 'male' ? 1500 : 1200;
    const dir = p.goal === 'lose' ? -1 : p.goal === 'keep' ? 0 : 1;
    let daily = { lose: -400, gain_muscle: 300, gain: 500, keep: 0 }[p.goal];
    let weekly = 0, weeks = 0, minWeeks = 0, capped = false;
    if (dir && pl && (pl.targetWeight - p.weight) * dir > 0) {
        const diff = pl.targetWeight - p.weight;
        const maxRate = dir < 0 ? Math.min(1, 0.01 * p.weight) : (p.goal === 'gain_muscle' ? 0.35 : 0.5); // kg/tuần an toàn
        minWeeks = Math.ceil(Math.abs(diff) / maxRate);
        weeks = Math.max(pl.weeks, minWeeks);
        capped = weeks > pl.weeks;
        weekly = diff / weeks;
        daily = Math.round(weekly * 7700 / 7);
    }
    let targetCal = Math.round(tdee + daily), floored = false;
    if (targetCal < floor) { targetCal = floor; floored = true; }
    const protein = Math.round(p.weight * { lose: 1.8, gain_muscle: 2.0, gain: 1.6, keep: 1.4 }[p.goal]);
    const fat = Math.round(targetCal * 0.25 / 9);
    const carbs = Math.max(Math.round((targetCal - protein * 4 - fat * 9) / 4), 0);
    return { tdee, targetCal, daily: targetCal - tdee, weekly, weeks, minWeeks, capped, floored, floor, protein, fat, carbs, water: (p.weight * 0.035).toFixed(1), glasses: Math.ceil(p.weight * 35 / 250) };
};

export const workoutToday = p => {
    const n = p.activity >= 1.725 ? 5 : p.activity >= 1.55 ? 4 : 3;
    const days = { 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6] }[n]; // getDay(): 0 = CN
    const idx = days.indexOf(new Date().getDay());
    const starter = p.activity <= 1.2 ? ' Mới bắt đầu thì làm 15–20 phút rồi tăng dần.' : '';
    if (idx < 0) return { title: 'Ngày nghỉ chủ động', text: 'Đi bộ nhẹ 20–30 phút hoặc giãn cơ 10–15 phút. Cơ bắp phục hồi và phát triển trong ngày nghỉ.' };
    if (p.goal === 'lose') return idx % 2 === 0
        ? { title: 'Cardio nhẹ – vừa', text: '30–45 phút đi bộ nhanh, đạp xe hoặc bơi, nhịp tim vừa phải, vẫn nói chuyện được.' + starter }
        : { title: 'Tập tạ toàn thân', text: '30–40 phút các bài cơ bản (squat, đẩy, kéo) để giữ cơ khi giảm cân.' + starter };
    if (p.goal === 'gain_muscle') return { title: idx % 2 === 0 ? 'Tập thân trên' : 'Tập thân dưới', text: '45–60 phút tập kháng lực, 3–4 bài chính × 3–4 hiệp, tăng dần mức tạ. Ăn đủ đạm sau buổi tập.' + starter };
    if (p.goal === 'gain') return { title: 'Tập tạ toàn thân', text: '40–50 phút ưu tiên bài compound (squat, đẩy ngực, kéo xà/kéo cáp), hạn chế cardio quá nhiều.' + starter };
    return { title: 'Cardio hoặc thể thao', text: '30–45 phút chạy bộ, bơi, cầu lông hoặc môn bạn thích để duy trì sức khỏe.' + starter };
};

// BMI theo chuẩn WHO khu vực châu Á - Thái Bình Dương (phù hợp người Việt)
export const bmiInfo = (w, h) => {
    if (!(w > 0) || !(h > 0)) return null;
    const v = w / Math.pow(h / 100, 2);
    const [label, color] = v < 18.5 ? ['Thiếu cân', 'text-sky-600'] : v < 23 ? ['Bình thường', 'text-emerald-600'] : v < 25 ? ['Thừa cân', 'text-amber-600'] : ['Béo phì', 'text-rose-600'];
    return { value: Math.round(v * 10) / 10, label, color };
};

export const TEAM_MEMBERS = [
    {
        name: 'Lê Hoàng Thanh',
        title: 'Chủ Tịch',
        role: 'Chairman & Founder',
        image: '/images/thanh_le.jpg',
        imagePosition: 'object-[50%_40%]',
        bio: 'Định hướng chiến lược phát triển hệ sinh thái NutriVN Health Platform.'
    },
    {
        name: 'Võ Quốc Huy',
        title: 'Phó Chủ Tịch',
        role: 'Vice Chairman & Co-Founder',
        image: '/images/huy_vo.jpg',
        imagePosition: 'object-[50%_32%]',
        bio: 'Phụ trách điều hành tổng thể, phát triển giải pháp AI Vision.'
    },
    {
        name: 'Mai Tuấn Anh',
        title: 'Giám Đốc',
        role: 'Executive Director',
        image: '/images/tuan_anh.jpg',
        imagePosition: 'object-[50%_38%]',
        bio: 'Quản lý chất lượng trải nghiệm người dùng trên nền tảng Web.'
    },
    {
        name: 'Trần Văn Hồng',
        title: 'Giám Đốc',
        role: 'Technical Director',
        image: '/images/van_hong.jpg',
        imagePosition: 'object-top',
        bio: 'Chịu trách nhiệm kiến trúc mô hình Deep Learning nhận diện thực phẩm.'
    }
];

export const INITIAL_MEALS = [
    {
        id: '1',
        name: 'Phở Bò Tái Sài Gòn',
        category: 'breakfast',
        calories: 450,
        protein: 28,
        carbs: 55,
        fat: 12,
        time: '07:30',
        thumb: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=100&q=80'
    },
    {
        id: '3',
        name: 'Cơm Tấm Sườn Nướng',
        category: 'lunch',
        calories: 520,
        protein: 32,
        carbs: 58,
        fat: 16,
        time: '12:15',
        thumb: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80'
    }
];

export const FAQ_ITEMS = [
    {
        id: 1,
        question: "NutriVN nhận diện món ăn Việt bằng cách nào?",
        answer: "Máy quét AI của NutriVN dựa trên mô hình Deep Learning được huấn luyện từ hàng nghìn hình ảnh đĩa/tô thực phẩm đặc trưng Việt Nam."
    },
    {
        id: 2,
        question: "Cơ sở dữ liệu 12 món ăn Việt có chuẩn dinh dưỡng không?",
        answer: "Toàn bộ thông số Calo và tỉ lệ Macro (Protein, Carbs, Fat) cho 12 món ăn cốt lõi được tham chiếu trực tiếp từ Bảng Thành Phần Dinh Dưỡng Thực Phẩm Việt Nam."
    },
    {
        id: 3,
        question: "Lượng nước uống được tính toán như thế nào?",
        answer: "Công thức y khoa tiêu chuẩn khuyến nghị 35ml nước trên mỗi 1kg trọng lượng cơ thể."
    },
    {
        id: 4,
        question: "Dữ liệu và ảnh của tôi có được bảo mật không?",
        answer: "Nhật ký mới được lưu theo tài khoản trên máy chủ; dữ liệu cũ, mục tiêu và báo cáo đã lưu vẫn nằm trên thiết bị. Mật khẩu được lưu dưới dạng băm, không lưu mật khẩu gốc. Ảnh món ăn dùng để nhận diện, không lưu vào nhật ký."
    },
    {
        id:5,
        question: "Nếu muốn đóng góp ý kiến hay phản ứng lỗi thì liên hệ chúng tôi qua đâu?",
        answer: "Ban quản trị NutriVN luôn sẵn sàng lắng nghe bạn! Bạn có thể kết nối trực tiếp với chúng tôi qua các kênh truyền thông chính thức ở chân trang web (Footer) như Facebook, Zalo, GitHub hoặc xem thông tin trong mục Ban Lãnh Đạo."
    }
];
